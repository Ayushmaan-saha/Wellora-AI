const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Update profile details
router.put('/profile', authenticateToken, (req, res) => {
  try {
    const { name, phone, age, gender, blood_group, height_cm, weight_kg, conditions, health_goals, allergies, emergency_contact } = req.body;

    db.prepare(`
      UPDATE users SET
        name = COALESCE(?, name),
        phone = COALESCE(?, phone),
        age = COALESCE(?, age),
        gender = COALESCE(?, gender),
        blood_group = COALESCE(?, blood_group),
        height_cm = COALESCE(?, height_cm),
        weight_kg = COALESCE(?, weight_kg),
        conditions = COALESCE(?, conditions),
        health_goals = COALESCE(?, health_goals),
        allergies = COALESCE(?, allergies),
        emergency_contact = COALESCE(?, emergency_contact)
      WHERE id = ?
    `).run(
      name,
      phone,
      age,
      gender,
      blood_group,
      height_cm,
      weight_kg,
      conditions ? JSON.stringify(conditions) : null,
      health_goals ? JSON.stringify(healthGoals || health_goals) : null,
      allergies ? JSON.stringify(allergies) : null,
      emergency_contact ? JSON.stringify(emergency_contact) : null,
      req.user.id
    );

    // Re-calculate BMI and health score
    if (height_cm && weight_kg) {
      const heightM = height_cm / 100;
      const bmi = parseFloat((weight_kg / (heightM * heightM)).toFixed(1));
      let healthScore = 85;
      if (bmi >= 18.5 && bmi <= 24.9) healthScore += 5;
      else healthScore -= 5;

      db.prepare('UPDATE users SET health_score = ? WHERE id = ?').run(healthScore, req.user.id);
      db.prepare(`
        INSERT INTO vitals (user_id, type, value, unit, notes)
        VALUES (?, 'bmi', ?, 'kg/m²', 'Profile update auto-calc')
      `).run(req.user.id, bmi);
    }

    db.prepare('INSERT INTO audit_logs (user_id, action, ip_address) VALUES (?, ?, ?)').run(
      req.user.id, 'Updated Profile Information', req.ip || '127.0.0.1'
    );

    res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Update Subscription Plan (mock checkout upgrade)
router.post('/plan', authenticateToken, (req, res) => {
  try {
    const { plan } = req.body;
    const validPlans = ['free', 'premium_individual', 'premium_family', 'corporate'];
    if (!validPlans.includes(plan)) {
      return res.status(400).json({ success: false, message: 'Invalid plan.' });
    }

    db.prepare('UPDATE users SET plan = ? WHERE id = ?').run(plan, req.user.id);

    db.prepare(`
      INSERT INTO notifications (user_id, title, message, type)
      VALUES (?, 'Subscription Updated', ?, 'reward')
    `).run(req.user.id, `You have successfully switched to the ${plan.replace('_', ' ').toUpperCase()} plan!`);

    res.json({ success: true, message: `Plan upgraded to ${plan}`, plan });
  } catch (error) {
    console.error('Plan upgrade error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Update Privacy / Consent Settings
router.patch('/consent', authenticateToken, (req, res) => {
  try {
    const { consent_settings, two_factor_enabled } = req.body;

    if (consent_settings !== undefined) {
      db.prepare('UPDATE users SET consent_settings = ? WHERE id = ?').run(
        JSON.stringify(consent_settings), req.user.id
      );
    }

    if (two_factor_enabled !== undefined) {
      db.prepare('UPDATE users SET two_factor_enabled = ? WHERE id = ?').run(
        two_factor_enabled ? 1 : 0, req.user.id
      );
    }

    res.json({ success: true, message: 'Privacy & Security settings updated.' });
  } catch (error) {
    console.error('Consent error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Download Complete User Data (GDPR / Privacy Compliance)
router.get('/export-data', authenticateToken, (req, res) => {
  try {
    const user = db.prepare('SELECT id, name, email, phone, age, gender, blood_group, height_cm, weight_kg, current_mode, points, streak_days, plan, created_at FROM users WHERE id = ?').get(req.user.id);
    const family = db.prepare('SELECT * FROM family_members WHERE user_id = ?').all(req.user.id);
    const vitals = db.prepare('SELECT * FROM vitals WHERE user_id = ? ORDER BY logged_at DESC').all(req.user.id);
    const medicines = db.prepare('SELECT * FROM medicines WHERE user_id = ?').all(req.user.id);
    const records = db.prepare('SELECT * FROM records WHERE user_id = ?').all(req.user.id);
    const appointments = db.prepare('SELECT * FROM appointments WHERE user_id = ?').all(req.user.id);
    const auditLogs = db.prepare('SELECT * FROM audit_logs WHERE user_id = ? ORDER BY timestamp DESC').all(req.user.id);

    const exportBundle = {
      exportTimestamp: new Date().toISOString(),
      user,
      familyMembers: family,
      vitalsHistory: vitals,
      medicinesSchedule: medicines,
      medicalRecordsVault: records,
      appointmentsHistory: appointments,
      securityAuditLogs: auditLogs
    };

    res.json({ success: true, data: exportBundle });
  } catch (error) {
    console.error('Export data error:', error);
    res.status(500).json({ success: false, message: 'Server error exporting data.' });
  }
});

// Get Audit Logs
router.get('/audit-logs', authenticateToken, (req, res) => {
  try {
    const logs = db.prepare('SELECT * FROM audit_logs WHERE user_id = ? ORDER BY timestamp DESC LIMIT 30').all(req.user.id);
    res.json({ success: true, logs });
  } catch (error) {
    console.error('Audit logs error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// --- FAMILY MEMBERS CRUD ---
router.get('/family', authenticateToken, (req, res) => {
  try {
    const members = db.prepare('SELECT * FROM family_members WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
    const parsed = members.map(m => ({
      ...m,
      conditions: JSON.parse(m.conditions || '[]'),
      allergies: JSON.parse(m.allergies || '[]')
    }));
    res.json({ success: true, familyMembers: parsed });
  } catch (error) {
    console.error('Get family error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.post('/family', authenticateToken, (req, res) => {
  try {
    const { name, relation, age, gender, blood_group, conditions = [], allergies = [], emergency_contact, avatar } = req.body;
    if (!name || !relation) {
      return res.status(400).json({ success: false, message: 'Name and relation are required.' });
    }

    const defaultAvatar = avatar || (gender === 'Female' ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150' : 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150');

    const result = db.prepare(`
      INSERT INTO family_members (user_id, name, relation, age, gender, blood_group, conditions, allergies, emergency_contact, avatar)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.user.id,
      name,
      relation,
      age || 30,
      gender || 'Other',
      blood_group || 'O+',
      JSON.stringify(conditions),
      JSON.stringify(allergies),
      emergency_contact || '',
      defaultAvatar
    );

    res.status(201).json({
      success: true,
      message: 'Family member added successfully.',
      familyMember: { id: result.lastInsertRowid, name, relation, age, gender, blood_group, conditions, allergies, avatar: defaultAvatar }
    });
  } catch (error) {
    console.error('Add family error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.delete('/family/:id', authenticateToken, (req, res) => {
  try {
    db.prepare('DELETE FROM family_members WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.json({ success: true, message: 'Family member removed.' });
  } catch (error) {
    console.error('Delete family error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

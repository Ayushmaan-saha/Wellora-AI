const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Update profile details
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, phone, age, gender, blood_group, height_cm, weight_kg, conditions, health_goals, allergies, emergency_contact } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (age !== undefined) updates.age = age;
    if (gender !== undefined) updates.gender = gender;
    if (blood_group !== undefined) updates.blood_group = blood_group;
    if (height_cm !== undefined) updates.height_cm = height_cm;
    if (weight_kg !== undefined) updates.weight_kg = weight_kg;
    if (conditions !== undefined) updates.conditions = JSON.stringify(conditions);
    if (health_goals !== undefined) updates.health_goals = JSON.stringify(health_goals);
    if (allergies !== undefined) updates.allergies = JSON.stringify(allergies);
    if (emergency_contact !== undefined) updates.emergency_contact = JSON.stringify(emergency_contact);

    if (Object.keys(updates).length > 0) {
      const { error: updateErr } = await db.supabase
        .from('users')
        .update(updates)
        .eq('id', req.user.id);
      if (updateErr) throw updateErr;
    }

    // Re-calculate BMI and health score
    if (height_cm && weight_kg) {
      const heightM = height_cm / 100;
      const bmi = parseFloat((weight_kg / (heightM * heightM)).toFixed(1));
      let healthScore = 85;
      if (bmi >= 18.5 && bmi <= 24.9) healthScore += 5;
      else healthScore -= 5;

      const { error: scoreErr } = await db.supabase
        .from('users')
        .update({ health_score: healthScore })
        .eq('id', req.user.id);
      if (scoreErr) throw scoreErr;

      const { error: bmiErr } = await db.supabase
        .from('vitals')
        .insert({
          user_id: req.user.id,
          type: 'bmi',
          value: bmi,
          unit: 'kg/m²',
          notes: 'Profile update auto-calc'
        });
      if (bmiErr) throw bmiErr;
    }

    const { error: auditErr } = await db.supabase
      .from('audit_logs')
      .insert({
        user_id: req.user.id,
        action: 'Updated Profile Information',
        ip_address: req.ip || '127.0.0.1'
      });
    if (auditErr) console.warn('Profile audit log warning:', auditErr.message);

    res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Update Subscription Plan (mock checkout upgrade)
router.post('/plan', authenticateToken, async (req, res) => {
  try {
    const { plan } = req.body;
    const validPlans = ['free', 'premium_individual', 'premium_family', 'corporate'];
    if (!validPlans.includes(plan)) {
      return res.status(400).json({ success: false, message: 'Invalid plan.' });
    }

    const { error: planErr } = await db.supabase
      .from('users')
      .update({ plan })
      .eq('id', req.user.id);
    if (planErr) throw planErr;

    const { error: notifErr } = await db.supabase
      .from('notifications')
      .insert({
        user_id: req.user.id,
        title: 'Subscription Updated',
        message: `You have successfully switched to the ${plan.replace('_', ' ').toUpperCase()} plan!`,
        type: 'reward'
      });
    if (notifErr) console.warn('Plan notification warning:', notifErr.message);

    res.json({ success: true, message: `Plan upgraded to ${plan}`, plan });
  } catch (error) {
    console.error('Plan upgrade error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Update Privacy / Consent Settings
router.patch('/consent', authenticateToken, async (req, res) => {
  try {
    const { consent_settings, two_factor_enabled } = req.body;
    const updates = {};

    if (consent_settings !== undefined) {
      updates.consent_settings = JSON.stringify(consent_settings);
    }

    if (two_factor_enabled !== undefined) {
      updates.two_factor_enabled = two_factor_enabled ? 1 : 0;
    }

    if (Object.keys(updates).length > 0) {
      const { error } = await db.supabase
        .from('users')
        .update(updates)
        .eq('id', req.user.id);
      if (error) throw error;
    }

    res.json({ success: true, message: 'Privacy & Security settings updated.' });
  } catch (error) {
    console.error('Consent error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Download Complete User Data (GDPR / Privacy Compliance)
router.get('/export-data', authenticateToken, async (req, res) => {
  try {
    const [
      { data: user, error: userErr },
      { data: family, error: famErr },
      { data: vitals, error: vitalsErr },
      { data: medicines, error: medsErr },
      { data: records, error: recErr },
      { data: appointments, error: apptErr },
      { data: auditLogs, error: auditErr }
    ] = await Promise.all([
      db.supabase.from('users').select('id, name, email, phone, age, gender, blood_group, height_cm, weight_kg, current_mode, points, streak_days, plan, created_at').eq('id', req.user.id).maybeSingle(),
      db.supabase.from('family_members').select('*').eq('user_id', req.user.id),
      db.supabase.from('vitals').select('*').eq('user_id', req.user.id).order('logged_at', { ascending: false }),
      db.supabase.from('medicines').select('*').eq('user_id', req.user.id),
      db.supabase.from('records').select('*').eq('user_id', req.user.id),
      db.supabase.from('appointments').select('*').eq('user_id', req.user.id),
      db.supabase.from('audit_logs').select('*').eq('user_id', req.user.id).order('timestamp', { ascending: false })
    ]);

    const firstErr = userErr || famErr || vitalsErr || medsErr || recErr || apptErr || auditErr;
    if (firstErr) throw firstErr;

    const exportBundle = {
      exportTimestamp: new Date().toISOString(),
      user,
      familyMembers: family || [],
      vitalsHistory: vitals || [],
      medicinesSchedule: medicines || [],
      medicalRecordsVault: records || [],
      appointmentsHistory: appointments || [],
      securityAuditLogs: auditLogs || []
    };

    res.json({ success: true, data: exportBundle });
  } catch (error) {
    console.error('Export data error:', error);
    res.status(500).json({ success: false, message: 'Server error exporting data.' });
  }
});

// Get Audit Logs
router.get('/audit-logs', authenticateToken, async (req, res) => {
  try {
    const { data: logs, error } = await db.supabase
      .from('audit_logs')
      .select('*')
      .eq('user_id', req.user.id)
      .order('timestamp', { ascending: false })
      .limit(30);
    if (error) throw error;
    res.json({ success: true, logs: logs || [] });
  } catch (error) {
    console.error('Audit logs error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// --- FAMILY MEMBERS CRUD ---
router.get('/family', authenticateToken, async (req, res) => {
  try {
    const { data: members, error } = await db.supabase
      .from('family_members')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    const parsed = (members || []).map(m => ({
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

router.post('/family', authenticateToken, async (req, res) => {
  try {
    const { name, relation, age, gender, blood_group, conditions = [], allergies = [], emergency_contact, avatar } = req.body;
    if (!name || !relation) {
      return res.status(400).json({ success: false, message: 'Name and relation are required.' });
    }

    const defaultAvatar = avatar || (gender === 'Female' ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150' : 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150');

    const { data: inserted, error } = await db.supabase
      .from('family_members')
      .insert({
        user_id: req.user.id,
        name,
        relation,
        age: age || 30,
        gender: gender || 'Other',
        blood_group: blood_group || 'O+',
        conditions: JSON.stringify(conditions),
        allergies: JSON.stringify(allergies),
        emergency_contact: emergency_contact || '',
        avatar: defaultAvatar
      })
      .select('id')
      .single();
    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Family member added successfully.',
      familyMember: { id: inserted.id, name, relation, age, gender, blood_group, conditions, allergies, avatar: defaultAvatar }
    });
  } catch (error) {
    console.error('Add family error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.delete('/family/:id', authenticateToken, async (req, res) => {
  try {
    const { error } = await db.supabase
      .from('family_members')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);
    if (error) throw error;
    res.json({ success: true, message: 'Family member removed.' });
  } catch (error) {
    console.error('Delete family error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

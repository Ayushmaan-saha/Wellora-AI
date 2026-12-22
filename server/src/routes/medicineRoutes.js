const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all medicines (Optionally for a family member)
router.get('/', authenticateToken, (req, res) => {
  try {
    const { family_member_id } = req.query;
    let query = 'SELECT * FROM medicines WHERE user_id = ?';
    const params = [req.user.id];

    if (family_member_id) {
      query += ' AND family_member_id = ?';
      params.push(family_member_id);
    } else {
      query += ' AND family_member_id IS NULL';
    }

    const medicines = db.prepare(query).all(...params);

    const parsedMeds = medicines.map(m => ({
      ...m,
      timings: JSON.parse(m.timings || '[]'),
      is_low_stock: m.stock_remaining <= m.low_stock_threshold
    }));

    // Fetch today's dose logs
    const todayLogs = db.prepare(`
      SELECT * FROM medicine_logs
      WHERE user_id = ? AND date(logged_at) = date('now')
    `).all(req.user.id);

    // Calculate adherence percentage
    const allLogs = db.prepare(`
      SELECT status FROM medicine_logs
      WHERE user_id = ? AND logged_at >= datetime('now', '-30 days')
    `).all(req.user.id);

    const takenCount = allLogs.filter(l => l.status === 'taken').length;
    const adherenceRate = allLogs.length > 0 ? Math.round((takenCount / allLogs.length) * 100) : 95;

    res.json({
      success: true,
      medicines: parsedMeds,
      todayLogs,
      adherenceRate
    });
  } catch (error) {
    console.error('Get medicines error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Add a new medicine
router.post('/', authenticateToken, (req, res) => {
  try {
    const { name, dosage, frequency, timings = [], food_relation = 'after_food', duration_days = 30, stock_remaining = 30, low_stock_threshold = 5, prescription_url = '', family_member_id } = req.body;

    if (!name || !dosage || !frequency) {
      return res.status(400).json({ success: false, message: 'Medicine name, dosage, and frequency are required.' });
    }

    const result = db.prepare(`
      INSERT INTO medicines (
        user_id, family_member_id, name, dosage, frequency, timings, food_relation,
        duration_days, stock_remaining, low_stock_threshold, prescription_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.user.id,
      family_member_id || null,
      name,
      dosage,
      frequency,
      JSON.stringify(timings.length ? timings : ['08:00 AM']),
      food_relation,
      duration_days,
      stock_remaining,
      low_stock_threshold,
      prescription_url
    );

    res.status(201).json({
      success: true,
      message: 'Medicine added to schedule successfully!',
      medicine: { id: result.lastInsertRowid, name, dosage, frequency, timings, stock_remaining }
    });
  } catch (error) {
    console.error('Add medicine error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Log dose taken / missed
router.post('/:id/log', authenticateToken, (req, res) => {
  try {
    const { scheduled_time, status = 'taken', family_member_id } = req.body;
    const medicineId = req.params.id;

    const med = db.prepare('SELECT * FROM medicines WHERE id = ? AND user_id = ?').get(medicineId, req.user.id);
    if (!med) {
      return res.status(404).json({ success: false, message: 'Medicine not found.' });
    }

    db.prepare(`
      INSERT INTO medicine_logs (medicine_id, user_id, family_member_id, scheduled_time, status)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      medicineId,
      req.user.id,
      family_member_id || null,
      scheduled_time || 'Now',
      status
    );

    // If taken, decrease stock and reward points
    if (status === 'taken') {
      const newStock = Math.max(0, med.stock_remaining - 1);
      db.prepare('UPDATE medicines SET stock_remaining = ? WHERE id = ?').run(newStock, medicineId);
      db.prepare('UPDATE users SET points = points + 10 WHERE id = ?').run(req.user.id);

      // If low stock reached, create notification
      if (newStock <= med.low_stock_threshold) {
        db.prepare(`
          INSERT INTO notifications (user_id, title, message, type, link_url)
          VALUES (?, 'Low Medicine Stock Alert', ?, 'medicine_reminder', '/app/medicines')
        `).run(req.user.id, `Your medicine "${med.name}" has only ${newStock} doses left. Re-order now to avoid missed doses.`);
      }
    } else if (status === 'missed' && family_member_id) {
      // Caregiver alert for elderly family members
      const fam = db.prepare('SELECT name, relation FROM family_members WHERE id = ?').get(family_member_id);
      if (fam) {
        db.prepare(`
          INSERT INTO notifications (user_id, title, message, type, link_url)
          VALUES (?, 'Caregiver Alert: Missed Dose', ?, 'risk_alert', '/app/family')
        `).run(req.user.id, `Alert: ${fam.name} missed their scheduled ${med.name} (${scheduled_time}). Please verify.`);
      }
    }

    res.json({
      success: true,
      message: status === 'taken' ? 'Dose marked as taken! +10 points.' : 'Dose logged.',
      status,
      stockRemaining: Math.max(0, med.stock_remaining - (status === 'taken' ? 1 : 0))
    });
  } catch (error) {
    console.error('Log dose error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Update or delete medicine
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    db.prepare('DELETE FROM medicines WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.json({ success: true, message: 'Medicine removed from schedule.' });
  } catch (error) {
    console.error('Delete medicine error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

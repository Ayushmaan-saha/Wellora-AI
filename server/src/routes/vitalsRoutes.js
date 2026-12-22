const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get Vitals History (Filtered by type and family_member_id)
router.get('/', authenticateToken, (req, res) => {
  try {
    const { type, family_member_id, limit = 50 } = req.query;
    let query = 'SELECT * FROM vitals WHERE user_id = ?';
    const params = [req.user.id];

    if (family_member_id) {
      query += ' AND family_member_id = ?';
      params.push(family_member_id);
    } else {
      query += ' AND family_member_id IS NULL';
    }

    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }

    query += ' ORDER BY logged_at ASC LIMIT ?';
    params.push(parseInt(limit));

    const vitals = db.prepare(query).all(...params);

    // Also get latest summary for dashboard widgets
    const latestQuery = `
      SELECT type, value, value_secondary, unit, logged_at
      FROM vitals
      WHERE user_id = ? AND family_member_id ${family_member_id ? '= ?' : 'IS NULL'}
      GROUP BY type
      HAVING MAX(logged_at)
    `;
    const summaryParams = family_member_id ? [req.user.id, family_member_id] : [req.user.id];
    const latestSummary = db.prepare(latestQuery).all(...summaryParams);

    res.json({ success: true, vitals, summary: latestSummary });
  } catch (error) {
    console.error('Get vitals error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Log a new Vital
router.post('/', authenticateToken, (req, res) => {
  try {
    const { type, value, value_secondary, unit, notes, family_member_id } = req.body;

    if (!type || value === undefined) {
      return res.status(400).json({ success: false, message: 'Type and value are required.' });
    }

    const result = db.prepare(`
      INSERT INTO vitals (user_id, family_member_id, type, value, value_secondary, unit, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.user.id,
      family_member_id || null,
      type,
      parseFloat(value),
      value_secondary ? parseFloat(value_secondary) : null,
      unit || '',
      notes || ''
    );

    // Reward gamification points for logging
    db.prepare('UPDATE users SET points = points + 15 WHERE id = ?').run(req.user.id);

    // If logging weight, auto-update user weight and BMI
    if (type === 'weight' && !family_member_id) {
      const user = db.prepare('SELECT height_cm FROM users WHERE id = ?').get(req.user.id);
      if (user && user.height_cm) {
        const heightM = user.height_cm / 100;
        const bmi = parseFloat((value / (heightM * heightM)).toFixed(1));
        db.prepare('UPDATE users SET weight_kg = ? WHERE id = ?').run(value, req.user.id);
        db.prepare(`
          INSERT INTO vitals (user_id, type, value, unit, notes)
          VALUES (?, 'bmi', ?, 'kg/m²', 'Auto calculated from weight')
        `).run(req.user.id, bmi);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Vital logged successfully! +15 points earned.',
      vital: { id: result.lastInsertRowid, type, value, value_secondary, unit, notes }
    });
  } catch (error) {
    console.error('Log vital error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Simulated Wearable Sync (Apple Health, Fitbit, Garmin, Noise)
router.post('/sync-wearable', authenticateToken, (req, res) => {
  try {
    const { device = 'Smart Watch' } = req.body;

    // Generate realistic simulated stream of day's vitals
    const randomSteps = Math.floor(8000 + Math.random() * 4500);
    const randomHR = Math.floor(68 + Math.random() * 8);
    const randomSleep = (6.8 + Math.random() * 1.5).toFixed(1);
    const randomWater = Math.floor(2200 + Math.random() * 800);
    const randomCalories = Math.floor(1900 + Math.random() * 500);

    const insertVital = db.prepare(`
      INSERT INTO vitals (user_id, type, value, unit, notes)
      VALUES (?, ?, ?, ?, ?)
    `);

    insertVital.run(req.user.id, 'steps', randomSteps, 'steps', `Synced from ${device}`);
    insertVital.run(req.user.id, 'heart_rate', randomHR, 'bpm', `Resting HR from ${device}`);
    insertVital.run(req.user.id, 'sleep', parseFloat(randomSleep), 'hrs', `Deep/REM tracked by ${device}`);
    insertVital.run(req.user.id, 'water', randomWater, 'ml', `Hydration log from ${device}`);
    insertVital.run(req.user.id, 'calories', randomCalories, 'kcal', `Active burn from ${device}`);

    // Gamification points & streak
    db.prepare('UPDATE users SET points = points + 35, streak_days = streak_days + 1 WHERE id = ?').run(req.user.id);

    res.json({
      success: true,
      message: `Successfully synced live health metrics from ${device}! +35 points earned.`,
      syncedData: {
        steps: randomSteps,
        heartRate: randomHR,
        sleepHours: randomSleep,
        waterMl: randomWater,
        caloriesBurned: randomCalories
      }
    });
  } catch (error) {
    console.error('Wearable sync error:', error);
    res.status(500).json({ success: false, message: 'Server error during wearable sync.' });
  }
});

// Delete vital log
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    db.prepare('DELETE FROM vitals WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.json({ success: true, message: 'Log deleted.' });
  } catch (error) {
    console.error('Delete vital error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

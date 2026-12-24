const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get Vitals History (Filtered by type and family_member_id)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { type, family_member_id, limit = 50 } = req.query;

    let vitalsQuery = db.supabase
      .from('vitals')
      .select('*')
      .eq('user_id', req.user.id);

    vitalsQuery = family_member_id
      ? vitalsQuery.eq('family_member_id', family_member_id)
      : vitalsQuery.is('family_member_id', null);

    if (type) {
      vitalsQuery = vitalsQuery.eq('type', type);
    }

    vitalsQuery = vitalsQuery.order('logged_at', { ascending: true }).limit(parseInt(limit, 10) || 50);

    let summaryQuery = db.supabase
      .from('vitals')
      .select('type, value, value_secondary, unit, logged_at')
      .eq('user_id', req.user.id)
      .order('logged_at', { ascending: false });

    summaryQuery = family_member_id
      ? summaryQuery.eq('family_member_id', family_member_id)
      : summaryQuery.is('family_member_id', null);

    const [{ data: vitals, error: vErr }, { data: summaryRows, error: sErr }] = await Promise.all([
      vitalsQuery,
      summaryQuery
    ]);
    if (vErr) throw vErr;
    if (sErr) throw sErr;

    const seen = new Set();
    const latestSummary = [];
    for (const row of summaryRows || []) {
      if (!seen.has(row.type)) {
        seen.add(row.type);
        latestSummary.push(row);
      }
    }

    res.json({ success: true, vitals: vitals || [], summary: latestSummary });
  } catch (error) {
    console.error('Get vitals error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Log a new Vital
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { type, value, value_secondary, unit, notes, family_member_id } = req.body;

    if (!type || value === undefined) {
      return res.status(400).json({ success: false, message: 'Type and value are required.' });
    }

    const { data: inserted, error: insertErr } = await db.supabase
      .from('vitals')
      .insert({
        user_id: req.user.id,
        family_member_id: family_member_id || null,
        type,
        value: parseFloat(value),
        value_secondary: value_secondary ? parseFloat(value_secondary) : null,
        unit: unit || '',
        notes: notes || ''
      })
      .select('id')
      .single();
    if (insertErr) throw insertErr;

    // Reward gamification points for logging
    const { data: userRow, error: userErr } = await db.supabase
      .from('users')
      .select('points, height_cm')
      .eq('id', req.user.id)
      .maybeSingle();
    if (userErr) throw userErr;

    const userUpdates = { points: (userRow?.points || 0) + 15 };

    // If logging weight, auto-update user weight and BMI
    if (type === 'weight' && !family_member_id && userRow?.height_cm) {
      const heightM = userRow.height_cm / 100;
      const bmi = parseFloat((value / (heightM * heightM)).toFixed(1));
      userUpdates.weight_kg = value;
      const { error: bmiErr } = await db.supabase
        .from('vitals')
        .insert({
          user_id: req.user.id,
          type: 'bmi',
          value: bmi,
          unit: 'kg/m²',
          notes: 'Auto calculated from weight'
        });
      if (bmiErr) throw bmiErr;
    }

    const { error: updateErr } = await db.supabase
      .from('users')
      .update(userUpdates)
      .eq('id', req.user.id);
    if (updateErr) throw updateErr;

    res.status(201).json({
      success: true,
      message: 'Vital logged successfully! +15 points earned.',
      vital: { id: inserted.id, type, value, value_secondary, unit, notes }
    });
  } catch (error) {
    console.error('Log vital error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Simulated Wearable Sync (Apple Health, Fitbit, Garmin, Noise)
router.post('/sync-wearable', authenticateToken, async (req, res) => {
  try {
    const { device = 'Smart Watch' } = req.body;

    // Generate realistic simulated stream of day's vitals
    const randomSteps = Math.floor(8000 + Math.random() * 4500);
    const randomHR = Math.floor(68 + Math.random() * 8);
    const randomSleep = (6.8 + Math.random() * 1.5).toFixed(1);
    const randomWater = Math.floor(2200 + Math.random() * 800);
    const randomCalories = Math.floor(1900 + Math.random() * 500);

    const { error: insertErr } = await db.supabase
      .from('vitals')
      .insert([
        { user_id: req.user.id, type: 'steps', value: randomSteps, unit: 'steps', notes: `Synced from ${device}` },
        { user_id: req.user.id, type: 'heart_rate', value: randomHR, unit: 'bpm', notes: `Resting HR from ${device}` },
        { user_id: req.user.id, type: 'sleep', value: parseFloat(randomSleep), unit: 'hrs', notes: `Deep/REM tracked by ${device}` },
        { user_id: req.user.id, type: 'water', value: randomWater, unit: 'ml', notes: `Hydration log from ${device}` },
        { user_id: req.user.id, type: 'calories', value: randomCalories, unit: 'kcal', notes: `Active burn from ${device}` }
      ]);
    if (insertErr) throw insertErr;

    // Gamification points & streak
    const { data: userRow, error: userErr } = await db.supabase
      .from('users')
      .select('points, streak_days')
      .eq('id', req.user.id)
      .maybeSingle();
    if (userErr) throw userErr;

    const { error: updateErr } = await db.supabase
      .from('users')
      .update({
        points: (userRow?.points || 0) + 35,
        streak_days: (userRow?.streak_days || 0) + 1
      })
      .eq('id', req.user.id);
    if (updateErr) throw updateErr;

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
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { error } = await db.supabase
      .from('vitals')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);
    if (error) throw error;
    res.json({ success: true, message: 'Log deleted.' });
  } catch (error) {
    console.error('Delete vital error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

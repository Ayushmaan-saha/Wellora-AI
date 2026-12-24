const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all medicines (Optionally for a family member)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { family_member_id } = req.query;

    let medQuery = db.supabase
      .from('medicines')
      .select('*')
      .eq('user_id', req.user.id);

    medQuery = family_member_id
      ? medQuery.eq('family_member_id', family_member_id)
      : medQuery.is('family_member_id', null);

    const todayStart = `${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`;
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

    const [
      { data: medicines, error: medErr },
      { data: todayLogs, error: todayErr },
      { data: allLogs, error: allErr }
    ] = await Promise.all([
      medQuery,
      db.supabase.from('medicine_logs').select('*').eq('user_id', req.user.id).gte('logged_at', todayStart),
      db.supabase.from('medicine_logs').select('status').eq('user_id', req.user.id).gte('logged_at', thirtyDaysAgo)
    ]);

    const firstErr = medErr || todayErr || allErr;
    if (firstErr) throw firstErr;

    const parsedMeds = (medicines || []).map(m => ({
      ...m,
      timings: JSON.parse(m.timings || '[]'),
      is_low_stock: m.stock_remaining <= m.low_stock_threshold
    }));

    const logs = allLogs || [];
    const takenCount = logs.filter(l => l.status === 'taken').length;
    const adherenceRate = logs.length > 0 ? Math.round((takenCount / logs.length) * 100) : 95;

    res.json({
      success: true,
      medicines: parsedMeds,
      todayLogs: todayLogs || [],
      adherenceRate
    });
  } catch (error) {
    console.error('Get medicines error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Add a new medicine
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, dosage, frequency, timings = [], food_relation = 'after_food', duration_days = 30, stock_remaining = 30, low_stock_threshold = 5, prescription_url = '', family_member_id } = req.body;

    if (!name || !dosage || !frequency) {
      return res.status(400).json({ success: false, message: 'Medicine name, dosage, and frequency are required.' });
    }

    const { data: inserted, error } = await db.supabase
      .from('medicines')
      .insert({
        user_id: req.user.id,
        family_member_id: family_member_id || null,
        name,
        dosage,
        frequency,
        timings: JSON.stringify(timings.length ? timings : ['08:00 AM']),
        food_relation,
        duration_days,
        stock_remaining,
        low_stock_threshold,
        prescription_url
      })
      .select('id')
      .single();
    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Medicine added to schedule successfully!',
      medicine: { id: inserted.id, name, dosage, frequency, timings, stock_remaining }
    });
  } catch (error) {
    console.error('Add medicine error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Log dose taken / missed
router.post('/:id/log', authenticateToken, async (req, res) => {
  try {
    const { scheduled_time, status = 'taken', family_member_id } = req.body;
    const medicineId = req.params.id;

    const { data: med, error: medErr } = await db.supabase
      .from('medicines')
      .select('*')
      .eq('id', medicineId)
      .eq('user_id', req.user.id)
      .maybeSingle();
    if (medErr) throw medErr;
    if (!med) {
      return res.status(404).json({ success: false, message: 'Medicine not found.' });
    }

    const { error: logErr } = await db.supabase
      .from('medicine_logs')
      .insert({
        medicine_id: medicineId,
        user_id: req.user.id,
        family_member_id: family_member_id || null,
        scheduled_time: scheduled_time || 'Now',
        status
      });
    if (logErr) throw logErr;

    // If taken, decrease stock and reward points
    if (status === 'taken') {
      const newStock = Math.max(0, med.stock_remaining - 1);
      const { error: stockErr } = await db.supabase
        .from('medicines')
        .update({ stock_remaining: newStock })
        .eq('id', medicineId);
      if (stockErr) throw stockErr;

      const { data: userRow, error: userErr } = await db.supabase
        .from('users')
        .select('points')
        .eq('id', req.user.id)
        .maybeSingle();
      if (userErr) throw userErr;

      const { error: ptsErr } = await db.supabase
        .from('users')
        .update({ points: (userRow?.points || 0) + 10 })
        .eq('id', req.user.id);
      if (ptsErr) throw ptsErr;

      // If low stock reached, create notification
      if (newStock <= med.low_stock_threshold) {
        const { error: notifErr } = await db.supabase
          .from('notifications')
          .insert({
            user_id: req.user.id,
            title: 'Low Medicine Stock Alert',
            message: `Your medicine "${med.name}" has only ${newStock} doses left. Re-order now to avoid missed doses.`,
            type: 'medicine_reminder',
            link_url: '/app/medicines'
          });
        if (notifErr) console.warn('Low stock notification warning:', notifErr.message);
      }
    } else if (status === 'missed' && family_member_id) {
      // Caregiver alert for elderly family members
      const { data: fam } = await db.supabase
        .from('family_members')
        .select('name, relation')
        .eq('id', family_member_id)
        .maybeSingle();
      if (fam) {
        const { error: notifErr } = await db.supabase
          .from('notifications')
          .insert({
            user_id: req.user.id,
            title: 'Caregiver Alert: Missed Dose',
            message: `Alert: ${fam.name} missed their scheduled ${med.name} (${scheduled_time}). Please verify.`,
            type: 'risk_alert',
            link_url: '/app/family'
          });
        if (notifErr) console.warn('Caregiver alert warning:', notifErr.message);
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
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { error } = await db.supabase
      .from('medicines')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);
    if (error) throw error;
    res.json({ success: true, message: 'Medicine removed from schedule.' });
  } catch (error) {
    console.error('Delete medicine error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

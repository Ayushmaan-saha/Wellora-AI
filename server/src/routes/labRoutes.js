const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all diagnostic test packages
router.get('/tests', async (req, res) => {
  try {
    const { category } = req.query;
    let query = db.supabase.from('lab_tests').select('*');

    if (category && category !== 'All') {
      query = query.eq('category', category);
    }

    const { data: tests, error } = await query
      .order('is_popular', { ascending: false })
      .order('price', { ascending: true });
    if (error) throw error;

    res.json({ success: true, tests: tests || [] });
  } catch (error) {
    console.error('Get lab tests error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Book a diagnostic test (Home sample collection)
router.post('/bookings', authenticateToken, async (req, res) => {
  try {
    const { test_id, booking_date, time_slot, home_collection = 1, address, family_member_id } = req.body;

    if (!test_id || !booking_date || !time_slot) {
      return res.status(400).json({ success: false, message: 'Test, booking date, and time slot are required.' });
    }

    const { data: test, error: testErr } = await db.supabase
      .from('lab_tests')
      .select('*')
      .eq('id', test_id)
      .maybeSingle();
    if (testErr) throw testErr;
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test package not found.' });
    }

    const { data: booking, error: bookingErr } = await db.supabase
      .from('lab_bookings')
      .insert({
        user_id: req.user.id,
        family_member_id: family_member_id || null,
        test_id,
        booking_date,
        time_slot,
        home_collection: home_collection ? 1 : 0,
        address: address || 'Registered Residential Address',
        status: 'scheduled'
      })
      .select('id')
      .single();
    if (bookingErr) throw bookingErr;

    // Auto-generate integrated diagnostic lab report in Vault
    const { data: record, error: recordErr } = await db.supabase
      .from('records')
      .insert({
        user_id: req.user.id,
        family_member_id: family_member_id || null,
        title: `${test.title} (Diagnostic Report)`,
        category: 'lab_report',
        file_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        doctor_name: 'Wellora Diagnostics Lab',
        hospital_name: 'Apex Pathology Lab',
        date: booking_date,
        tags: JSON.stringify([test.category, 'Home Collection', 'Verified Report']),
        notes: `Sample collection scheduled for ${time_slot} at ${address || 'Home'}. Full biomarker analysis.`,
        is_lab_synced: 1
      })
      .select('id')
      .single();
    if (recordErr) throw recordErr;

    const { error: linkErr } = await db.supabase
      .from('lab_bookings')
      .update({ report_record_id: record.id })
      .eq('id', booking.id);
    if (linkErr) throw linkErr;

    // Notification
    const { error: notifErr } = await db.supabase
      .from('notifications')
      .insert({
        user_id: req.user.id,
        title: 'Diagnostic Test Booked',
        message: `Your ${test.title} is confirmed for ${booking_date} (${time_slot}). Phlebotomist will arrive with barcoded vacuum tubes.`,
        type: 'lab_report',
        link_url: '/app/records'
      });
    if (notifErr) console.warn('Lab booking notification warning:', notifErr.message);

    // Reward points
    const { data: userRow, error: userErr } = await db.supabase
      .from('users')
      .select('points')
      .eq('id', req.user.id)
      .maybeSingle();
    if (userErr) throw userErr;

    const { error: ptsErr } = await db.supabase
      .from('users')
      .update({ points: (userRow?.points || 0) + 40 })
      .eq('id', req.user.id);
    if (ptsErr) throw ptsErr;

    res.status(201).json({
      success: true,
      message: 'Diagnostic test booked successfully! Report will sync directly to your Health Vault. +40 points earned.',
      bookingId: booking.id
    });
  } catch (error) {
    console.error('Book lab test error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get user lab bookings
router.get('/bookings', authenticateToken, async (req, res) => {
  try {
    const { data: rows, error } = await db.supabase
      .from('lab_bookings')
      .select('*, lab_tests(title, category, test_count, discounted_price, sample_type)')
      .eq('user_id', req.user.id)
      .order('booking_date', { ascending: false });
    if (error) throw error;

    const recordIds = [...new Set((rows || []).map(b => b.report_record_id).filter(Boolean))];
    let recordUrlMap = {};
    if (recordIds.length > 0) {
      const { data: recs, error: recErr } = await db.supabase
        .from('records')
        .select('id, file_url')
        .in('id', recordIds);
      if (recErr) throw recErr;
      for (const r of recs || []) recordUrlMap[r.id] = r.file_url;
    }

    const bookings = (rows || []).map(b => {
      const { lab_tests: t, ...rest } = b;
      return {
        ...rest,
        test_title: t?.title || null,
        category: t?.category || null,
        test_count: t?.test_count ?? null,
        discounted_price: t?.discounted_price ?? null,
        sample_type: t?.sample_type || null,
        report_file_url: recordUrlMap[b.report_record_id] || null
      };
    });

    res.json({ success: true, bookings });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

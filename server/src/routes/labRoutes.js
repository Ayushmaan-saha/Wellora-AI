const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all diagnostic test packages
router.get('/tests', (req, res) => {
  try {
    const { category } = req.query;
    let query = 'SELECT * FROM lab_tests WHERE 1=1';
    const params = [];

    if (category && category !== 'All') {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ' ORDER BY is_popular DESC, price ASC';

    const tests = db.prepare(query).all(...params);
    res.json({ success: true, tests });
  } catch (error) {
    console.error('Get lab tests error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Book a diagnostic test (Home sample collection)
router.post('/bookings', authenticateToken, (req, res) => {
  try {
    const { test_id, booking_date, time_slot, home_collection = 1, address, family_member_id } = req.body;

    if (!test_id || !booking_date || !time_slot) {
      return res.status(400).json({ success: false, message: 'Test, booking date, and time slot are required.' });
    }

    const test = db.prepare('SELECT * FROM lab_tests WHERE id = ?').get(test_id);
    if (!test) {
      return res.status(404).json({ success: false, message: 'Test package not found.' });
    }

    const bookingResult = db.prepare(`
      INSERT INTO lab_bookings (
        user_id, family_member_id, test_id, booking_date, time_slot,
        home_collection, address, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'scheduled')
    `).run(
      req.user.id,
      family_member_id || null,
      test_id,
      booking_date,
      time_slot,
      home_collection ? 1 : 0,
      address || 'Registered Residential Address'
    );

    // Auto-generate integrated diagnostic lab report in Vault
    const recordResult = db.prepare(`
      INSERT INTO records (
        user_id, family_member_id, title, category, file_url, doctor_name,
        hospital_name, date, tags, notes, is_lab_synced
      ) VALUES (?, ?, ?, 'lab_report', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 'Wellora Diagnostics Lab', 'Apex Pathology Lab', ?, ?, ?, 1)
    `).run(
      req.user.id,
      family_member_id || null,
      `${test.title} (Diagnostic Report)`,
      booking_date,
      JSON.stringify([test.category, 'Home Collection', 'Verified Report']),
      `Sample collection scheduled for ${time_slot} at ${address || 'Home'}. Full biomarker analysis.`
    );

    db.prepare('UPDATE lab_bookings SET report_record_id = ? WHERE id = ?').run(
      recordResult.lastInsertRowid,
      bookingResult.lastInsertRowid
    );

    // Notification
    db.prepare(`
      INSERT INTO notifications (user_id, title, message, type, link_url)
      VALUES (?, 'Diagnostic Test Booked', ?, 'lab_report', '/app/records')
    `).run(req.user.id, `Your ${test.title} is confirmed for ${booking_date} (${time_slot}). Phlebotomist will arrive with barcoded vacuum tubes.`);

    // Reward points
    db.prepare('UPDATE users SET points = points + 40 WHERE id = ?').run(req.user.id);

    res.status(201).json({
      success: true,
      message: 'Diagnostic test booked successfully! Report will sync directly to your Health Vault. +40 points earned.',
      bookingId: bookingResult.lastInsertRowid
    });
  } catch (error) {
    console.error('Book lab test error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get user lab bookings
router.get('/bookings', authenticateToken, (req, res) => {
  try {
    const bookings = db.prepare(`
      SELECT b.*, t.title as test_title, t.category, t.test_count, t.discounted_price, t.sample_type, r.file_url as report_file_url
      FROM lab_bookings b
      JOIN lab_tests t ON b.test_id = t.id
      LEFT JOIN records r ON b.report_record_id = r.id
      WHERE b.user_id = ?
      ORDER BY b.booking_date DESC
    `).all(req.user.id);

    res.json({ success: true, bookings });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

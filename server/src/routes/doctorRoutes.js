const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all verified doctors with filters
router.get('/', (req, res) => {
  try {
    const { specialty, search } = req.query;
    let query = 'SELECT * FROM doctors WHERE 1=1';
    const params = [];

    if (specialty && specialty !== 'All') {
      query += ' AND specialty LIKE ?';
      params.push(`%${specialty}%`);
    }

    if (search) {
      query += ' AND (name LIKE ? OR hospital_name LIKE ? OR location LIKE ? OR specialty LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY rating DESC';

    const doctors = db.prepare(query).all(...params);

    const parsedDocs = doctors.map(d => ({
      ...d,
      available_days: JSON.parse(d.available_days || '[]'),
      available_slots: JSON.parse(d.available_slots || '[]')
    }));

    res.json({ success: true, doctors: parsedDocs });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get Doctor Health Articles
router.get('/articles', (req, res) => {
  try {
    const articles = db.prepare(`
      SELECT a.*, d.name as doctor_name, d.specialty, d.hospital_name, d.image_url as doctor_image
      FROM doctor_articles a
      JOIN doctors d ON a.doctor_id = d.id
      ORDER BY a.published_at DESC
    `).all();

    res.json({ success: true, articles });
  } catch (error) {
    console.error('Get articles error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get User Appointments
router.get('/appointments', authenticateToken, (req, res) => {
  try {
    const appointments = db.prepare(`
      SELECT a.*, d.name as doctor_name, d.specialty, d.hospital_name, d.location, d.image_url as doctor_image, d.consultation_fee
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      WHERE a.user_id = ?
      ORDER BY a.appointment_date ASC
    `).all(req.user.id);

    res.json({ success: true, appointments });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Book an appointment
router.post('/appointments', authenticateToken, (req, res) => {
  try {
    const { doctor_id, appointment_date, time_slot, type = 'video', symptoms_reason, family_member_id } = req.body;

    if (!doctor_id || !appointment_date || !time_slot) {
      return res.status(400).json({ success: false, message: 'Doctor, date, and time slot are required.' });
    }

    const meetingLink = type === 'video' ? `https://wellora.ai/telehealth/room-${Math.floor(100000 + Math.random() * 900000)}` : '';

    const result = db.prepare(`
      INSERT INTO appointments (
        user_id, family_member_id, doctor_id, appointment_date, time_slot,
        type, status, symptoms_reason, meeting_link, prescription_notes
      ) VALUES (?, ?, ?, ?, ?, ?, 'upcoming', ?, ?, '')
    `).run(
      req.user.id,
      family_member_id || null,
      doctor_id,
      appointment_date,
      time_slot,
      type,
      symptoms_reason || 'General wellness consultation',
      meetingLink
    );

    const doc = db.prepare('SELECT name, specialty FROM doctors WHERE id = ?').get(doctor_id);

    // Create confirmation notification
    db.prepare(`
      INSERT INTO notifications (user_id, title, message, type, link_url)
      VALUES (?, 'Appointment Confirmed', ?, 'appointment', '/app/appointments')
    `).run(req.user.id, `Your ${type} appointment with ${doc.name} (${doc.specialty}) is scheduled for ${appointment_date} at ${time_slot}.`);

    // Reward points
    db.prepare('UPDATE users SET points = points + 25 WHERE id = ?').run(req.user.id);

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully! +25 points earned.',
      appointmentId: result.lastInsertRowid,
      meetingLink
    });
  } catch (error) {
    console.error('Book appointment error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Cancel Appointment
router.patch('/appointments/:id/cancel', authenticateToken, (req, res) => {
  try {
    db.prepare("UPDATE appointments SET status = 'cancelled' WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
    res.json({ success: true, message: 'Appointment cancelled.' });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

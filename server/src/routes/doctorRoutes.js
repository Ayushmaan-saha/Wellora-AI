const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all verified doctors with filters
router.get('/', async (req, res) => {
  try {
    const { specialty, search } = req.query;
    let query = db.supabase.from('doctors').select('*');

    if (specialty && specialty !== 'All') {
      const safeSpec = String(specialty).replace(/[%_,]/g, '');
      if (safeSpec) query = query.ilike('specialty', `%${safeSpec}%`);
    }

    if (search) {
      const safe = String(search).replace(/[%_,]/g, '');
      if (safe) {
        query = query.or(`name.ilike.%${safe}%,hospital_name.ilike.%${safe}%,location.ilike.%${safe}%,specialty.ilike.%${safe}%`);
      }
    }

    const { data: doctors, error } = await query.order('rating', { ascending: false });
    if (error) throw error;

    const parsedDocs = (doctors || []).map(d => ({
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
router.get('/articles', async (req, res) => {
  try {
    const { data: rows, error } = await db.supabase
      .from('doctor_articles')
      .select('*, doctors(name, specialty, hospital_name, image_url)')
      .order('published_at', { ascending: false });
    if (error) throw error;

    const articles = (rows || []).map(a => {
      const { doctors: doc, ...rest } = a;
      return {
        ...rest,
        doctor_name: doc?.name || null,
        specialty: doc?.specialty || null,
        hospital_name: doc?.hospital_name || null,
        doctor_image: doc?.image_url || null
      };
    });

    res.json({ success: true, articles });
  } catch (error) {
    console.error('Get articles error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get User Appointments
router.get('/appointments', authenticateToken, async (req, res) => {
  try {
    const { data: rows, error } = await db.supabase
      .from('appointments')
      .select('*, doctors(name, specialty, hospital_name, location, image_url, consultation_fee)')
      .eq('user_id', req.user.id)
      .order('appointment_date', { ascending: true });
    if (error) throw error;

    const appointments = (rows || []).map(a => {
      const { doctors: doc, ...rest } = a;
      return {
        ...rest,
        doctor_name: doc?.name || null,
        specialty: doc?.specialty || null,
        hospital_name: doc?.hospital_name || null,
        location: doc?.location || null,
        doctor_image: doc?.image_url || null,
        consultation_fee: doc?.consultation_fee ?? null
      };
    });

    res.json({ success: true, appointments });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Book an appointment
router.post('/appointments', authenticateToken, async (req, res) => {
  try {
    const { doctor_id, appointment_date, time_slot, type = 'video', symptoms_reason, family_member_id } = req.body;

    if (!doctor_id || !appointment_date || !time_slot) {
      return res.status(400).json({ success: false, message: 'Doctor, date, and time slot are required.' });
    }

    const meetingLink = type === 'video' ? `https://wellora.ai/telehealth/room-${Math.floor(100000 + Math.random() * 900000)}` : '';

    const { data: inserted, error: insertErr } = await db.supabase
      .from('appointments')
      .insert({
        user_id: req.user.id,
        family_member_id: family_member_id || null,
        doctor_id,
        appointment_date,
        time_slot,
        type,
        status: 'upcoming',
        symptoms_reason: symptoms_reason || 'General wellness consultation',
        meeting_link: meetingLink,
        prescription_notes: ''
      })
      .select('id')
      .single();
    if (insertErr) throw insertErr;

    const { data: doc } = await db.supabase
      .from('doctors')
      .select('name, specialty')
      .eq('id', doctor_id)
      .maybeSingle();

    // Create confirmation notification
    const { error: notifErr } = await db.supabase
      .from('notifications')
      .insert({
        user_id: req.user.id,
        title: 'Appointment Confirmed',
        message: `Your ${type} appointment with ${doc?.name || 'Doctor'} (${doc?.specialty || 'Specialist'}) is scheduled for ${appointment_date} at ${time_slot}.`,
        type: 'appointment',
        link_url: '/app/appointments'
      });
    if (notifErr) console.warn('Appointment notification warning:', notifErr.message);

    // Reward points
    const { data: userRow, error: userErr } = await db.supabase
      .from('users')
      .select('points')
      .eq('id', req.user.id)
      .maybeSingle();
    if (userErr) throw userErr;

    const { error: ptsErr } = await db.supabase
      .from('users')
      .update({ points: (userRow?.points || 0) + 25 })
      .eq('id', req.user.id);
    if (ptsErr) throw ptsErr;

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully! +25 points earned.',
      appointmentId: inserted.id,
      meetingLink
    });
  } catch (error) {
    console.error('Book appointment error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Cancel Appointment
router.patch('/appointments/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const { error } = await db.supabase
      .from('appointments')
      .update({ status: 'cancelled' })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);
    if (error) throw error;
    res.json({ success: true, message: 'Appointment cancelled.' });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

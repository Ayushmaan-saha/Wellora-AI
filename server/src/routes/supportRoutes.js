const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get user tickets
router.get('/tickets', authenticateToken, async (req, res) => {
  try {
    const { data: tickets, error } = await db.supabase
      .from('tickets')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;

    const parsedTickets = (tickets || []).map(t => ({
      ...t,
      messages: JSON.parse(t.messages || '[]')
    }));
    res.json({ success: true, tickets: parsedTickets });
  } catch (error) {
    console.error('Get tickets error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Create new support ticket
router.post('/tickets', authenticateToken, async (req, res) => {
  try {
    const { subject, category = 'General', priority = 'medium', message } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ success: false, message: 'Subject and message are required.' });
    }

    const { data: user, error: uErr } = await db.supabase
      .from('users')
      .select('name, email')
      .eq('id', req.user.id)
      .maybeSingle();
    if (uErr) throw uErr;

    const initialMessages = [
      { sender: 'user', message, timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16) },
      { sender: 'agent', message: 'Hello! Thank you for reaching out to Wellora Support. Our specialized care agent is reviewing your query.', timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16) }
    ];

    const { data: inserted, error: insertErr } = await db.supabase
      .from('tickets')
      .insert({
        user_id: req.user.id,
        user_name: user ? user.name : 'User',
        user_email: user ? user.email : 'user@wellora.ai',
        subject,
        category,
        priority,
        status: 'open',
        messages: JSON.stringify(initialMessages)
      })
      .select('id')
      .single();
    if (insertErr) throw insertErr;

    res.status(201).json({
      success: true,
      message: 'Support ticket submitted! Ticket #' + inserted.id,
      ticketId: inserted.id
    });
  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get Feature Requests & Feedback items
router.get('/feedback', async (req, res) => {
  try {
    const { data: feedbacks, error } = await db.supabase
      .from('feedbacks')
      .select('*')
      .order('upvotes', { ascending: false });
    if (error) throw error;
    res.json({ success: true, feedbacks: feedbacks || [] });
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Upvote Feature Request
router.post('/feedback/:id/upvote', async (req, res) => {
  try {
    const { data: item, error: getErr } = await db.supabase
      .from('feedbacks')
      .select('upvotes')
      .eq('id', req.params.id)
      .maybeSingle();
    if (getErr) throw getErr;
    if (!item) {
      return res.status(404).json({ success: false, message: 'Feedback item not found.' });
    }

    const newUpvotes = (item.upvotes || 0) + 1;
    const { error: updErr } = await db.supabase
      .from('feedbacks')
      .update({ upvotes: newUpvotes })
      .eq('id', req.params.id);
    if (updErr) throw updErr;

    res.json({ success: true, upvotes: newUpvotes });
  } catch (error) {
    console.error('Upvote feedback error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Create Feature Request
router.post('/feedback', authenticateToken, async (req, res) => {
  try {
    const { title, description, category = 'General', type = 'feature_request' } = req.body;

    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required.' });
    }

    const { data: user, error: uErr } = await db.supabase
      .from('users')
      .select('name')
      .eq('id', req.user.id)
      .maybeSingle();
    if (uErr) throw uErr;

    const { data: inserted, error: insertErr } = await db.supabase
      .from('feedbacks')
      .insert({
        user_id: req.user.id,
        user_name: user ? user.name : 'Anonymous',
        type,
        title,
        description,
        category,
        upvotes: 1,
        status: 'under_review'
      })
      .select('id')
      .single();
    if (insertErr) throw insertErr;

    res.status(201).json({
      success: true,
      message: 'Feature request submitted! The community can now upvote it.',
      feedbackId: inserted.id
    });
  } catch (error) {
    console.error('Create feedback error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Public Contact Form submission
router.post('/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required.' });
    }

    const { data: inserted, error } = await db.supabase
      .from('contact_inquiries')
      .insert({
        name,
        email,
        phone: phone || '',
        subject: subject || 'General Inquiry',
        message
      })
      .select('id')
      .single();
    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Our team will respond within 24 hours.',
      inquiryId: inserted.id
    });
  } catch (error) {
    console.error('Contact inquiry error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

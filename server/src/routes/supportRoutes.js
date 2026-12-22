const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get user tickets
router.get('/tickets', authenticateToken, (req, res) => {
  try {
    const tickets = db.prepare('SELECT * FROM tickets WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
    const parsedTickets = tickets.map(t => ({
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
router.post('/tickets', authenticateToken, (req, res) => {
  try {
    const { subject, category = 'General', priority = 'medium', message } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ success: false, message: 'Subject and message are required.' });
    }

    const user = db.prepare('SELECT name, email FROM users WHERE id = ?').get(req.user.id);
    const initialMessages = [
      { sender: 'user', message, timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16) },
      { sender: 'agent', message: 'Hello! Thank you for reaching out to Wellora Support. Our specialized care agent is reviewing your query.', timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16) }
    ];

    const result = db.prepare(`
      INSERT INTO tickets (user_id, user_name, user_email, subject, category, priority, status, messages)
      VALUES (?, ?, ?, ?, ?, ?, 'open', ?)
    `).run(
      req.user.id,
      user ? user.name : 'User',
      user ? user.email : 'user@wellora.ai',
      subject,
      category,
      priority,
      JSON.stringify(initialMessages)
    );

    res.status(201).json({
      success: true,
      message: 'Support ticket submitted! Ticket #' + result.lastInsertRowid,
      ticketId: result.lastInsertRowid
    });
  } catch (error) {
    console.error('Create ticket error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get Feature Requests & Feedback items
router.get('/feedback', (req, res) => {
  try {
    const feedbacks = db.prepare('SELECT * FROM feedbacks ORDER BY upvotes DESC').all();
    res.json({ success: true, feedbacks });
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Upvote Feature Request
router.post('/feedback/:id/upvote', (req, res) => {
  try {
    db.prepare('UPDATE feedbacks SET upvotes = upvotes + 1 WHERE id = ?').run(req.params.id);
    const item = db.prepare('SELECT upvotes FROM feedbacks WHERE id = ?').get(req.params.id);
    res.json({ success: true, upvotes: item.upvotes });
  } catch (error) {
    console.error('Upvote feedback error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Create Feature Request
router.post('/feedback', authenticateToken, (req, res) => {
  try {
    const { title, description, category = 'General', type = 'feature_request' } = req.body;

    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required.' });
    }

    const user = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.id);

    const result = db.prepare(`
      INSERT INTO feedbacks (user_id, user_name, type, title, description, category, upvotes, status)
      VALUES (?, ?, ?, ?, ?, ?, 1, 'under_review')
    `).run(
      req.user.id,
      user ? user.name : 'Anonymous',
      type,
      title,
      description,
      category
    );

    res.status(201).json({
      success: true,
      message: 'Feature request submitted! The community can now upvote it.',
      feedbackId: result.lastInsertRowid
    });
  } catch (error) {
    console.error('Create feedback error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Public Contact Form submission
router.post('/contact', (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required.' });
    }

    const result = db.prepare(`
      INSERT INTO contact_inquiries (name, email, phone, subject, message)
      VALUES (?, ?, ?, ?, ?)
    `).run(name, email, phone || '', subject || 'General Inquiry', message);

    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Our team will respond within 24 hours.',
      inquiryId: result.lastInsertRowid
    });
  } catch (error) {
    console.error('Contact inquiry error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

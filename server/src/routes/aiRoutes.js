const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const { generateAIResponse } = require('../services/aiService');

// Get Chat Message History
router.get('/history', authenticateToken, (req, res) => {
  try {
    const messages = db.prepare('SELECT * FROM chat_messages WHERE user_id = ? ORDER BY created_at ASC LIMIT 40').all(req.user.id);
    res.json({ success: true, messages });
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Send Chat Message to AI Assistant
router.post('/chat', authenticateToken, async (req, res) => {
  try {
    const { message, language = 'en' } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required.' });
    }

    // Save user message to database
    db.prepare('INSERT INTO chat_messages (user_id, role, message) VALUES (?, ?, ?)').run(
      req.user.id, 'user', message
    );

    // Call AI Service
    const aiResult = await generateAIResponse({
      message,
      userId: req.user.id,
      language
    });

    // Save assistant response to database
    db.prepare('INSERT INTO chat_messages (user_id, role, message) VALUES (?, ?, ?)').run(
      req.user.id, 'assistant', aiResult.reply
    );

    res.json({
      success: true,
      reply: aiResult.reply,
      isEmergency: aiResult.isEmergency,
      emergencyPhone: aiResult.emergencyPhone || null,
      disclaimer: aiResult.disclaimer
    });
  } catch (error) {
    console.error('AI chat error:', error);
    res.status(500).json({ success: false, message: 'Server error during AI response generation.' });
  }
});

// Clear Chat History
router.delete('/history', authenticateToken, (req, res) => {
  try {
    db.prepare('DELETE FROM chat_messages WHERE user_id = ?').run(req.user.id);
    res.json({ success: true, message: 'Chat history cleared.' });
  } catch (error) {
    console.error('Clear chat history error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

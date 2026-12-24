const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const { generateAIResponse } = require('../services/aiService');

// Get Chat Message History
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const { data: messages, error } = await db.supabase
      .from('chat_messages')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: true })
      .limit(40);
    if (error) throw error;
    res.json({ success: true, messages: messages || [] });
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
    const { error: userMsgErr } = await db.supabase
      .from('chat_messages')
      .insert({ user_id: req.user.id, role: 'user', message });
    if (userMsgErr) throw userMsgErr;

    // Call AI Service
    const aiResult = await generateAIResponse({
      message,
      userId: req.user.id,
      language
    });

    // Save assistant response to database
    const { error: assistantMsgErr } = await db.supabase
      .from('chat_messages')
      .insert({ user_id: req.user.id, role: 'assistant', message: aiResult.reply });
    if (assistantMsgErr) throw assistantMsgErr;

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
router.delete('/history', authenticateToken, async (req, res) => {
  try {
    const { error } = await db.supabase
      .from('chat_messages')
      .delete()
      .eq('user_id', req.user.id);
    if (error) throw error;
    res.json({ success: true, message: 'Chat history cleared.' });
  } catch (error) {
    console.error('Clear chat history error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

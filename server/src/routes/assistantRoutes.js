'use strict';

const express = require('express');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const router  = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const {
  handleChat,
  checkEmergency,
  runSymptomChecker,
  getDailyTip,
  explainReport,
  getMedicineInfo,
  explainRiskScore,
  isGeminiAvailable,
  testGeminiKey,
  setGeminiKey,
} = require('../services/aiService');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// ─── Input validation helper ──────────────────
function sanitise(str, maxLen = 2000) {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, maxLen);
}

// ─── GET /api/assistant/status ────────────────
router.get('/status', (req, res) => {
  res.json({
    success: true,
    geminiAvailable: isGeminiAvailable(),
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    mode: isGeminiAvailable() ? 'gemini' : 'clinical_fallback',
    model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
  });
});

// ─── POST /api/assistant/set-key ──────────────
router.post('/set-key', authenticateToken, async (req, res) => {
  try {
    const { apiKey, model } = req.body;
    if (!apiKey || typeof apiKey !== 'string' || apiKey.trim().length < 10) {
      return res.status(400).json({ success: false, message: 'Please provide a valid Gemini API key.' });
    }
    const targetModel = model || process.env.GEMINI_MODEL || 'gemini-1.5-flash';
    const testResult = await testGeminiKey(apiKey.trim(), targetModel);
    if (!testResult.success) {
      return res.status(400).json({ success: false, message: testResult.message });
    }
    setGeminiKey(apiKey.trim(), targetModel);
    try {
      const envPath = path.join(__dirname, '../../../.env');
      if (fs.existsSync(envPath)) {
        let envText = fs.readFileSync(envPath, 'utf8');
        if (envText.includes('GEMINI_API_KEY=')) {
          envText = envText.replace(/GEMINI_API_KEY=.*/g, `GEMINI_API_KEY=${apiKey.trim()}`);
        } else {
          envText += `\nGEMINI_API_KEY=${apiKey.trim()}`;
        }
        fs.writeFileSync(envPath, envText, 'utf8');
      }
    } catch (_) {}

    res.json({ success: true, message: 'Gemini API key verified and connected successfully!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── GET /api/assistant/conversations ─────────
router.get('/conversations', authenticateToken, async (req, res) => {
  try {
    if (db.isSupabase) {
      const { data: convs, error } = await db.supabase
        .from('assistant_conversations')
        .select('id, title, member_id, created_at, updated_at, assistant_messages(count)')
        .eq('user_id', req.user.id)
        .order('updated_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      const formatted = (convs || []).map(c => ({
        id: c.id,
        title: c.title,
        member_id: c.member_id,
        created_at: c.created_at,
        updated_at: c.updated_at,
        message_count: c.assistant_messages?.[0]?.count ?? 0
      }));
      return res.json({ success: true, conversations: formatted });
    }

    const convs = await db.prepare(`
      SELECT c.id, c.title, c.member_id, c.created_at, c.updated_at,
             COUNT(m.id) AS message_count
      FROM assistant_conversations c
      LEFT JOIN assistant_messages m ON m.conversation_id = c.id
      WHERE c.user_id = ?
      GROUP BY c.id
      ORDER BY c.updated_at DESC
      LIMIT 50
    `).all(req.user.id);
    res.json({ success: true, conversations: convs });
  } catch (e) {
    console.error('List conversations error:', e);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ─── GET /api/assistant/conversations/:id ─────
router.get('/conversations/:id', authenticateToken, async (req, res) => {
  try {
    if (db.isSupabase) {
      const { data: conv, error: convErr } = await db.supabase
        .from('assistant_conversations')
        .select('*')
        .eq('id', req.params.id)
        .eq('user_id', req.user.id)
        .maybeSingle();
      if (convErr) throw convErr;
      if (!conv) return res.status(404).json({ success: false, message: 'Conversation not found.' });

      const { data: messages, error: msgErr } = await db.supabase
        .from('assistant_messages')
        .select('id, role, content, is_emergency, is_fallback, feedback, created_at')
        .eq('conversation_id', conv.id)
        .order('created_at', { ascending: true });
      if (msgErr) throw msgErr;

      return res.json({ success: true, conversation: conv, messages: messages || [] });
    }

    const conv = await db.prepare('SELECT * FROM assistant_conversations WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user.id);
    if (!conv) return res.status(404).json({ success: false, message: 'Conversation not found.' });

    const messages = await db.prepare(`
      SELECT id, role, content, is_emergency, is_fallback, feedback, created_at
      FROM assistant_messages WHERE conversation_id = ? ORDER BY created_at ASC
    `).all(conv.id);

    res.json({ success: true, conversation: conv, messages });
  } catch (e) {
    console.error('Get conversation error:', e);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ─── DELETE /api/assistant/conversations/:id ──
router.delete('/conversations/:id', authenticateToken, async (req, res) => {
  try {
    if (db.isSupabase) {
      const { error } = await db.supabase
        .from('assistant_conversations')
        .delete()
        .eq('id', req.params.id)
        .eq('user_id', req.user.id);
      if (error) throw error;
      return res.json({ success: true, message: 'Conversation deleted.' });
    }

    await db.prepare('DELETE FROM assistant_conversations WHERE id = ? AND user_id = ?')
      .run(req.params.id, req.user.id);
    res.json({ success: true, message: 'Conversation deleted.' });
  } catch (e) {
    console.error('Delete conversation error:', e);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ─── POST /api/assistant/conversations ────────
router.post('/conversations', authenticateToken, async (req, res) => {
  try {
    const memberId = req.body.memberId || null;
    if (db.isSupabase) {
      const { data: conv, error } = await db.supabase
        .from('assistant_conversations')
        .insert({ user_id: req.user.id, member_id: memberId })
        .select('*')
        .single();
      if (error) throw error;
      return res.status(201).json({ success: true, conversation: conv });
    }

    const result = await db.prepare(
      'INSERT INTO assistant_conversations (user_id, member_id) VALUES (?, ?)'
    ).run(req.user.id, memberId);
    const conv = await db.prepare('SELECT * FROM assistant_conversations WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ success: true, conversation: conv });
  } catch (e) {
    console.error('Create conversation error:', e);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ─── POST /api/assistant/chat ─────────────────
router.post('/chat', authenticateToken, async (req, res) => {
  try {
    let { message, conversationId, memberId, language = 'en', apiKey } = req.body;

    message = sanitise(message, 2000);
    if (!message) return res.status(400).json({ success: false, message: 'Message cannot be empty.' });

    // Create or validate conversation
    if (db.isSupabase) {
      if (!conversationId) {
        const { data: newConv, error } = await db.supabase
          .from('assistant_conversations')
          .insert({ user_id: req.user.id, member_id: memberId || null })
          .select('id')
          .single();
        if (error) throw error;
        conversationId = newConv.id;
      } else {
        const { data: conv, error: checkErr } = await db.supabase
          .from('assistant_conversations')
          .select('id')
          .eq('id', conversationId)
          .eq('user_id', req.user.id)
          .maybeSingle();
        if (checkErr) throw checkErr;
        if (!conv) {
          const { data: newConv, error: insertErr } = await db.supabase
            .from('assistant_conversations')
            .insert({ user_id: req.user.id, member_id: memberId || null })
            .select('id')
            .single();
          if (insertErr) throw insertErr;
          conversationId = newConv.id;
        }
      }
    } else if (!conversationId) {
      const newConv = await db.prepare(
        'INSERT INTO assistant_conversations (user_id, member_id) VALUES (?, ?)'
      ).run(req.user.id, memberId || null);
      conversationId = newConv.lastInsertRowid;
    } else {
      const conv = await db.prepare('SELECT id FROM assistant_conversations WHERE id = ? AND user_id = ?')
        .get(conversationId, req.user.id);
      if (!conv) {
        const newConv = await db.prepare(
          'INSERT INTO assistant_conversations (user_id, member_id) VALUES (?, ?)'
        ).run(req.user.id, memberId || null);
        conversationId = newConv.lastInsertRowid;
      }
    }

    const acceptsSSE = req.headers.accept?.includes('text/event-stream');

    const result = await handleChat({
      message, conversationId, userId: req.user.id, memberId, language, apiKey
    });

    if (acceptsSSE) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.write(`data: ${JSON.stringify({ done: true, fullText: result.reply, ...result })}\n\n`);
      return res.end();
    }

    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('Chat route error:', err);
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
});

// ─── POST /api/assistant/messages/:id/feedback ─
router.post('/messages/:id/feedback', authenticateToken, async (req, res) => {
  try {
    const { feedback } = req.body; // 1 = thumbs up, -1 = thumbs down
    if (![1, -1].includes(feedback)) return res.status(400).json({ success: false, message: 'Feedback must be 1 or -1.' });
    if (db.isSupabase) {
      const { error } = await db.supabase
        .from('assistant_messages')
        .update({ feedback })
        .eq('id', req.params.id)
        .eq('user_id', req.user.id);
      if (error) throw error;
      return res.json({ success: true });
    }
    await db.prepare('UPDATE assistant_messages SET feedback = ? WHERE id = ? AND user_id = ?')
      .run(feedback, req.params.id, req.user.id);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ─── GET /api/assistant/daily-tip ─────────────
router.get('/daily-tip', authenticateToken, async (req, res) => {
  try {
    const tip = await getDailyTip(req.user.id);
    res.json({ success: true, tip });
  } catch (e) {
    console.error('Daily tip error:', e);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ─── POST /api/assistant/symptom-check ────────
router.post('/symptom-check', authenticateToken, async (req, res) => {
  try {
    const { symptoms, duration = '1-3 days', severity = 'moderate' } = req.body;
    if (!Array.isArray(symptoms) || !symptoms.length) {
      return res.status(400).json({ success: false, message: 'Please provide at least one symptom.' });
    }

    // Emergency check
    const combinedText = symptoms.join(' ');
    if (checkEmergency(combinedText)) {
      return res.json({
        success: true,
        isEmergency: true,
        analysis: {
          possibleCauses: ['Possible cardiac or respiratory emergency'],
          urgency: 'Emergency',
          urgencyReason: 'Symptoms may indicate a life-threatening condition.',
          whatToDo: ['Call 112 / 108 immediately', 'Go to the nearest Emergency Room', 'Do not drive yourself'],
          whenToSeeDoctor: 'Immediately — do not wait',
          redFlags: symptoms,
          disclaimer: 'This is not a diagnosis. Seek immediate emergency medical care.'
        }
      });
    }

    // Try Gemini structured output
    const aiAnalysis = await runSymptomChecker({ symptoms, duration, severity, userId: req.user.id });

    if (aiAnalysis) {
      return res.json({ success: true, isEmergency: false, analysis: aiAnalysis, source: 'gemini' });
    }

    // Rule-based fallback
    const fallbackAnalysis = getRuleBasedSymptomAnalysis(symptoms, severity);
    res.json({ success: true, isEmergency: false, analysis: fallbackAnalysis, source: 'fallback' });
  } catch (e) {
    console.error('Symptom check error:', e);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ─── POST /api/assistant/explain-report ───────
router.post('/explain-report', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Please upload a file (image or PDF).' });
    const { userNote } = req.body;
    const base64Data = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;

    const explanation = await explainReport({ base64Data, mimeType, userNote });
    if (!explanation) {
      return res.json({
        success: true,
        explanation: 'Could not analyse this document automatically. Please share it with your doctor for proper interpretation.',
        isFallback: true
      });
    }
    res.json({ success: true, explanation, isFallback: false });
  } catch (e) {
    console.error('Explain report error:', e);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ─── GET /api/assistant/medicine-info/:name ───
router.get('/medicine-info/:name', authenticateToken, async (req, res) => {
  try {
    const name = decodeURIComponent(req.params.name).slice(0, 100);
    const info = await getMedicineInfo(name);
    if (!info) {
      return res.json({
        success: true,
        info: `Please consult your doctor or pharmacist for detailed information about ${name}. Always follow your prescription.`,
        isFallback: true
      });
    }
    res.json({ success: true, info, isFallback: false });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ─── GET /api/assistant/explain-risk/:id ──────
router.get('/explain-risk/:id', authenticateToken, async (req, res) => {
  try {
    let risk;
    if (db.isSupabase) {
      const { data, error } = await db.supabase
        .from('risks')
        .select('*')
        .eq('id', req.params.id)
        .eq('user_id', req.user.id)
        .maybeSingle();
      if (error) throw error;
      risk = data;
    } else {
      risk = await db.prepare('SELECT * FROM risks WHERE id = ? AND user_id = ?')
        .get(req.params.id, req.user.id);
    }
    if (!risk) return res.status(404).json({ success: false, message: 'Risk not found.' });

    const explanation = await explainRiskScore({
      title: risk.title,
      riskLevel: risk.risk_level,
      score: risk.score_percentage,
      explanation: risk.explanation
    });
    res.json({ success: true, explanation });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ─── Fallback symptom analysis ─────────────────
function getRuleBasedSymptomAnalysis(symptoms, severity) {
  const lower = symptoms.map(s => s.toLowerCase()).join(' ');
  let urgency = 'Low', causes = [], whatToDo = [];

  if (lower.includes('fever') && lower.includes('cough')) {
    urgency = severity === 'severe' ? 'High' : 'Medium';
    causes = ['Viral upper respiratory infection', 'Influenza', 'COVID-19'];
    whatToDo = ['Rest and stay hydrated (2.5–3L fluids)', 'Monitor temperature every 6 hours', 'Consult a doctor if fever exceeds 102°F for >48h'];
  } else if (lower.includes('headache') || lower.includes('dizziness')) {
    urgency = 'Medium';
    causes = ['Dehydration', 'Tension headache', 'Blood pressure fluctuation'];
    whatToDo = ['Drink 500ml water immediately', 'Rest in a quiet dark room', 'Log your BP in Health Tracking'];
  } else {
    urgency = 'Low';
    causes = ['Mild physiological imbalance', 'Fatigue or lifestyle-related'];
    whatToDo = ['Ensure 8h sleep tonight', 'Stay hydrated', 'Monitor symptoms for 48h'];
  }

  return {
    possibleCauses: causes,
    urgency,
    urgencyReason: `Based on the reported symptoms and ${severity} severity.`,
    whatToDo,
    whenToSeeDoctor: urgency === 'High' ? 'Within 24 hours' : urgency === 'Medium' ? 'Within 2-3 days if not improving' : 'If symptoms persist beyond 3 days',
    redFlags: ['High fever (>103°F)', 'Difficulty breathing', 'Chest pain', 'Altered consciousness'],
    disclaimer: 'Wellora AI provides general wellness information — not medical advice. Consult a qualified doctor for proper diagnosis.'
  };
}

module.exports = router;

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { JWT_SECRET, authenticateToken } = require('../middleware/auth');

function parseJsonField(val, fallback) {
  if (val == null) return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch (_) {
    return fallback;
  }
}

function buildSafeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    age: user.age,
    gender: user.gender,
    blood_group: user.blood_group,
    height_cm: user.height_cm,
    weight_kg: user.weight_kg,
    conditions: parseJsonField(user.conditions, []),
    health_goals: parseJsonField(user.health_goals, []),
    allergies: parseJsonField(user.allergies, []),
    emergency_contact: parseJsonField(user.emergency_contact, {}),
    current_mode: user.current_mode,
    points: user.points,
    streak_days: user.streak_days,
    health_score: user.health_score,
    plan: user.plan,
    two_factor_enabled: Boolean(user.two_factor_enabled),
    consent_settings: parseJsonField(user.consent_settings, {})
  };
}

// Signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, role = 'user', age, gender, phone, bloodGroup, height, weight, conditions = [], healthGoals = [] } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const { data: existingUser, error: existingErr } = await db.supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .maybeSingle();
    if (existingErr) throw existingErr;
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const { data: user, error: insertErr } = await db.supabase
      .from('users')
      .insert({
        name,
        email,
        password: hashedPassword,
        role,
        age: age || 30,
        gender: gender || 'Other',
        phone: phone || '',
        blood_group: bloodGroup || 'O+',
        height_cm: height || 170,
        weight_kg: weight || 70,
        conditions: JSON.stringify(conditions),
        health_goals: JSON.stringify(healthGoals),
        current_mode: 'standard',
        points: 350,
        streak_days: 1,
        health_score: 80,
        plan: 'free'
      })
      .select('id, name, email, role, current_mode, points, streak_days, health_score, plan')
      .single();
    if (insertErr) throw insertErr;

    // Audit log
    const { error: auditErr } = await db.supabase
      .from('audit_logs')
      .insert({
        user_id: user.id,
        action: 'User Registered',
        ip_address: req.ip || '127.0.0.1',
        user_agent: req.headers['user-agent'] || 'Browser'
      });
    if (auditErr) console.warn('Signup audit log warning:', auditErr.message);

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, message: 'Server error during signup.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const { data: user, error: userErr } = await db.supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();
    if (userErr) throw userErr;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Audit log
    const { error: auditErr } = await db.supabase
      .from('audit_logs')
      .insert({
        user_id: user.id,
        action: 'User Logged In',
        ip_address: req.ip || '127.0.0.1',
        user_agent: req.headers['user-agent'] || 'Browser'
      });
    if (auditErr) console.warn('Login audit log warning:', auditErr.message);

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      message: 'Logged in successfully!',
      token,
      user: buildSafeUser(user)
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

// Get Current User (Me)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const { data: user, error } = await db.supabase
      .from('users')
      .select('*')
      .eq('id', req.user.id)
      .maybeSingle();
    if (error) throw error;
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({ success: true, user: buildSafeUser(user) });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Update Mode (standard, student, professional, elderly, chronic, fitness)
router.patch('/mode', authenticateToken, async (req, res) => {
  try {
    const { mode } = req.body;
    const validModes = ['standard', 'student', 'professional', 'elderly', 'chronic', 'fitness'];
    if (!validModes.includes(mode)) {
      return res.status(400).json({ success: false, message: 'Invalid customer mode.' });
    }

    const { error } = await db.supabase
      .from('users')
      .update({ current_mode: mode })
      .eq('id', req.user.id);
    if (error) throw error;

    res.json({ success: true, message: `Switched to ${mode} mode`, current_mode: mode });
  } catch (error) {
    console.error('Update mode error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

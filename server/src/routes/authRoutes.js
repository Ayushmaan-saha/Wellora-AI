const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { JWT_SECRET, authenticateToken } = require('../middleware/auth');

// Signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, role = 'user', age, gender, phone, bloodGroup, height, weight, conditions = [], healthGoals = [] } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = db.prepare(`
      INSERT INTO users (
        name, email, password, role, age, gender, phone, blood_group, height_cm, weight_kg,
        conditions, health_goals, current_mode, points, streak_days, health_score, plan
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'standard', 350, 1, 80, 'free')
    `).run(
      name,
      email,
      hashedPassword,
      role,
      age || 30,
      gender || 'Other',
      phone || '',
      bloodGroup || 'O+',
      height || 170,
      weight || 70,
      JSON.stringify(conditions),
      JSON.stringify(healthGoals)
    );

    const userId = result.lastInsertRowid;
    const user = db.prepare('SELECT id, name, email, role, current_mode, points, streak_days, health_score, plan FROM users WHERE id = ?').get(userId);

    // Audit log
    db.prepare('INSERT INTO audit_logs (user_id, action, ip_address, user_agent) VALUES (?, ?, ?, ?)').run(
      userId, 'User Registered', req.ip || '127.0.0.1', req.headers['user-agent'] || 'Browser'
    );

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

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Audit log
    db.prepare('INSERT INTO audit_logs (user_id, action, ip_address, user_agent) VALUES (?, ?, ?, ?)').run(
      user.id, 'User Logged In', req.ip || '127.0.0.1', req.headers['user-agent'] || 'Browser'
    );

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    const safeUser = {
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
      conditions: JSON.parse(user.conditions || '[]'),
      health_goals: JSON.parse(user.health_goals || '[]'),
      allergies: JSON.parse(user.allergies || '[]'),
      emergency_contact: JSON.parse(user.emergency_contact || '{}'),
      current_mode: user.current_mode,
      points: user.points,
      streak_days: user.streak_days,
      health_score: user.health_score,
      plan: user.plan,
      two_factor_enabled: Boolean(user.two_factor_enabled),
      consent_settings: JSON.parse(user.consent_settings || '{}')
    };

    res.json({
      success: true,
      message: 'Logged in successfully!',
      token,
      user: safeUser
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

// Get Current User (Me)
router.get('/me', authenticateToken, (req, res) => {
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const safeUser = {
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
      conditions: JSON.parse(user.conditions || '[]'),
      health_goals: JSON.parse(user.health_goals || '[]'),
      allergies: JSON.parse(user.allergies || '[]'),
      emergency_contact: JSON.parse(user.emergency_contact || '{}'),
      current_mode: user.current_mode,
      points: user.points,
      streak_days: user.streak_days,
      health_score: user.health_score,
      plan: user.plan,
      two_factor_enabled: Boolean(user.two_factor_enabled),
      consent_settings: JSON.parse(user.consent_settings || '{}')
    };

    res.json({ success: true, user: safeUser });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Update Mode (standard, student, professional, elderly, chronic, fitness)
router.patch('/mode', authenticateToken, (req, res) => {
  try {
    const { mode } = req.body;
    const validModes = ['standard', 'student', 'professional', 'elderly', 'chronic', 'fitness'];
    if (!validModes.includes(mode)) {
      return res.status(400).json({ success: false, message: 'Invalid customer mode.' });
    }

    db.prepare('UPDATE users SET current_mode = ? WHERE id = ?').run(mode, req.user.id);
    res.json({ success: true, message: `Switched to ${mode} mode`, current_mode: mode });
  } catch (error) {
    console.error('Update mode error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

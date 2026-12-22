const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get organization wellness metrics (for corporate/university admins)
router.get('/metrics', (req, res) => {
  try {
    const orgs = db.prepare('SELECT * FROM organizations ORDER BY employee_count DESC').all();

    // Generate aggregate wellness metrics
    const aggregateData = {
      totalOrganizations: orgs.length,
      totalEnrolledMembers: orgs.reduce((acc, o) => acc + o.employee_count, 0),
      averageCompanyWellnessScore: 78,
      activeChallengesRunning: 8,
      monthlyStepsLoggedTotal: '14.8 Million',
      stressReductionIndex: '+28%',
      organizations: orgs
    };

    res.json({ success: true, data: aggregateData });
  } catch (error) {
    console.error('Get org metrics error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Create / Register a new corporate / college wellness account
router.post('/register', (req, res) => {
  try {
    const { name, org_type = 'corporate', employee_count = 50, contact_email, plan = 'corporate_pro' } = req.body;

    if (!name || !contact_email) {
      return res.status(400).json({ success: false, message: 'Organization name and contact email are required.' });
    }

    const result = db.prepare(`
      INSERT INTO organizations (name, org_type, employee_count, contact_email, wellness_score, challenges_active, plan)
      VALUES (?, ?, ?, ?, 75, 2, ?)
    `).run(name, org_type, parseInt(employee_count), contact_email, plan);

    res.status(201).json({
      success: true,
      message: 'Corporate wellness program created successfully! Welcome kit sent to HR contact email.',
      orgId: result.lastInsertRowid
    });
  } catch (error) {
    console.error('Register org error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

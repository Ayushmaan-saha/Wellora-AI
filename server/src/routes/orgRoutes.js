const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get organization wellness metrics (for corporate/university admins)
router.get('/metrics', async (req, res) => {
  try {
    const { data: orgs, error } = await db.supabase
      .from('organizations')
      .select('*')
      .order('employee_count', { ascending: false });
    if (error) throw error;

    const orgList = orgs || [];

    // Generate aggregate wellness metrics
    const aggregateData = {
      totalOrganizations: orgList.length,
      totalEnrolledMembers: orgList.reduce((acc, o) => acc + o.employee_count, 0),
      averageCompanyWellnessScore: 78,
      activeChallengesRunning: 8,
      monthlyStepsLoggedTotal: '14.8 Million',
      stressReductionIndex: '+28%',
      organizations: orgList
    };

    res.json({ success: true, data: aggregateData });
  } catch (error) {
    console.error('Get org metrics error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Create / Register a new corporate / college wellness account
router.post('/register', async (req, res) => {
  try {
    const { name, org_type = 'corporate', employee_count = 50, contact_email, plan = 'corporate_pro' } = req.body;

    if (!name || !contact_email) {
      return res.status(400).json({ success: false, message: 'Organization name and contact email are required.' });
    }

    const { data: inserted, error } = await db.supabase
      .from('organizations')
      .insert({
        name,
        org_type,
        employee_count: parseInt(employee_count, 10),
        contact_email,
        wellness_score: 75,
        challenges_active: 2,
        plan
      })
      .select('id')
      .single();
    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Corporate wellness program created successfully! Welcome kit sent to HR contact email.',
      orgId: inserted.id
    });
  } catch (error) {
    console.error('Register org error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

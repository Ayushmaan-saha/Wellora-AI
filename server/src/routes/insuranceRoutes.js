const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all insurance plans with dynamic wellness discount calculation
router.get('/plans', authenticateToken, (req, res) => {
  try {
    const user = db.prepare('SELECT health_score, points, streak_days FROM users WHERE id = ?').get(req.user.id);
    const plans = db.prepare('SELECT * FROM insurance_plans ORDER BY annual_premium ASC').all();

    // Calculate personalized wellness discount based on user health score & streak
    const healthBonusDiscount = user ? Math.min(25, Math.floor((user.health_score || 80) / 10) * 2 + (user.streak_days > 5 ? 5 : 0)) : 10;

    const enrichedPlans = plans.map(p => {
      const baseDiscount = p.wellness_discount_percent;
      const combinedDiscount = Math.max(baseDiscount, healthBonusDiscount);
      const discountedPremium = Math.round(p.annual_premium * (1 - combinedDiscount / 100));

      return {
        ...p,
        key_benefits: JSON.parse(p.key_benefits || '[]'),
        personalizedDiscountPercent: combinedDiscount,
        originalPremium: p.annual_premium,
        discountedPremium,
        annualSavings: p.annual_premium - discountedPremium
      };
    });

    res.json({
      success: true,
      userHealthScore: user ? user.health_score : 85,
      plans: enrichedPlans
    });
  } catch (error) {
    console.error('Get insurance error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Request an Insurance Quote
router.post('/request-quote', authenticateToken, (req, res) => {
  try {
    const { plan_id, members_count = 1, preferred_tenure = '1 Year' } = req.body;
    const plan = db.prepare('SELECT * FROM insurance_plans WHERE id = ?').get(plan_id);

    db.prepare(`
      INSERT INTO notifications (user_id, title, message, type)
      VALUES (?, 'Insurance Quote Generated', ?, 'general')
    `).run(req.user.id, `Your customized quote for ${plan ? plan.plan_name : 'Health Plan'} has been sent to your registered email with pre-applied wellness rebates.`);

    res.json({
      success: true,
      message: 'Customized policy quote sent! An insurance advisor will contact you.'
    });
  } catch (error) {
    console.error('Request quote error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Get Government Health Schemes (Ayushman Bharat, NHM, PMSMA)
router.get('/government-schemes', (req, res) => {
  try {
    const schemes = db.prepare('SELECT * FROM government_schemes').all();
    const parsedSchemes = schemes.map(s => ({
      ...s,
      eligibility_criteria: JSON.parse(s.eligibility_criteria || '[]'),
      documents_required: JSON.parse(s.documents_required || '[]'),
      seeded_stats: JSON.parse(s.seeded_stats || '{}')
    }));

    res.json({ success: true, schemes: parsedSchemes });
  } catch (error) {
    console.error('Get schemes error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Check Government Scheme Eligibility (Interactive Form)
router.post('/check-scheme-eligibility', (req, res) => {
  try {
    const { annualIncome, hasRationCard, category, occupation, state } = req.body;

    let isEligiblePMJAY = false;
    let reasons = [];

    const incomeNum = parseFloat(annualIncome) || 0;
    if (incomeNum <= 250000 || hasRationCard === 'yes' || ['BPL', 'SC', 'ST'].includes(category)) {
      isEligiblePMJAY = true;
      reasons.push('Meets annual income & socio-economic classification criteria (< ₹2.5 Lakhs).');
    }
    if (hasRationCard === 'yes') {
      reasons.push('Possesses recognized State Food / Ration Card.');
    }
    if (['driver', 'artisan', 'construction', 'domestic_worker', 'farmer', 'daily_wage'].includes(occupation)) {
      isEligiblePMJAY = true;
      reasons.push(`Occupation category (${occupation}) falls under PM-JAY unorganized worker coverage.`);
    }

    res.json({
      success: true,
      result: {
        isEligiblePMJAY,
        schemeName: 'Ayushman Bharat PM-JAY (Pradhan Mantri Jan Arogya Yojana)',
        coverageAmount: '₹5,00,000 Free Cashless Hospitalization per year',
        reasons: reasons.length ? reasons : ['General universal access eligible at all Public District Hospitals and NHM Wellness Centers.'],
        nextSteps: isEligiblePMJAY ? 'Visit nearest CSC Center or Empaneled Hospital Ayushman Mitra desk with Aadhaar & Ration Card for instant Golden Card generation.' : 'You can enroll in low-cost State Universal Health Protection Schemes or NHM Primary Care Clinics.'
      }
    });
  } catch (error) {
    console.error('Check scheme error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

// Get all active risk alerts for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { data: risks, error } = await db.supabase
      .from('risks')
      .select('*')
      .eq('user_id', req.user.id)
      .order('detected_at', { ascending: false });
    if (error) throw error;

    const parsedRisks = (risks || []).map(r => ({
      ...r,
      recommendations: JSON.parse(r.recommendations || '[]')
    }));

    res.json({ success: true, risks: parsedRisks });
  } catch (error) {
    console.error('Get risks error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Interactive Symptom Checker Engine
router.post('/symptom-check', authenticateToken, (req, res) => {
  try {
    const { symptoms = [], duration = '1-3 days', severity = 'moderate', age, gender } = req.body;

    if (!symptoms.length) {
      return res.status(400).json({ success: false, message: 'Please select at least one symptom.' });
    }

    const symptomLower = symptoms.map(s => s.toLowerCase());

    let probableCauses = [];
    let riskLevel = 'low';
    let urgency = 'Routine Care';
    let advice = [];
    let redFlags = [];

    // Symptom assessment logic
    if (symptomLower.some(s => s.includes('chest pain') || s.includes('shortness of breath') || s.includes('heart palpitations'))) {
      riskLevel = 'high';
      urgency = 'Immediate Emergency Medical Attention';
      probableCauses.push('Cardiovascular strain or angina', 'Acute respiratory spasm', 'Severe anxiety / panic attack');
      redFlags.push('Radiating pain to left arm or jaw', 'Dizziness or cold sweats', 'Inability to speak in full sentences');
      advice.push(
        'Call emergency services (112/108) or proceed to the nearest emergency department immediately.',
        'Do not drive yourself; have an ambulance or family member assist you.',
        'Sit upright and loosen restrictive clothing around the neck.'
      );
    } else if (symptomLower.some(s => s.includes('fever') || s.includes('chills')) && symptomLower.some(s => s.includes('cough') || s.includes('sore throat'))) {
      riskLevel = severity === 'severe' ? 'medium' : 'low';
      urgency = 'Consult Physician within 24-48 Hours';
      probableCauses.push('Viral Upper Respiratory Tract Infection', 'Seasonal Influenza', 'Acute Bronchitis');
      advice.push(
        'Hydrate with warm fluids (2.5 - 3 Liters daily).',
        'Warm salt water gargles 3-4 times daily.',
        'Monitor body temperature every 6 hours using a digital thermometer.',
        'Consult a General Physician if fever stays above 102°F for more than 48 hours.'
      );
    } else if (symptomLower.some(s => s.includes('headache') || s.includes('dizziness')) && symptomLower.some(s => s.includes('fatigue') || s.includes('blurred vision'))) {
      riskLevel = 'medium';
      urgency = 'Schedule Doctor Appointment';
      probableCauses.push('Blood pressure fluctuation / Hypertension strain', 'Digital eye strain & tension headache', 'Dehydration / electrolyte imbalance');
      advice.push(
        'Log your blood pressure immediately in the Health Tracking tab.',
        'Drink 500ml water with electrolytes and rest in a dark room.',
        'Book a video consultation with a physician if symptoms do not subside within 2 hours.'
      );
    } else if (symptomLower.some(s => s.includes('joint pain') || s.includes('stiffness') || s.includes('back pain'))) {
      riskLevel = 'low';
      urgency = 'Lifestyle & Physiotherapy';
      probableCauses.push('Ergonomic postural strain', 'Mild musculoskeletal inflammation', 'Vitamin D / Calcium deficiency');
      advice.push(
        'Apply alternate warm and cold compress for 15 minutes.',
        'Avoid prolonged stationary sitting; take 5-minute movement breaks every hour.',
        'Consider a Vitamin D3 & Bone Profile screening test.'
      );
    } else {
      riskLevel = 'low';
      urgency = 'Monitor & Home Care';
      probableCauses.push('Mild transient physiological imbalance', 'Lifestyle fatigue or mild dietary sensitivity');
      advice.push(
        'Prioritize 8 hours of uninterrupted sleep tonight.',
        'Maintain balanced clean hydration and avoid heavy/greasy meals.',
        'If symptoms persist beyond 72 hours, consult a certified doctor on Wellora.'
      );
    }

    res.json({
      success: true,
      assessment: {
        symptoms,
        duration,
        severity,
        riskLevel,
        urgency,
        probableCauses,
        advice,
        redFlags,
        disclaimer: 'Wellora AI Symptom Checker provides preliminary educational insights and is not a medical diagnosis. In case of acute discomfort, always consult a licensed doctor.'
      }
    });
  } catch (error) {
    console.error('Symptom check error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;

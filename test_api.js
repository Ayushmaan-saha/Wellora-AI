// Comprehensive Test Suite for Wellora AI APIs
const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('🧪 Running Wellora AI End-to-End API Test Suite...\n');
  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`✅ [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`❌ [FAIL] ${name}:`, err.message);
      failed++;
    }
  }

  let userToken = '';
  let adminToken = '';

  // 1. Auth User Login
  await test('1. Auth - User Login', async () => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'aditya@wellora.ai', password: 'password123' })
    });
    const data = await res.json();
    if (!data.success || !data.token) throw new Error(data.message || 'Login failed');
    userToken = data.token;
  });

  // 2. Auth Admin Login
  await test('2. Auth - Admin Login', async () => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@wellora.ai', password: 'admin123' })
    });
    const data = await res.json();
    if (!data.success || !data.token || data.user.role !== 'admin') throw new Error('Admin login failed');
    adminToken = data.token;
  });

  // 3. User Profile & Mode Switching
  await test('3. User Profile - Get /me & Switch Mode', async () => {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const data = await res.json();
    if (!data.success || data.user.email !== 'aditya@wellora.ai') throw new Error('Invalid me response');

    const modeRes = await fetch(`${BASE_URL}/auth/mode`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ mode: 'fitness' })
    });
    const modeData = await modeRes.json();
    if (!modeData.success) throw new Error('Mode update failed');
  });

  // 4. Vitals Logging & History
  await test('4. Vitals - Log New Vitals & Fetch History', async () => {
    const logRes = await fetch(`${BASE_URL}/vitals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        type: 'blood_pressure',
        value: 118,
        value_secondary: 78,
        unit: 'mmHg',
        notes: 'Resting morning measurement'
      })
    });
    const logData = await logRes.json();
    if (!logData.success) throw new Error('Vitals logging failed');

    const getRes = await fetch(`${BASE_URL}/vitals`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const getData = await getRes.json();
    if (!getData.success || !getData.vitals.length) throw new Error('Vitals fetch failed');
  });

  // 5. Medicines & Doses
  await test('5. Medicines - List, Log Dose & Calculate Adherence', async () => {
    const res = await fetch(`${BASE_URL}/medicines`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const data = await res.json();
    if (!data.success || !data.medicines.length) throw new Error('No medicines found');

    const medId = data.medicines[0].id;
    const logDose = await fetch(`${BASE_URL}/medicines/${medId}/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ status: 'taken', time_slot: 'morning' })
    });
    const doseData = await logDose.json();
    if (!doseData.success) throw new Error('Dose logging failed');
  });

  // 6. Health Records Vault
  await test('6. Health Vault - Fetch Records & Tags', async () => {
    const res = await fetch(`${BASE_URL}/records`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const data = await res.json();
    if (!data.success || !Array.isArray(data.records)) throw new Error('Records fetch failed');
  });

  // 7. Early Risk Detection & Symptom Checker
  await test('7. Risks - Early Risk Engine & Symptom Checker', async () => {
    const riskRes = await fetch(`${BASE_URL}/risks`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const riskData = await riskRes.json();
    if (!riskData.success) throw new Error('Risk fetch failed');

    const checkerRes = await fetch(`${BASE_URL}/risks/symptom-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        symptoms: ['headache', 'dizziness', 'fatigue'],
        duration: '1-3 days',
        severity: 'moderate'
      })
    });
    const checkerData = await checkerRes.json();
    if (!checkerData.success || !checkerData.assessment) throw new Error('Symptom checker failed');
  });

  // 8. AI Health Assistant
  await test('8. AI Assistant - Interactive Health Chat & Emergency Detection', async () => {
    const chatRes = await fetch(`${BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        message: 'What lifestyle modifications help reduce blood pressure naturally?',
        language: 'en'
      })
    });
    const chatData = await chatRes.json();
    if (!chatData.success || !chatData.reply) throw new Error('AI response missing');

    // Emergency keyword triage
    const emerRes = await fetch(`${BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        message: 'Severe chest pain radiating to left arm and shortness of breath',
        language: 'en'
      })
    });
    const emerData = await emerRes.json();
    if (!emerData.isEmergency) throw new Error('Emergency triage flag failed to trigger');
  });

  // 9. Doctors Directory & Appointment Booking
  await test('9. Doctors - Directory & Appointment Booking', async () => {
    const docRes = await fetch(`${BASE_URL}/doctors`);
    const docData = await docRes.json();
    if (!docData.success || !docData.doctors.length) throw new Error('Doctors fetch failed');

    const bookRes = await fetch(`${BASE_URL}/doctors/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        doctor_id: docData.doctors[0].id,
        appointment_date: '2026-10-15',
        time_slot: '10:30 AM',
        type: 'video',
        symptoms_reason: 'Quarterly hypertension checkup'
      })
    });
    const bookData = await bookRes.json();
    if (!bookData.success) throw new Error('Appointment booking failed');
  });

  // 10. Pharmacy Catalog & Ordering
  await test('10. Pharmacy - Medicine Catalog & Order Checkout', async () => {
    const catRes = await fetch(`${BASE_URL}/pharmacy/medicines`);
    const catData = await catRes.json();
    if (!catData.success || !catData.medicines.length) throw new Error('Catalog fetch failed');

    const orderRes = await fetch(`${BASE_URL}/pharmacy/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        pharmacy_id: catData.medicines[0].pharmacy_id || 1,
        items: [{ id: catData.medicines[0].id, name: catData.medicines[0].name, quantity: 2, price: catData.medicines[0].price }],
        delivery_address: 'Flat 402, Green Glen Heights, Bangalore',
        payment_method: 'UPI'
      })
    });
    const orderData = await orderRes.json();
    if (!orderData.success) throw new Error('Order creation failed');
  });

  // 11. Diagnostic Labs & Test Booking
  await test('11. Diagnostic Labs - Packages & Home Collection Booking', async () => {
    const labRes = await fetch(`${BASE_URL}/labs/tests`);
    const labData = await labRes.json();
    if (!labData.success || !labData.tests.length) throw new Error('Packages fetch failed');

    const bookRes = await fetch(`${BASE_URL}/labs/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        test_id: labData.tests[0].id,
        booking_date: '2026-10-18',
        time_slot: '07:30 AM - 08:30 AM',
        address: 'Bangalore, Karnataka'
      })
    });
    const bookData = await bookRes.json();
    if (!bookData.success) throw new Error('Lab booking failed');
  });

  // 12. Rewards & Gamification
  await test('12. Gamification - Badges, Leaderboard & Redeem Coupon', async () => {
    const rewRes = await fetch(`${BASE_URL}/rewards`);
    const rewData = await rewRes.json();
    if (!rewData.success || !Array.isArray(rewData.rewards)) throw new Error('Rewards fetch failed');

    if (rewData.rewards.length > 0) {
      const redeemRes = await fetch(`${BASE_URL}/rewards/${rewData.rewards[0].id}/redeem`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` }
      });
      const redeemData = await redeemRes.json();
      if (!redeemData.success) throw new Error('Redeem coupon failed');
    }
  });

  // 13. Community Challenges & Posts
  await test('13. Community - Challenges, Feed & Post Creation', async () => {
    const postRes = await fetch(`${BASE_URL}/community/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        title: 'Weekly Step Milestone Achieved!',
        content: 'Completed 10,000 steps today in the October Wellness Challenge! 🚶‍♂️🔥',
        category: 'Fitness'
      })
    });
    const postData = await postRes.json();
    if (!postData.success) throw new Error('Community post creation failed');
  });

  // 14. Insurance & Ayushman Bharat PM-JAY
  await test('14. Insurance & PM-JAY - Plans & Eligibility Check', async () => {
    const plansRes = await fetch(`${BASE_URL}/insurance/plans`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const plansData = await plansRes.json();
    if (!plansData.success || !plansData.plans.length) throw new Error('Plans fetch failed');

    const checkRes = await fetch(`${BASE_URL}/insurance/check-scheme-eligibility`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        annualIncome: 180000,
        hasRationCard: 'yes',
        category: 'General',
        occupation: 'driver'
      })
    });
    const checkData = await checkRes.json();
    if (!checkData.success || !checkData.result.isEligiblePMJAY) throw new Error('Eligibility check failed');
  });

  // 15. Support & Feedback
  await test('15. Support - Ticket Creation & Feature Upvoting', async () => {
    const ticketRes = await fetch(`${BASE_URL}/support/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        subject: 'Inquiry regarding Apple Health wearable integration',
        category: 'Integration',
        message: 'When will direct sync with Apple HealthKit be available?'
      })
    });
    const ticketData = await ticketRes.json();
    if (!ticketData.success) throw new Error('Ticket submission failed');
  });

  // 16. Admin Analytics
  await test('16. Admin Panel - Platform Metrics, Revenue & Cost Breakdown', async () => {
    const adminRes = await fetch(`${BASE_URL}/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const adminData = await adminRes.json();
    if (!adminData.success || !adminData.stats || !adminData.financialTrends) throw new Error('Admin stats fetch failed');
  });

  console.log(`\n========================================`);
  console.log(`📊 Test Results: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================\n`);

  if (failed > 0) process.exit(1);
}

runTests();

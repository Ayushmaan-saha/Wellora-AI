function isoOffset(days = 0, hours = 0) {
  const ms = (days * 24 + hours) * 60 * 60 * 1000;
  return new Date(Date.now() + ms).toISOString();
}

async function hasRows(supabase, table) {
  const { data, error } = await supabase.from(table).select('id').limit(1);
  if (error) throw new Error(`Checking table "${table}" failed: ${error.message}`);
  return Boolean(data && data.length > 0);
}

async function insertMany(supabase, table, rows) {
  const { data, error } = await supabase.from(table).insert(rows).select('id');
  if (error) throw new Error(`Seeding table "${table}" failed: ${error.message}`);
  return data || [];
}

async function seedSupabase(supabase) {
  console.log('🌱 Starting Wellora AI Supabase Seeding (idempotent)...');

  const counts = {};

  // 1. Optional existing user lookup (never creates hardcoded demo accounts or passwords)
  let primaryUserId = null;
  if (process.env.SEED_USER_EMAIL) {
    const { data: targetUser, error: userErr } = await supabase
      .from('users').select('id').eq('email', process.env.SEED_USER_EMAIL).maybeSingle();
    if (userErr) throw new Error(`Checking SEED_USER_EMAIL failed: ${userErr.message}`);
    primaryUserId = targetUser?.id || null;
  } else {
    const { data: firstUser, error: userErr } = await supabase
      .from('users').select('id').order('id', { ascending: true }).limit(1).maybeSingle();
    if (userErr) throw new Error(`Checking existing users failed: ${userErr.message}`);
    primaryUserId = firstUser?.id || null;
  }

  if (!primaryUserId) {
    console.log('ℹ️ No existing user found in "users". Skipping user-scoped demo data; seeding public catalog tables only.');
  }

  // 2. Family Members
  let parentId = null;
  if (primaryUserId && !(await hasRows(supabase, 'family_members'))) {
    const inserted = await insertMany(supabase, 'family_members', [
      {
        user_id: primaryUserId, name: 'Priya Sharma', relation: 'spouse', age: 32, gender: 'Female', blood_group: 'O+',
        conditions: JSON.stringify(['Migraine']), allergies: JSON.stringify(['Dust']),
        emergency_contact: '+91 98765 43210', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150'
      },
      {
        user_id: primaryUserId, name: 'Aarav Sharma', relation: 'child', age: 8, gender: 'Male', blood_group: 'B+',
        conditions: JSON.stringify(['Seasonal Asthma']), allergies: '[]',
        emergency_contact: '+91 98765 43210', avatar: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150'
      },
      {
        user_id: primaryUserId, name: 'Ramesh Sharma', relation: 'elderly', age: 68, gender: 'Male', blood_group: 'B+',
        conditions: JSON.stringify(['Type 2 Diabetes', 'Hypertension', 'Arthritis']), allergies: JSON.stringify(['Sulfa drugs']),
        emergency_contact: '+91 98765 43210', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150'
      }
    ]);
    parentId = inserted[2].id;
    counts.family_members = inserted.length;
  } else if (primaryUserId) {
    const { data: parent } = await supabase
      .from('family_members').select('id').eq('name', 'Ramesh Sharma').limit(1).maybeSingle();
    parentId = parent?.id || null;
  }

  // 3. Vitals
  if (primaryUserId && !(await hasRows(supabase, 'vitals'))) {
    const dayOffsets = [-6, -5, -4, -3, -2, -1, 0];
    const bpSysVals = [128, 126, 124, 122, 125, 121, 120];
    const bpDiaVals = [84, 82, 80, 80, 81, 79, 78];
    const sugarVals = [108, 105, 102, 99, 104, 98, 95];
    const stepsVals = [7400, 8600, 9200, 10400, 8900, 11200, 9850];
    const waterVals = [2200, 2500, 2800, 3000, 2600, 3100, 2750];
    const sleepVals = [6.5, 7.0, 7.5, 8.0, 7.2, 7.8, 7.6];
    const hrVals = [74, 72, 71, 68, 70, 69, 70];
    const weightVals = [75.5, 75.3, 75.1, 74.9, 74.8, 74.6, 74.5];

    const vitalsRows = [];
    dayOffsets.forEach((d, idx) => {
      const ts = isoOffset(d);
      vitalsRows.push(
        { user_id: primaryUserId, family_member_id: null, type: 'bp', value: bpSysVals[idx], value_secondary: bpDiaVals[idx], unit: 'mmHg', notes: 'Morning check', logged_at: ts },
        { user_id: primaryUserId, family_member_id: null, type: 'blood_sugar', value: sugarVals[idx], value_secondary: null, unit: 'mg/dL', notes: 'Fasting', logged_at: ts },
        { user_id: primaryUserId, family_member_id: null, type: 'steps', value: stepsVals[idx], value_secondary: null, unit: 'steps', notes: 'Wearable sync', logged_at: ts },
        { user_id: primaryUserId, family_member_id: null, type: 'water', value: waterVals[idx], value_secondary: null, unit: 'ml', notes: 'Daily intake', logged_at: ts },
        { user_id: primaryUserId, family_member_id: null, type: 'sleep', value: sleepVals[idx], value_secondary: null, unit: 'hrs', notes: 'Smart band sleep tracking', logged_at: ts },
        { user_id: primaryUserId, family_member_id: null, type: 'heart_rate', value: hrVals[idx], value_secondary: null, unit: 'bpm', notes: 'Resting rate', logged_at: ts },
        { user_id: primaryUserId, family_member_id: null, type: 'weight', value: weightVals[idx], value_secondary: null, unit: 'kg', notes: 'Morning weigh-in', logged_at: ts },
        { user_id: primaryUserId, family_member_id: null, type: 'bmi', value: 24.3, value_secondary: null, unit: 'kg/m²', notes: 'Auto calculated', logged_at: ts },
        { user_id: primaryUserId, family_member_id: null, type: 'mood', value: idx % 2 === 0 ? 5 : 4, value_secondary: null, unit: 'score', notes: 'Feeling energetic', logged_at: ts },
        { user_id: primaryUserId, family_member_id: null, type: 'calories', value: 2150 - idx * 20, value_secondary: null, unit: 'kcal', notes: 'Nutritional tracker', logged_at: ts }
      );
      if (parentId) {
        vitalsRows.push(
          { user_id: primaryUserId, family_member_id: parentId, type: 'bp', value: 138 - idx, value_secondary: 88 - idx, unit: 'mmHg', notes: 'Parent morning log', logged_at: ts },
          { user_id: primaryUserId, family_member_id: parentId, type: 'blood_sugar', value: 142 - idx * 2, value_secondary: null, unit: 'mg/dL', notes: 'Post breakfast', logged_at: ts },
          { user_id: primaryUserId, family_member_id: parentId, type: 'heart_rate', value: 76, value_secondary: null, unit: 'bpm', notes: 'Resting', logged_at: ts }
        );
      }
    });
    const inserted = await insertMany(supabase, 'vitals', vitalsRows);
    counts.vitals = inserted.length;
  }

  // 4. Medicines & 5. Medicine Logs
  if (primaryUserId && !(await hasRows(supabase, 'medicines'))) {
    const meds = await insertMany(supabase, 'medicines', [
      { user_id: primaryUserId, family_member_id: null, name: 'Telmisartan', dosage: '40mg', frequency: 'Once daily', timings: JSON.stringify(['08:30 AM']), food_relation: 'after_food', duration_days: 60, stock_remaining: 18, low_stock_threshold: 5, prescription_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400' },
      { user_id: primaryUserId, family_member_id: null, name: 'Omega-3 Fish Oil', dosage: '1000mg', frequency: 'Once daily', timings: JSON.stringify(['01:30 PM']), food_relation: 'with_food', duration_days: 90, stock_remaining: 4, low_stock_threshold: 7, prescription_url: '' },
      { user_id: primaryUserId, family_member_id: null, name: 'Vitamin D3 Cholecalciferol', dosage: '60,000 IU', frequency: 'Once weekly (Sundays)', timings: JSON.stringify(['10:00 AM']), food_relation: 'after_food', duration_days: 12, stock_remaining: 6, low_stock_threshold: 2, prescription_url: '' },
      { user_id: primaryUserId, family_member_id: parentId, name: 'Metformin Glycomet-SR', dosage: '500mg', frequency: 'Twice daily', timings: JSON.stringify(['08:30 AM', '08:30 PM']), food_relation: 'after_food', duration_days: 30, stock_remaining: 12, low_stock_threshold: 6, prescription_url: '' }
    ]);
    counts.medicines = meds.length;

    if (!(await hasRows(supabase, 'medicine_logs'))) {
      const logs = await insertMany(supabase, 'medicine_logs', [
        { medicine_id: meds[0].id, user_id: primaryUserId, family_member_id: null, scheduled_time: '08:30 AM', status: 'taken', logged_at: isoOffset(0) },
        { medicine_id: meds[1].id, user_id: primaryUserId, family_member_id: null, scheduled_time: '01:30 PM', status: 'taken', logged_at: isoOffset(0) },
        { medicine_id: meds[0].id, user_id: primaryUserId, family_member_id: null, scheduled_time: '08:30 AM', status: 'taken', logged_at: isoOffset(-1) },
        { medicine_id: meds[1].id, user_id: primaryUserId, family_member_id: null, scheduled_time: '01:30 PM', status: 'taken', logged_at: isoOffset(-1) },
        { medicine_id: meds[3].id, user_id: primaryUserId, family_member_id: parentId, scheduled_time: '08:30 AM', status: 'taken', logged_at: isoOffset(0) }
      ]);
      counts.medicine_logs = logs.length;
    }
  }

  // 6. Records
  let parentRecordId = null;
  if (primaryUserId && !(await hasRows(supabase, 'records'))) {
    const recs = await insertMany(supabase, 'records', [
      { user_id: primaryUserId, family_member_id: null, title: 'Comprehensive Lipid Profile Report', category: 'lab_report', file_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', doctor_name: 'Dr. Ananya Mehta', hospital_name: 'Max Super Specialty Hospital', date: '2026-09-28', tags: JSON.stringify(['Cholesterol', 'HDL', 'Triglycerides', 'Lipids']), notes: 'Cholesterol at 182 mg/dL, HDL improved by 8% following 30-day brisk walking routine.', is_lab_synced: 1 },
      { user_id: primaryUserId, family_member_id: null, title: 'Cardiology Consultation Prescription', category: 'prescription', file_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500', doctor_name: 'Dr. Ananya Mehta', hospital_name: 'Heart Wellness Clinic', date: '2026-09-20', tags: JSON.stringify(['Hypertension', 'Telmisartan', 'Lifestyle']), notes: 'Continue Telmisartan 40mg once daily. Reduce sodium intake to <2g/day.', is_lab_synced: 0 },
      { user_id: primaryUserId, family_member_id: null, title: 'Chest X-Ray Digital Scan', category: 'scan', file_url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=500', doctor_name: 'Dr. Rajesh Verma', hospital_name: 'Apex Diagnostics Centre', date: '2026-07-15', tags: JSON.stringify(['Radiology', 'Lungs', 'Clear']), notes: 'Clear lung fields, normal cardiothoracic ratio.', is_lab_synced: 0 },
      { user_id: primaryUserId, family_member_id: null, title: 'Annual Health Checkup Summary', category: 'lab_report', file_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', doctor_name: 'Dr. Sameer Joshi', hospital_name: 'Apollo Hospital', date: '2026-06-10', tags: JSON.stringify(['Full Body', 'CBC', 'Liver Function', 'Kidney']), notes: 'All organ profile biomarkers within normal physiological thresholds.', is_lab_synced: 1 },
      { user_id: primaryUserId, family_member_id: parentId, title: 'HbA1c & Fasting Glucose Report', category: 'lab_report', file_url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', doctor_name: 'Dr. K. S. Reddy', hospital_name: 'City Endocrinology Center', date: '2026-09-15', tags: JSON.stringify(['Diabetes', 'HbA1c', 'Glucose']), notes: 'HbA1c at 6.8% (Target < 7.0%). Excellent diabetic control maintained.', is_lab_synced: 1 }
    ]);
    parentRecordId = recs[4].id;
    counts.records = recs.length;
  }

  // 7. Doctors, 8. Articles, 9. Appointments
  let docIds = [];
  if (!(await hasRows(supabase, 'doctors'))) {
    const docs = await insertMany(supabase, 'doctors', [
      { name: 'Dr. Ananya Mehta', specialty: 'Cardiologist', qualification: 'MBBS, MD (Cardiology), FACC', experience_years: 14, hospital_name: 'Max Super Specialty Hospital', location: 'Connaught Place, New Delhi', rating: 4.9, review_count: 218, consultation_fee: 800, available_days: JSON.stringify(['Mon', 'Wed', 'Fri', 'Sat']), available_slots: JSON.stringify(['10:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '06:00 PM']), image_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400', bio: 'Senior consultant cardiologist specializing in preventive cardiology, hypertension management, and heart lifestyle medicine.' },
      { name: 'Dr. Vikram Sethi', specialty: 'General Physician & Diabetologist', qualification: 'MBBS, DNB (Internal Medicine)', experience_years: 12, hospital_name: 'Apollo Healthcare Centre', location: 'Indiranagar, Bengaluru', rating: 4.8, review_count: 175, consultation_fee: 600, available_days: JSON.stringify(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']), available_slots: JSON.stringify(['09:00 AM', '10:30 AM', '01:00 PM', '05:00 PM', '07:30 PM']), image_url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400', bio: 'Expert in chronic disease reversal, comprehensive adult health management, and metabolic syndrome treatment.' },
      { name: 'Dr. Shalini Rao', specialty: 'Dermatologist & Trichologist', qualification: 'MBBS, MD (Dermatology)', experience_years: 9, hospital_name: 'DermaCare Specialty Clinic', location: 'Bandra West, Mumbai', rating: 4.9, review_count: 310, consultation_fee: 750, available_days: JSON.stringify(['Tue', 'Thu', 'Sat']), available_slots: JSON.stringify(['11:00 AM', '01:30 PM', '03:30 PM', '05:30 PM']), image_url: 'https://images.unsplash.com/photo-1594824813589-324f6055106b?w=400', bio: 'Specialist in clinical dermatology, allergy diagnostics, aesthetic skin wellness, and autoimmune skin conditions.' },
      { name: 'Dr. Rohan Kulkarni', specialty: 'Orthopedic Surgeon & Sports Physio', qualification: 'MS (Ortho), Fellowship in Joint Arthroscopy', experience_years: 16, hospital_name: 'Fortis Orthopedic Institute', location: 'Sector 62, Noida', rating: 4.7, review_count: 142, consultation_fee: 900, available_days: JSON.stringify(['Mon', 'Wed', 'Thu', 'Sat']), available_slots: JSON.stringify(['09:30 AM', '11:00 AM', '02:30 PM', '06:00 PM']), image_url: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400', bio: 'Renowned orthopedic surgeon treating joint pain, sports injuries, posture correction, and geriatric mobility care.' },
      { name: 'Dr. Neha Kapoor', specialty: 'Psychiatrist & Mental Wellness Coach', qualification: 'MD (Psychiatry), DPM', experience_years: 11, hospital_name: 'MindBridge Wellness Centre', location: 'Koramangala, Bengaluru', rating: 4.9, review_count: 290, consultation_fee: 850, available_days: JSON.stringify(['Mon', 'Tue', 'Wed', 'Fri', 'Sat']), available_slots: JSON.stringify(['10:00 AM', '12:00 PM', '03:00 PM', '05:00 PM', '07:00 PM']), image_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400', bio: 'Compassionate mental health specialist focusing on stress management, burnout recovery, anxiety treatment, and mindfulness therapy.' }
    ]);
    docIds = docs.map(d => d.id);
    counts.doctors = docs.length;
  } else {
    const { data: docs } = await supabase.from('doctors').select('id').order('id', { ascending: true });
    docIds = (docs || []).map(d => d.id);
  }

  if (docIds.length >= 5 && !(await hasRows(supabase, 'doctor_articles'))) {
    const inserted = await insertMany(supabase, 'doctor_articles', [
      { doctor_id: docIds[0], title: 'The 5 Subtle Signs of Early Heart Strain You Should Never Ignore', category: 'Cardiology', snippet: 'Learn how mild fluctuations in resting heart rate and unexplained fatigue can signal early cardiovascular stress before serious symptoms appear.', content: 'Cardiovascular wellness begins with subtle biomarker signals. Regular monitoring of resting heart rate variability, systolic blood pressure spikes during mild stress, and recovery heart rates after standard stairs climbing can predict cardiac strain years ahead. Incorporating 30 minutes of zone-2 aerobic movement alongside potassium-rich leafy greens and adequate sleep produces profound cardioprotective results.', read_time: '4 min read' },
      { doctor_id: docIds[1], title: 'Reversing Insulin Resistance: Science-Backed Lifestyle Protocols', category: 'Diabetes', snippet: 'A practical guide to meal sequencing, post-meal walking, and sleep hygiene to dramatically improve your insulin sensitivity.', content: 'Insulin sensitivity can be systematically restored. By eating fiber and proteins before carbohydrates in your meals, taking a brisk 10-minute walk within 30 minutes after dining, and ensuring consistent 7-8 hours of uninterrupted deep sleep, cells become markedly more responsive to insulin without requiring aggressive medication escalation.', read_time: '5 min read' },
      { doctor_id: docIds[4], title: 'Overcoming Work Burnout in High-Stress Environments', category: 'Mental Health', snippet: 'Practical micro-habits and cognitive grounding techniques for modern working professionals to protect cognitive longevity.', content: 'Burnout is not a personal failure; it is a physiological response to chronic nervous system overdrive. Implementing the 50-10 work rhythm, practicing 4-7-8 parasympathetic box breathing twice daily, and establishing a strict digital twilight boundary 1 hour before bed allows your prefrontal cortex to recuperate deeply.', read_time: '3 min read' }
    ]);
    counts.doctor_articles = inserted.length;
  }

  if (primaryUserId && docIds.length >= 3 && !(await hasRows(supabase, 'appointments'))) {
    const inserted = await insertMany(supabase, 'appointments', [
      { user_id: primaryUserId, family_member_id: null, doctor_id: docIds[0], appointment_date: '2026-10-12', time_slot: '10:00 AM', type: 'video', status: 'upcoming', symptoms_reason: 'Follow-up on 30-day Blood Pressure stabilization and lipid trends.', meeting_link: 'https://wellora.ai/telehealth/room-98214', prescription_notes: 'Pending follow-up discussion' },
      { user_id: primaryUserId, family_member_id: null, doctor_id: docIds[2], appointment_date: '2026-10-18', time_slot: '03:30 PM', type: 'in_person', status: 'upcoming', symptoms_reason: 'Seasonal skin allergy patch checkup.', meeting_link: '', prescription_notes: 'Bring previous allergy prescription' },
      { user_id: primaryUserId, family_member_id: null, doctor_id: docIds[1], appointment_date: '2026-09-18', time_slot: '05:00 PM', type: 'video', status: 'completed', symptoms_reason: 'Routine metabolic profile review.', meeting_link: 'https://wellora.ai/telehealth/room-77210', prescription_notes: 'Advised continuing 10k steps and Telmisartan 40mg.' }
    ]);
    counts.appointments = inserted.length;
  }

  // 10. Pharmacies, Medicine Catalog & 11. Orders
  let pIds = [];
  if (!(await hasRows(supabase, 'pharmacies'))) {
    const inserted = await insertMany(supabase, 'pharmacies', [
      { name: 'Apollo Pharmacy Express', address: 'Sector 18, Central Hub', rating: 4.9, delivery_time_est: '30 mins', discount_percentage: 20, logo_url: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=120' },
      { name: 'MedPlus Health Mart', address: 'MG Road Arcade', rating: 4.7, delivery_time_est: '45 mins', discount_percentage: 15, logo_url: 'https://images.unsplash.com/photo-1576602976047-174e57a47881?w=120' },
      { name: 'Tata 1mg Superstore', address: 'Express Logistics Center', rating: 4.8, delivery_time_est: '60 mins', discount_percentage: 25, logo_url: 'https://images.unsplash.com/photo-1586015555751-63c209930f30?w=120' },
      { name: 'Netmeds Wellness Hub', address: 'Ring Road Junction', rating: 4.6, delivery_time_est: '40 mins', discount_percentage: 18, logo_url: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=120' }
    ]);
    pIds = inserted.map(p => p.id);
    counts.pharmacies = inserted.length;
  } else {
    const { data: ph } = await supabase.from('pharmacies').select('id').order('id', { ascending: true });
    pIds = (ph || []).map(p => p.id);
  }

  if (pIds.length >= 4 && !(await hasRows(supabase, 'medicine_catalog'))) {
    const inserted = await insertMany(supabase, 'medicine_catalog', [
      { pharmacy_id: pIds[0], name: 'Telmisartan 40mg (Telma 40)', generic_name: 'Telmisartan', dosage: '40mg (30 Tablets)', price: 240, discounted_price: 192, category: 'Cardiovascular', prescription_required: 1, stock: 150, image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300', description: 'Angiotensin II receptor blocker for hypertension and cardiovascular protection.' },
      { pharmacy_id: pIds[0], name: 'Omega-3 Triple Strength Fish Oil', generic_name: 'EPA + DHA Fish Oil', dosage: '1000mg (60 Softgels)', price: 950, discounted_price: 760, category: 'Supplements', prescription_required: 0, stock: 80, image_url: 'https://images.unsplash.com/photo-1577401239170-897942555fb3?w=300', description: 'Rich in EPA & DHA for heart, joint, and brain health.' },
      { pharmacy_id: pIds[0], name: 'Vitamin D3 60K Chewable', generic_name: 'Cholecalciferol', dosage: '60,000 IU (8 Tabs)', price: 320, discounted_price: 256, category: 'Vitamins', prescription_required: 0, stock: 200, image_url: 'https://images.unsplash.com/photo-1550572017-ed24050fcf42?w=300', description: 'High-dose weekly vitamin D for bone mineral density and immunity.' },
      { pharmacy_id: pIds[1], name: 'Metformin Glycomet-SR 500', generic_name: 'Metformin Hydrochloride', dosage: '500mg (20 Tablets)', price: 110, discounted_price: 93, category: 'Diabetes', prescription_required: 1, stock: 300, image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300', description: 'Sustained release biguanide for type 2 blood glucose regulation.' },
      { pharmacy_id: pIds[2], name: 'Wellora Organic Ashwagandha KSM-66', generic_name: 'Withania Somnifera', dosage: '500mg (60 Veg Caps)', price: 599, discounted_price: 449, category: 'Ayurveda & Stress', prescription_required: 0, stock: 120, image_url: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=300', description: 'Standardized organic root extract to lower cortisol and improve sleep depth.' },
      { pharmacy_id: pIds[2], name: 'Accu-Chek Active 50 Glucose Test Strips', generic_name: 'Blood Glucose Strips', dosage: '50 Strips pack', price: 899, discounted_price: 749, category: 'Diagnostic Devices', prescription_required: 0, stock: 95, image_url: 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=300', description: 'High-precision blood glucose test strips for home monitoring.' },
      { pharmacy_id: pIds[3], name: 'Electral ORS Hydration Electrolytes', generic_name: 'WHO Formula Oral Rehydration', dosage: 'Pack of 5 Sachets', price: 115, discounted_price: 95, category: 'Hydration', prescription_required: 0, stock: 250, image_url: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=300', description: 'WHO standard electrolyte formula for instant rehydration and electrolyte balance.' },
      { pharmacy_id: pIds[3], name: 'Paracetamol Calpol 650', generic_name: 'Paracetamol', dosage: '650mg (15 Tablets)', price: 45, discounted_price: 38, category: 'Pain & Fever', prescription_required: 0, stock: 400, image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300', description: 'Fast acting relief for fever, headache, and body aches.' }
    ]);
    counts.medicine_catalog = inserted.length;
  }

  if (primaryUserId && pIds.length >= 3 && !(await hasRows(supabase, 'orders'))) {
    const inserted = await insertMany(supabase, 'orders', [
      { user_id: primaryUserId, pharmacy_id: pIds[0], items: JSON.stringify([{ name: 'Telmisartan 40mg (Telma 40)', qty: 2, price: 192 }, { name: 'Omega-3 Triple Strength Fish Oil', qty: 1, price: 760 }]), total_amount: 1430, discount_amount: 286, delivery_fee: 0, final_amount: 1144, status: 'dispatched', delivery_address: 'A-402, Green Glen Heights, Outer Ring Road, Bengaluru 560103', payment_method: 'UPI', estimated_delivery: 'Today by 04:30 PM' },
      { user_id: primaryUserId, pharmacy_id: pIds[2], items: JSON.stringify([{ name: 'Vitamin D3 60K Chewable', qty: 1, price: 256 }]), total_amount: 320, discount_amount: 64, delivery_fee: 40, final_amount: 296, status: 'delivered', delivery_address: 'A-402, Green Glen Heights, Outer Ring Road, Bengaluru 560103', payment_method: 'Credit Card', estimated_delivery: 'Delivered yesterday' }
    ]);
    counts.orders = inserted.length;
  }

  // 12. Lab Tests & Bookings
  let tIds = [];
  if (!(await hasRows(supabase, 'lab_tests'))) {
    const inserted = await insertMany(supabase, 'lab_tests', [
      { title: 'Wellora Comprehensive Platinum Full Body Health Check', category: 'Full Body', test_count: 86, sample_type: 'Blood & Urine', price: 3499, discounted_price: 1499, preparation_info: '10-12 hours overnight fasting required. Free home sample collection.', description: 'Includes complete hemogram, lipid panel, liver function (LFT), kidney function (KFT), HbA1c, thyroid (T3/T4/TSH), vitamin D3, vitamin B12, iron studies, and cardiac risk markers.', is_popular: 1 },
      { title: 'Advanced Cardiac Health & Lipid Panel', category: 'Heart', test_count: 24, sample_type: 'Blood', price: 1999, discounted_price: 999, preparation_info: '10-12 hours fasting. Avoid high-fat dinner prior night.', description: 'High-sensitivity CRP (hs-CRP), Apolipoprotein A1 & B, Homocysteine, Total Cholesterol, HDL, LDL, VLDL, Triglycerides, and Heart Risk Ratios.', is_popular: 1 },
      { title: 'Diabetes Care & Metabolic Screen', category: 'Diabetes', test_count: 18, sample_type: 'Blood & Urine', price: 1499, discounted_price: 699, preparation_info: 'Fasting blood glucose + Post-prandial (2 hours post meal) sample collection.', description: 'HbA1c with estimated average glucose (eAG), Fasting blood glucose, Urine microalbumin, Serum creatinine, and lipid screen.', is_popular: 0 },
      { title: 'Thyroid Complete Profile (Total & Free)', category: 'Thyroid', test_count: 6, sample_type: 'Blood', price: 899, discounted_price: 449, preparation_info: 'No fasting required. Take morning sample before morning thyroid medication.', description: 'T3, T4, TSH Ultra-sensitive, Free T3, Free T4, and anti-TPO antibody screening.', is_popular: 0 },
      { title: 'Senior Citizen Wellness Package (Male / Female)', category: 'Senior Citizen', test_count: 72, sample_type: 'Blood & Urine', price: 2999, discounted_price: 1299, preparation_info: '12 hours overnight fasting. Includes PSA for males / CA-125 for females.', description: 'Customized for adults 60+ covering bone health, arthritis markers, liver, kidney, cardiac, diabetes, and cancer screenings.', is_popular: 1 }
    ]);
    tIds = inserted.map(t => t.id);
    counts.lab_tests = inserted.length;
  } else {
    const { data: tests } = await supabase.from('lab_tests').select('id').order('id', { ascending: true });
    tIds = (tests || []).map(t => t.id);
  }

  if (primaryUserId && tIds.length >= 3 && !(await hasRows(supabase, 'lab_bookings'))) {
    const inserted = await insertMany(supabase, 'lab_bookings', [
      { user_id: primaryUserId, family_member_id: null, test_id: tIds[0], booking_date: '2026-10-10', time_slot: '07:30 AM - 08:30 AM', home_collection: 1, address: 'A-402, Green Glen Heights, Outer Ring Road, Bengaluru', status: 'scheduled', report_record_id: null },
      { user_id: primaryUserId, family_member_id: parentId, test_id: tIds[2], booking_date: '2026-09-15', time_slot: '08:00 AM - 09:00 AM', home_collection: 1, address: 'A-402, Green Glen Heights, Outer Ring Road, Bengaluru', status: 'completed', report_record_id: parentRecordId }
    ]);
    counts.lab_bookings = inserted.length;
  }

  // 13. Risks
  if (primaryUserId && !(await hasRows(supabase, 'risks'))) {
    const inserted = await insertMany(supabase, 'risks', [
      { user_id: primaryUserId, title: 'Mild Blood Pressure Fluctuations Detected', category: 'Hypertension', risk_level: 'medium', score_percentage: 42, explanation: 'Your evening systolic blood pressure showed a mild upward trend (+4 mmHg) over the past week, strongly correlated with late bedtimes and higher sodium intake on weekends.', recommendations: JSON.stringify(['Schedule a brief check-in with your cardiologist Dr. Ananya Mehta.', 'Maintain dietary sodium below 2,000 mg per day using DASH diet principles.', 'Aim for 20 minutes of restorative zone-2 walking or box breathing before sleep.']) },
      { user_id: primaryUserId, title: 'Optimal Metabolic & Blood Glucose Control', category: 'Diabetes', risk_level: 'low', score_percentage: 12, explanation: 'Fasting blood sugar consistently averages 98 mg/dL over the past 7 days with stable glycemic response and active daily step counts.', recommendations: JSON.stringify(['Maintain your current 9,000+ daily step count.', 'Continue pairing starchy carbohydrates with healthy proteins and dietary fibers.']) },
      { user_id: primaryUserId, title: 'Sedentary Screen-Time & Posture Fatigue Indicator', category: 'Stress', risk_level: 'medium', score_percentage: 38, explanation: 'Heart rate variability dipped during 2:00 PM - 5:00 PM weekday blocks, indicating continuous seated screen fatigue without ergonomic stretch breaks.', recommendations: JSON.stringify(['Enable Working Professional Mode for 45-minute desk posture break reminders.', 'Hydrate with 250ml water every 90 minutes.', 'Perform 2-minute cervical neck and shoulder blade stretches.']) }
    ]);
    counts.risks = inserted.length;
  }

  // 14. Rewards & User Rewards
  let rIds = [];
  if (!(await hasRows(supabase, 'rewards'))) {
    const inserted = await insertMany(supabase, 'rewards', [
      { title: 'Flat ₹250 Off on Apollo Medicines', partner_name: 'Apollo Pharmacy', partner_category: 'Pharmacy', points_cost: 250, coupon_code: 'WELLORA-APOLLO250', discount_text: '₹250 OFF on orders above ₹999', description: 'Redeemable at all Apollo Pharmacy physical stores and online app orders.', expiry_date: '2026-12-31', image_url: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=300' },
      { title: '1 Month Free Cultpass Elite Access', partner_name: 'Cult.fit', partner_category: 'Fitness', points_cost: 400, coupon_code: 'WELLORA-CULTFREE', discount_text: '1 Month Free Gym & Yoga', description: 'Access 500+ premium fitness centers, group classes, and yoga sessions across India.', expiry_date: '2026-11-30', image_url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=300' },
      { title: '15% Premium Rebate on Care Health Insurance', partner_name: 'Care Health Insurance', partner_category: 'Insurance', points_cost: 350, coupon_code: 'WELLORA-CARE15', discount_text: '15% Off Annual Health Premium', description: 'Exclusive discount on Super Top-up and comprehensive family floater policies.', expiry_date: '2027-03-31', image_url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=300' },
      { title: 'Flat 30% Off Noise Smart Health Band', partner_name: 'Noise Wearables', partner_category: 'Wearable', points_cost: 300, coupon_code: 'WELLORA-NOISE30', discount_text: '30% Off on ColorFit Pro Band', description: 'Get real-time SpO2, heart rate, and sleep sync directly into Wellora AI.', expiry_date: '2026-12-15', image_url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=300' }
    ]);
    rIds = inserted.map(r => r.id);
    counts.rewards = inserted.length;
  } else {
    const { data: rw } = await supabase.from('rewards').select('id').order('id', { ascending: true });
    rIds = (rw || []).map(r => r.id);
  }

  if (primaryUserId && rIds.length >= 1 && !(await hasRows(supabase, 'user_rewards'))) {
    const inserted = await insertMany(supabase, 'user_rewards', [
      { user_id: primaryUserId, reward_id: rIds[0], coupon_code: 'WELLORA-APOLLO250', redeemed_at: isoOffset(-2) }
    ]);
    counts.user_rewards = inserted.length;
  }

  // 15. Challenges & User Challenges
  let cIds = [];
  if (!(await hasRows(supabase, 'challenges'))) {
    const inserted = await insertMany(supabase, 'challenges', [
      { title: '7-Day 10K Steps Challenge', description: 'Walk 10,000 steps every single day for 7 consecutive days to boost cardiovascular stamina and burn 2,000+ kcal.', category: 'Steps', duration_days: 7, target_value: 70000, target_unit: 'steps', reward_points: 150, participants_count: 482, image_url: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=400' },
      { title: 'Hydro-Hero 3L Daily Hydration', description: 'Reach your 3,000ml hydration goal daily for 5 days. Track water logs to cleanse toxins and improve skin vibrancy.', category: 'Hydration', duration_days: 5, target_value: 15000, target_unit: 'ml', reward_points: 100, participants_count: 319, image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=400' },
      { title: 'Sleep Harmony 8-Hour Rest Streak', description: 'Prioritize 8 hours of restorative sleep for 7 nights. Boost immunity, memory consolidation, and cellular repair.', category: 'Sleep', duration_days: 7, target_value: 56, target_unit: 'hrs', reward_points: 120, participants_count: 204, image_url: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=400' },
      { title: '10-Minute Daily Mindfulness & Zen', description: 'Practice 10 minutes of guided breathing or meditation each morning to lower baseline cortisol by up to 25%.', category: 'Mindfulness', duration_days: 10, target_value: 100, target_unit: 'mins', reward_points: 130, participants_count: 165, image_url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400' }
    ]);
    cIds = inserted.map(c => c.id);
    counts.challenges = inserted.length;
  } else {
    const { data: ch } = await supabase.from('challenges').select('id').order('id', { ascending: true });
    cIds = (ch || []).map(c => c.id);
  }

  if (primaryUserId && cIds.length >= 2 && !(await hasRows(supabase, 'user_challenges'))) {
    const inserted = await insertMany(supabase, 'user_challenges', [
      { user_id: primaryUserId, challenge_id: cIds[0], current_progress: 58450, status: 'active', joined_at: isoOffset(-5) },
      { user_id: primaryUserId, challenge_id: cIds[1], current_progress: 13750, status: 'active', joined_at: isoOffset(-4) }
    ]);
    counts.user_challenges = inserted.length;
  }

  // 16. Community Posts & Comments
  let postIds = [];
  if (primaryUserId && !(await hasRows(supabase, 'community_posts'))) {
    const inserted = await insertMany(supabase, 'community_posts', [
      { user_id: primaryUserId, author_name: 'Rahul Sharma', author_avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120', is_anonymous: 0, category: 'Fitness', title: 'Down 3.5kg in 6 weeks with Wellora AI step tracking & intermittent fasting!', content: 'Sharing a quick win! Combined 10,000 steps daily with a clean 16:8 eating window. The medicine reminder widget kept me 100% compliant with my blood pressure meds, and my morning BP dropped from 135/88 to 120/78! Consistency really is the secret key. Keep crushing your goals everyone!', likes_count: 34, comments_count: 6, created_at: isoOffset(-2) },
      { user_id: primaryUserId, author_name: 'Anonymous Member', author_avatar: '', is_anonymous: 1, category: 'Mental Health', title: 'Working through severe work anxiety — small breathing micro-breaks actually work', content: 'I used to think box breathing was just hype. But activating the Working Professional mode in Wellora that prompts me to take 2-minute 4-7-8 breathing breaks between back-to-back Zoom calls completely cut down my afternoon panic spikes. If you are struggling with desk stress, give it a shot.', likes_count: 48, comments_count: 12, created_at: isoOffset(-1) },
      { user_id: primaryUserId, author_name: 'Kavita Verma', author_avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120', is_anonymous: 0, category: 'Chronic Care', title: 'Managing elderly parents diabetes has never been this stress-free', content: 'Setting up my dad on Family Mode was a game-changer. The caregiver alert notifies me the minute his morning Glycomet is taken or if a dose is delayed. His HbA1c is now at 6.8%. Truly thankful for this technology!', likes_count: 59, comments_count: 9, created_at: isoOffset(0, -3) }
    ]);
    postIds = inserted.map(p => p.id);
    counts.community_posts = inserted.length;
  } else {
    const { data: ps } = await supabase.from('community_posts').select('id').order('id', { ascending: true });
    postIds = (ps || []).map(p => p.id);
  }

  if (primaryUserId && postIds.length >= 2 && !(await hasRows(supabase, 'community_comments'))) {
    const inserted = await insertMany(supabase, 'community_comments', [
      { post_id: postIds[0], user_id: primaryUserId, author_name: 'Dr. Ananya Mehta', content: 'Phenomenal progress, Rahul! Consistent zone-2 steps combined with timely medication adherence is the gold standard for vascular protection. Proud of your dedication!', created_at: isoOffset(-1) },
      { post_id: postIds[0], user_id: primaryUserId, author_name: 'Siddharth Rao', content: 'Inspiring numbers! Did you follow any specific sodium restriction as well?', created_at: isoOffset(0, -18) },
      { post_id: postIds[1], user_id: primaryUserId, author_name: 'Pooja Nair', content: '100% agree! Box breathing activates the vagus nerve and pulls you right out of sympathetic fight-or-flight mode.', created_at: isoOffset(0, -8) }
    ]);
    counts.community_comments = inserted.length;
  }

  // 17. Notifications
  if (primaryUserId && !(await hasRows(supabase, 'notifications'))) {
    const inserted = await insertMany(supabase, 'notifications', [
      { user_id: primaryUserId, title: 'Medicine Refill Reminder', message: 'Your Omega-3 Fish Oil has only 4 doses remaining. Tap to re-order from Apollo Pharmacy with 20% discount.', type: 'medicine_reminder', is_read: 0, link_url: '/app/medicines', created_at: isoOffset(0, -2) },
      { user_id: primaryUserId, title: 'Upcoming Video Consultation', message: 'Appointment with Dr. Ananya Mehta scheduled for Oct 12, 10:00 AM.', type: 'appointment', is_read: 0, link_url: '/app/appointments', created_at: isoOffset(0, -6) },
      { user_id: primaryUserId, title: 'Daily Streak Achieved!', message: 'You have completed 7 consecutive days of health tracking. +50 bonus reward points earned!', type: 'reward', is_read: 1, link_url: '/app/rewards', created_at: isoOffset(-1) },
      { user_id: primaryUserId, title: 'Early Risk Insight', message: 'Mild systolic BP fluctuation detected over the weekend. View actionable recommendations.', type: 'risk_alert', is_read: 1, link_url: '/app/risks', created_at: isoOffset(-2) }
    ]);
    counts.notifications = inserted.length;
  }

  // 18. Daily Tips
  if (!(await hasRows(supabase, 'daily_tips'))) {
    const inserted = await insertMany(supabase, 'daily_tips', [
      { category: 'Cardio & Nutrition', title: 'The 30-Minute Post-Meal Walk Protocol', content: 'Taking a light 15 to 30-minute stroll after your largest meal of the day blunts post-prandial blood glucose spikes by up to 34% and accelerates digestive gastric motility without stressing your joints.', author: 'Wellora Medical Board', is_sponsored: 0, sponsor_brand: null },
      { category: 'Hydration & Cellular Energy', title: 'Morning Electrolyte Priming', content: 'Drinking 500ml of room-temperature water with a pinch of Himalayan pink salt and lemon immediately upon waking restores overnight cellular fluid balance, fires up metabolic rate, and reduces mid-morning cognitive fatigue.', author: 'Wellora Wellness Team', is_sponsored: 0, sponsor_brand: null },
      { category: 'Restorative Sleep', title: 'The 3-2-1 Sleep Hygiene Routine', content: '3 hours before bed: no heavy meals. 2 hours before bed: cease stressful work communications. 1 hour before bed: turn off all blue-light screens to permit natural melatonin surge for restorative REM sleep.', author: 'Dr. Neha Kapoor', is_sponsored: 0, sponsor_brand: null },
      { category: 'Sponsored Wellness', title: 'Fuel Your Heart Health with Pure Organic Omega-3', content: 'Boost cardiac circulation and joint mobility with clinically tested, triple-purified Omega-3 softgels. Exclusive 20% discount for Wellora AI members at Apollo Pharmacy.', author: 'Apollo Pharmacy Partner', is_sponsored: 1, sponsor_brand: 'Apollo Pharmacy' }
    ]);
    counts.daily_tips = inserted.length;
  }

  // 19. Insurance Plans
  if (!(await hasRows(supabase, 'insurance_plans'))) {
    const inserted = await insertMany(supabase, 'insurance_plans', [
      { provider_name: 'Care Health Insurance', plan_name: 'Care Supreme Health Shield', coverage_amount: '₹25,00,000', annual_premium: 14200, wellness_discount_percent: 20, key_benefits: JSON.stringify(['Zero Sub-limits on ICU & Room Rent', 'Unlimited Automatic Recharge of Sum Insured', 'Annual Free Health Checkup for All Family Members', 'Wellness Rewards: Up to 30% Renewal Discount']), eligibility: 'Age 18 - 65 years. No pre-policy medical test required for under 45.', logo_url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=120' },
      { provider_name: 'HDFC ERGO', plan_name: 'Optima Secure Family Floater', coverage_amount: '₹50,00,000', annual_premium: 21500, wellness_discount_percent: 15, key_benefits: JSON.stringify(['2X Coverage from Day 1 at No Extra Cost', '100% Cashless at 13,000+ Network Hospitals', 'Ayush (Ayurveda/Homeopathy) In-patient Treatment Covered', 'Daily Cash Allowance']), eligibility: 'Age 18 - 70 years. Immediate cashless approval in 20 mins.', logo_url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=120' },
      { provider_name: 'Star Health Insurance', plan_name: 'Comprehensive Health Gold', coverage_amount: '₹15,00,000', annual_premium: 11800, wellness_discount_percent: 18, key_benefits: JSON.stringify(['Pre and Post Hospitalization (60/90 Days)', 'Bariatric & Robotic Surgery Coverage', 'Newborn Baby & Maternity Cover', 'Air Ambulance Assistance']), eligibility: 'Age 18 - 65 years.', logo_url: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=120' }
    ]);
    counts.insurance_plans = inserted.length;
  }

  // 20. Government Schemes
  if (!(await hasRows(supabase, 'government_schemes'))) {
    const inserted = await insertMany(supabase, 'government_schemes', [
      { name: 'Ayushman Bharat — Pradhan Mantri Jan Arogya Yojana (PM-JAY)', department: 'National Health Authority, Ministry of Health & Family Welfare', coverage_details: 'Provides health coverage up to ₹5,00,000 per family per year for secondary and tertiary care hospitalization across 27,000+ empaneled public & private hospitals.', eligibility_criteria: JSON.stringify(['Families listed in SECC 2011 database', 'Occupational criteria for urban workers (drivers, shop workers, sanitation, construction)', 'Rural households living in kutcha houses or SC/ST category', 'No cap on family size or age']), documents_required: JSON.stringify(['Aadhaar Card', 'Ration Card / PM-JAY Family ID', 'Income Certificate / Caste Certificate (if applicable)']), apply_url: 'https://mera.pmjay.gov.in/search/login', seeded_stats: JSON.stringify({ beneficiariesCovered: '55+ Crore Citizens', claimsPaid: '₹84,000+ Crores', hospitalsEmpaneled: '27,450 Hospitals' }) },
      { name: 'National Health Mission (NHM) Free Diagnostic & Drug Initiative', department: 'Ministry of Health & Family Welfare, Govt. of India', coverage_details: 'Ensures availability of essential medicines and free essential diagnostic tests in all primary and community health centers across rural and semi-urban regions.', eligibility_criteria: JSON.stringify(['All Indian Citizens visiting Government PHCs, CHCs, and District Hospitals', 'Special priority for pregnant women, infants, and senior citizens']), documents_required: JSON.stringify(['Aadhaar or Government Photo ID', 'OPD Registration Slip at Public Facility']), apply_url: 'https://nhm.gov.in', seeded_stats: JSON.stringify({ freeMedicinesSupplied: '1,400+ Essential Drugs', healthWellnessCenters: '1,60,000+ Active Centers' }) },
      { name: 'Pradhan Mantri Surakshit Matritva Abhiyan (PMSMA)', department: 'Ministry of Health & Family Welfare', coverage_details: 'Guarantees comprehensive, free, high-quality antenatal care and clinical screening to all pregnant women on the 9th of every single month across the country.', eligibility_criteria: JSON.stringify(['All pregnant women in their 2nd and 3rd trimesters']), documents_required: JSON.stringify(['Mother & Child Protection (MCP) Card', 'Aadhaar Card']), apply_url: 'https://pmsma.nhp.gov.in', seeded_stats: JSON.stringify({ antenatalCheckupsDone: '3.8+ Crore Women', highRiskIdentified: '32+ Lakhs' }) }
    ]);
    counts.government_schemes = inserted.length;
  }

  // 21. Organizations
  if (!(await hasRows(supabase, 'organizations'))) {
    const inserted = await insertMany(supabase, 'organizations', [
      { name: 'TechCorp Global India', org_type: 'corporate', employee_count: 1450, contact_email: 'hr@techcorp.com', wellness_score: 82, challenges_active: 4, plan: 'corporate_enterprise' },
      { name: 'Apex Institute of Technology & Sciences', org_type: 'university', employee_count: 3200, contact_email: 'dean.wellness@apexuniv.edu', wellness_score: 75, challenges_active: 3, plan: 'educational_campus' },
      { name: 'Zenith Financial Services Ltd.', org_type: 'corporate', employee_count: 620, contact_email: 'people@zenithfin.com', wellness_score: 79, challenges_active: 2, plan: 'corporate_pro' }
    ]);
    counts.organizations = inserted.length;
  }

  // 22. Support Tickets
  if (primaryUserId && !(await hasRows(supabase, 'tickets'))) {
    const inserted = await insertMany(supabase, 'tickets', [
      {
        user_id: primaryUserId, user_name: 'Rahul Sharma', user_email: 'aditya@wellora.ai',
        subject: 'Question regarding diagnostic lab home sample collection timing', category: 'Appointments', priority: 'medium', status: 'open',
        messages: JSON.stringify([
          { sender: 'user', message: 'Hello! I booked a Comprehensive Full Body checkup for Saturday 7:30 AM. Will the phlebotomist bring the vacutainers for fasting blood sugar?', timestamp: '2026-10-05 14:20' },
          { sender: 'agent', message: 'Hi Rahul! Yes, our certified diagnostic partner phlebotomist arrives with pre-labeled barcoded vacuum tubes and cold-chain carrier box. You will receive an SMS with phlebotomist details 1 hour prior.', timestamp: '2026-10-05 14:35' }
        ])
      },
      {
        user_id: primaryUserId, user_name: 'Rahul Sharma', user_email: 'aditya@wellora.ai',
        subject: 'Apple Watch heart rate sync permission query', category: 'Technical', priority: 'low', status: 'resolved',
        messages: JSON.stringify([
          { sender: 'user', message: 'Can I sync both my Apple Health and Garmin band at the same time?', timestamp: '2026-09-22 10:15' },
          { sender: 'agent', message: 'Hi Rahul, yes! Wellora AI integrates seamlessly with Apple HealthKit, Google Fit, Fitbit, and Garmin. The platform will automatically deduplicate overlapping timestamps.', timestamp: '2026-09-22 10:40' }
        ])
      }
    ]);
    counts.tickets = inserted.length;
  }

  // 23. Feedbacks
  if (!(await hasRows(supabase, 'feedbacks'))) {
    const inserted = await insertMany(supabase, 'feedbacks', [
      { user_id: primaryUserId, user_name: 'Rahul Sharma', type: 'feature_request', title: 'AI Meal Photo Scanner for Instant Calorie & Macro Breakdown', description: 'It would be awesome if we could snap a photo of our lunch plate and have the Wellora AI model estimate calories, carbs, protein, and glycemic load automatically.', category: 'AI & Tracking', upvotes: 142, status: 'planned' },
      { user_id: null, user_name: 'Sneha Patel', type: 'feature_request', title: 'WhatsApp Medicine Reminder Alerts for Elderly Parents', description: 'Elderly parents sometimes miss app notifications. Direct WhatsApp reminder messages with a quick "Taken" button would ensure 100% adherence.', category: 'Medicines & Reminders', upvotes: 98, status: 'in_progress' },
      { user_id: null, user_name: 'Amitabh Sen', type: 'feature_request', title: 'PDF Health Passport Export with QR Code for Emergency ER Doctors', description: 'Generate a 1-page emergency medical summary with blood group, allergies, active meds, and emergency contact accessible via a secure QR code.', category: 'Health Records', upvotes: 76, status: 'completed' }
    ]);
    counts.feedbacks = inserted.length;
  }

  // 24. Admin Financials
  if (!(await hasRows(supabase, 'admin_financials'))) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const baseSub = [120000, 135000, 150000, 172000, 195000, 220000, 248000, 280000, 315000, 360000, 410000, 465000];
    const baseLab = [45000, 52000, 60000, 71000, 84000, 96000, 110000, 128000, 145000, 168000, 192000, 220000];
    const basePharma = [38000, 44000, 51000, 62000, 73000, 85000, 99000, 115000, 132000, 154000, 178000, 205000];
    const baseCorp = [80000, 90000, 110000, 130000, 150000, 180000, 210000, 250000, 290000, 340000, 390000, 450000];

    const finRows = months.map((m, idx) => ({
      month: m,
      subscription_revenue: baseSub[idx],
      lab_commissions: baseLab[idx],
      pharmacy_commissions: basePharma[idx],
      corporate_revenue: baseCorp[idx],
      cloud_cost: 25000 + idx * 2200,
      marketing_cost: 45000 + idx * 3500,
      salary_cost: 110000 + idx * 4000,
      compliance_cost: 15000 + idx * 500,
      support_cost: 12000 + idx * 800
    }));
    const inserted = await insertMany(supabase, 'admin_financials', finRows);
    counts.admin_financials = inserted.length;
  }

  // 25. Contact Inquiries
  if (!(await hasRows(supabase, 'contact_inquiries'))) {
    const inserted = await insertMany(supabase, 'contact_inquiries', [
      { name: 'Dr. Rajesh Gupta', email: 'rajesh.gupta@maxhospital.com', phone: '+91 98450 11223', subject: 'Partnership inquiry for Max Healthcare OPD integration', message: 'We are interested in integrating our 400+ consultant doctors into the Wellora AI verified doctor directory.' }
    ]);
    counts.contact_inquiries = inserted.length;
  }

  console.log('✅ Wellora AI Supabase seeding complete! Newly inserted counts:', counts);
  return counts;
}

function seed(customDb) {
  const db = customDb || require('./config/db');
  if (db.isSupabase) {
    return seedSupabase(db.supabase);
  }
  console.log('ℹ️ Non-Supabase DB detected; skipping Supabase seed path.');
  return Promise.resolve({});
}

seed.seedSupabase = seedSupabase;
module.exports = seed;

if (require.main === module) {
  require('dotenv').config();
  const db = require('./config/db');
  Promise.resolve(db.ready)
    .then(() => seed(db))
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Error seeding database:', err);
      process.exit(1);
    });
}

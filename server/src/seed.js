const bcrypt = require('bcryptjs');

function seed(customDb) {
  const db = customDb || require('./config/db');
  console.log('🌱 Starting Wellora AI Database Seeding...');

  // Clear existing data in correct order
  const tables = [
    'audit_logs', 'admin_financials', 'chat_messages', 'contact_inquiries', 'feedbacks',
    'tickets', 'organizations', 'government_schemes', 'insurance_plans', 'daily_tips',
    'notifications', 'community_comments', 'community_posts', 'user_challenges', 'challenges',
    'user_rewards', 'rewards', 'risks', 'lab_bookings', 'lab_tests', 'orders',
    'medicine_catalog', 'pharmacies', 'doctor_articles', 'appointments', 'doctors',
    'records', 'medicine_logs', 'medicines', 'vitals', 'family_members', 'users'
  ];

  for (const table of tables) {
    try {
      db.prepare(`DELETE FROM ${table}`).run();
    } catch (e) {
      // ignore
    }
  }

  const hashedPasswordUser = bcrypt.hashSync('password123', 10);
  const hashedPasswordAdmin = bcrypt.hashSync('admin123', 10);
  const hashedPasswordDoc = bcrypt.hashSync('doctor123', 10);
  const hashedPasswordOrg = bcrypt.hashSync('org123', 10);

  // 1. Insert Users
  const insertUser = db.prepare(`
    INSERT INTO users (
      name, email, password, role, phone, age, gender, blood_group, height_cm, weight_kg,
      conditions, health_goals, allergies, emergency_contact, current_mode, points, streak_days, health_score, plan
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const primaryUserId = insertUser.run(
    'Rahul Sharma',
    'aditya@wellora.ai',
    hashedPasswordUser,
    'user',
    '+91 98765 43210',
    34,
    'Male',
    'B+',
    175,
    74.5,
    JSON.stringify(['Mild Hypertension', 'Pre-diabetes screening']),
    JSON.stringify(['Reach 10,000 steps daily', 'Drink 3L water', 'Lower Systolic BP to <120']),
    JSON.stringify(['Penicillin', 'Peanuts']),
    JSON.stringify({ name: 'Priya Sharma', relation: 'Spouse', phone: '+91 98765 12345' }),
    'standard',
    480,
    7,
    86,
    'premium_individual'
  ).lastInsertRowid;

  const adminUserId = insertUser.run(
    'Admin Controller',
    'admin@wellora.ai',
    hashedPasswordAdmin,
    'admin',
    '+91 99999 00000',
    40,
    'Other',
    'O+',
    170,
    70,
    JSON.stringify([]),
    JSON.stringify([]),
    JSON.stringify([]),
    JSON.stringify({}),
    'standard',
    1000,
    30,
    95,
    'corporate'
  ).lastInsertRowid;

  const doctorUserId = insertUser.run(
    'Dr. Ananya Mehta',
    'doctor.mehta@wellora.ai',
    hashedPasswordDoc,
    'doctor',
    '+91 98111 22334',
    42,
    'Female',
    'A+',
    165,
    62,
    JSON.stringify([]),
    JSON.stringify([]),
    JSON.stringify([]),
    JSON.stringify({}),
    'standard',
    800,
    15,
    92,
    'premium_individual'
  ).lastInsertRowid;

  const orgUserId = insertUser.run(
    'Vikram Malhotra (HR Director)',
    'hr@techcorp.com',
    hashedPasswordOrg,
    'org_admin',
    '+91 98222 33445',
    38,
    'Male',
    'AB+',
    180,
    78,
    JSON.stringify([]),
    JSON.stringify([]),
    JSON.stringify([]),
    JSON.stringify({}),
    'professional',
    600,
    10,
    88,
    'corporate'
  ).lastInsertRowid;

  // 2. Insert Family Members
  const insertFamily = db.prepare(`
    INSERT INTO family_members (user_id, name, relation, age, gender, blood_group, conditions, allergies, emergency_contact, avatar)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const spouseId = insertFamily.run(
    primaryUserId, 'Priya Sharma', 'spouse', 32, 'Female', 'O+',
    JSON.stringify(['Migraine']), JSON.stringify(['Dust']), '+91 98765 43210', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150'
  ).lastInsertRowid;

  const childId = insertFamily.run(
    primaryUserId, 'Aarav Sharma', 'child', 8, 'Male', 'B+',
    JSON.stringify(['Seasonal Asthma']), JSON.stringify([]), '+91 98765 43210', 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=150'
  ).lastInsertRowid;

  const parentId = insertFamily.run(
    primaryUserId, 'Ramesh Sharma', 'elderly', 68, 'Male', 'B+',
    JSON.stringify(['Type 2 Diabetes', 'Hypertension', 'Arthritis']), JSON.stringify(['Sulfa drugs']), '+91 98765 43210', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150'
  ).lastInsertRowid;

  // 3. Insert Vitals (Last 7 days trends)
  const insertVital = db.prepare(`
    INSERT INTO vitals (user_id, family_member_id, type, value, value_secondary, unit, notes, logged_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
  `);

  const daysBack = ['-6 days', '-5 days', '-4 days', '-3 days', '-2 days', '-1 day', '0 days'];
  const bpSysVals = [128, 126, 124, 122, 125, 121, 120];
  const bpDiaVals = [84, 82, 80, 80, 81, 79, 78];
  const sugarVals = [108, 105, 102, 99, 104, 98, 95];
  const stepsVals = [7400, 8600, 9200, 10400, 8900, 11200, 9850];
  const waterVals = [2200, 2500, 2800, 3000, 2600, 3100, 2750];
  const sleepVals = [6.5, 7.0, 7.5, 8.0, 7.2, 7.8, 7.6];
  const hrVals = [74, 72, 71, 68, 70, 69, 70];
  const weightVals = [75.5, 75.3, 75.1, 74.9, 74.8, 74.6, 74.5];

  daysBack.forEach((offset, idx) => {
    insertVital.run(primaryUserId, null, 'bp', bpSysVals[idx], bpDiaVals[idx], 'mmHg', 'Morning check', offset);
    insertVital.run(primaryUserId, null, 'blood_sugar', sugarVals[idx], null, 'mg/dL', 'Fasting', offset);
    insertVital.run(primaryUserId, null, 'steps', stepsVals[idx], null, 'steps', 'Wearable sync', offset);
    insertVital.run(primaryUserId, null, 'water', waterVals[idx], null, 'ml', 'Daily intake', offset);
    insertVital.run(primaryUserId, null, 'sleep', sleepVals[idx], null, 'hrs', 'Smart band sleep tracking', offset);
    insertVital.run(primaryUserId, null, 'heart_rate', hrVals[idx], null, 'bpm', 'Resting rate', offset);
    insertVital.run(primaryUserId, null, 'weight', weightVals[idx], null, 'kg', 'Morning weigh-in', offset);
    insertVital.run(primaryUserId, null, 'bmi', 24.3, null, 'kg/m²', 'Auto calculated', offset);
    insertVital.run(primaryUserId, null, 'mood', (idx % 2 === 0 ? 5 : 4), null, 'score', 'Feeling energetic', offset);
    insertVital.run(primaryUserId, null, 'calories', 2150 - idx * 20, null, 'kcal', 'Nutritional tracker', offset);
  });

  // Vitals for Elderly Parent (Ramesh)
  daysBack.forEach((offset, idx) => {
    insertVital.run(primaryUserId, parentId, 'bp', 138 - idx, 88 - idx, 'mmHg', 'Parent morning log', offset);
    insertVital.run(primaryUserId, parentId, 'blood_sugar', 142 - idx * 2, null, 'mg/dL', 'Post breakfast', offset);
    insertVital.run(primaryUserId, parentId, 'heart_rate', 76, null, 'bpm', 'Resting', offset);
  });

  // 4. Insert Medicines
  const insertMed = db.prepare(`
    INSERT INTO medicines (
      user_id, family_member_id, name, dosage, frequency, timings, food_relation,
      duration_days, stock_remaining, low_stock_threshold, prescription_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const med1 = insertMed.run(
    primaryUserId, null, 'Telmisartan', '40mg', 'Once daily',
    JSON.stringify(['08:30 AM']), 'after_food', 60, 18, 5, 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400'
  ).lastInsertRowid;

  const med2 = insertMed.run(
    primaryUserId, null, 'Omega-3 Fish Oil', '1000mg', 'Once daily',
    JSON.stringify(['01:30 PM']), 'with_food', 90, 4, 7, '' // low stock triggering alert!
  ).lastInsertRowid;

  const med3 = insertMed.run(
    primaryUserId, null, 'Vitamin D3 Cholecalciferol', '60,000 IU', 'Once weekly (Sundays)',
    JSON.stringify(['10:00 AM']), 'after_food', 12, 6, 2, ''
  ).lastInsertRowid;

  // Medicine for Elderly Parent
  const medParent = insertMed.run(
    primaryUserId, parentId, 'Metformin Glycomet-SR', '500mg', 'Twice daily',
    JSON.stringify(['08:30 AM', '08:30 PM']), 'after_food', 30, 12, 6, ''
  ).lastInsertRowid;

  // 5. Medicine Logs (Today & yesterday)
  const insertMedLog = db.prepare(`
    INSERT INTO medicine_logs (medicine_id, user_id, family_member_id, scheduled_time, status, logged_at)
    VALUES (?, ?, ?, ?, ?, datetime('now', ?))
  `);

  insertMedLog.run(med1, primaryUserId, null, '08:30 AM', 'taken', '0 days');
  insertMedLog.run(med2, primaryUserId, null, '01:30 PM', 'taken', '0 days');
  insertMedLog.run(med1, primaryUserId, null, '08:30 AM', 'taken', '-1 day');
  insertMedLog.run(med2, primaryUserId, null, '01:30 PM', 'taken', '-1 day');
  insertMedLog.run(medParent, primaryUserId, parentId, '08:30 AM', 'taken', '0 days');

  // 6. Insert Health Records
  const insertRecord = db.prepare(`
    INSERT INTO records (
      user_id, family_member_id, title, category, file_url, doctor_name,
      hospital_name, date, tags, notes, is_lab_synced
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertRecord.run(
    primaryUserId, null, 'Comprehensive Lipid Profile Report', 'lab_report',
    'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    'Dr. Ananya Mehta', 'Max Super Specialty Hospital', '2026-09-28',
    JSON.stringify(['Cholesterol', 'HDL', 'Triglycerides', 'Lipids']),
    'Cholesterol at 182 mg/dL, HDL improved by 8% following 30-day brisk walking routine.', 1
  );

  insertRecord.run(
    primaryUserId, null, 'Cardiology Consultation Prescription', 'prescription',
    'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500',
    'Dr. Ananya Mehta', 'Heart Wellness Clinic', '2026-09-20',
    JSON.stringify(['Hypertension', 'Telmisartan', 'Lifestyle']),
    'Continue Telmisartan 40mg once daily. Reduce sodium intake to <2g/day.', 0
  );

  insertRecord.run(
    primaryUserId, null, 'Chest X-Ray Digital Scan', 'scan',
    'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=500',
    'Dr. Rajesh Verma', 'Apex Diagnostics Centre', '2026-07-15',
    JSON.stringify(['Radiology', 'Lungs', 'Clear']),
    'Clear lung fields, normal cardiothoracic ratio.', 0
  );

  insertRecord.run(
    primaryUserId, null, 'Annual Health Checkup Summary', 'lab_report',
    'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    'Dr. Sameer Joshi', 'Apollo Hospital', '2026-06-10',
    JSON.stringify(['Full Body', 'CBC', 'Liver Function', 'Kidney']),
    'All organ profile biomarkers within normal physiological thresholds.', 1
  );

  insertRecord.run(
    primaryUserId, parentId, 'HbA1c & Fasting Glucose Report', 'lab_report',
    'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    'Dr. K. S. Reddy', 'City Endocrinology Center', '2026-09-15',
    JSON.stringify(['Diabetes', 'HbA1c', 'Glucose']),
    'HbA1c at 6.8% (Target < 7.0%). Excellent diabetic control maintained.', 1
  );

  // 7. Insert Doctors
  const insertDoctor = db.prepare(`
    INSERT INTO doctors (
      name, specialty, qualification, experience_years, hospital_name,
      location, rating, review_count, consultation_fee, available_days, available_slots, image_url, bio
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const doc1 = insertDoctor.run(
    'Dr. Ananya Mehta', 'Cardiologist', 'MBBS, MD (Cardiology), FACC', 14,
    'Max Super Specialty Hospital', 'Connaught Place, New Delhi', 4.9, 218, 800,
    JSON.stringify(['Mon', 'Wed', 'Fri', 'Sat']),
    JSON.stringify(['10:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '06:00 PM']),
    'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400',
    'Senior consultant cardiologist specializing in preventive cardiology, hypertension management, and heart lifestyle medicine.'
  ).lastInsertRowid;

  const doc2 = insertDoctor.run(
    'Dr. Vikram Sethi', 'General Physician & Diabetologist', 'MBBS, DNB (Internal Medicine)', 12,
    'Apollo Healthcare Centre', 'Indiranagar, Bengaluru', 4.8, 175, 600,
    JSON.stringify(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']),
    JSON.stringify(['09:00 AM', '10:30 AM', '01:00 PM', '05:00 PM', '07:30 PM']),
    'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400',
    'Expert in chronic disease reversal, comprehensive adult health management, and metabolic syndrome treatment.'
  ).lastInsertRowid;

  const doc3 = insertDoctor.run(
    'Dr. Shalini Rao', 'Dermatologist & Trichologist', 'MBBS, MD (Dermatology)', 9,
    'DermaCare Specialty Clinic', 'Bandra West, Mumbai', 4.9, 310, 750,
    JSON.stringify(['Tue', 'Thu', 'Sat']),
    JSON.stringify(['11:00 AM', '01:30 PM', '03:30 PM', '05:30 PM']),
    'https://images.unsplash.com/photo-1594824813589-324f6055106b?w=400',
    'Specialist in clinical dermatology, allergy diagnostics, aesthetic skin wellness, and autoimmune skin conditions.'
  ).lastInsertRowid;

  const doc4 = insertDoctor.run(
    'Dr. Rohan Kulkarni', 'Orthopedic Surgeon & Sports Physio', 'MS (Ortho), Fellowship in Joint Arthroscopy', 16,
    'Fortis Orthopedic Institute', 'Sector 62, Noida', 4.7, 142, 900,
    JSON.stringify(['Mon', 'Wed', 'Thu', 'Sat']),
    JSON.stringify(['09:30 AM', '11:00 AM', '02:30 PM', '06:00 PM']),
    'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400',
    'Renowned orthopedic surgeon treating joint pain, sports injuries, posture correction, and geriatric mobility care.'
  ).lastInsertRowid;

  const doc5 = insertDoctor.run(
    'Dr. Neha Kapoor', 'Psychiatrist & Mental Wellness Coach', 'MD (Psychiatry), DPM', 11,
    'MindBridge Wellness Centre', 'Koramangala, Bengaluru', 4.9, 290, 850,
    JSON.stringify(['Mon', 'Tue', 'Wed', 'Fri', 'Sat']),
    JSON.stringify(['10:00 AM', '12:00 PM', '03:00 PM', '05:00 PM', '07:00 PM']),
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400',
    'Compassionate mental health specialist focusing on stress management, burnout recovery, anxiety treatment, and mindfulness therapy.'
  ).lastInsertRowid;

  // 8. Doctor Articles
  const insertArticle = db.prepare(`
    INSERT INTO doctor_articles (doctor_id, title, category, snippet, content, read_time)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertArticle.run(
    doc1, 'The 5 Subtle Signs of Early Heart Strain You Should Never Ignore', 'Cardiology',
    'Learn how mild fluctuations in resting heart rate and unexplained fatigue can signal early cardiovascular stress before serious symptoms appear.',
    'Cardiovascular wellness begins with subtle biomarker signals. Regular monitoring of resting heart rate variability, systolic blood pressure spikes during mild stress, and recovery heart rates after standard stairs climbing can predict cardiac strain years ahead. Incorporating 30 minutes of zone-2 aerobic movement alongside potassium-rich leafy greens and adequate sleep produces profound cardioprotective results.',
    '4 min read'
  );

  insertArticle.run(
    doc2, 'Reversing Insulin Resistance: Science-Backed Lifestyle Protocols', 'Diabetes',
    'A practical guide to meal sequencing, post-meal walking, and sleep hygiene to dramatically improve your insulin sensitivity.',
    'Insulin sensitivity can be systematically restored. By eating fiber and proteins before carbohydrates in your meals, taking a brisk 10-minute walk within 30 minutes after dining, and ensuring consistent 7-8 hours of uninterrupted deep sleep, cells become markedly more responsive to insulin without requiring aggressive medication escalation.',
    '5 min read'
  );

  insertArticle.run(
    doc5, 'Overcoming Work Burnout in High-Stress Environments', 'Mental Health',
    'Practical micro-habits and cognitive grounding techniques for modern working professionals to protect cognitive longevity.',
    'Burnout is not a personal failure; it is a physiological response to chronic nervous system overdrive. Implementing the 50-10 work rhythm, practicing 4-7-8 parasympathetic box breathing twice daily, and establishing a strict digital twilight boundary 1 hour before bed allows your prefrontal cortex to recuperate deeply.',
    '3 min read'
  );

  // 9. Appointments
  const insertApt = db.prepare(`
    INSERT INTO appointments (
      user_id, family_member_id, doctor_id, appointment_date, time_slot,
      type, status, symptoms_reason, meeting_link, prescription_notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertApt.run(
    primaryUserId, null, doc1, '2026-10-12', '10:00 AM',
    'video', 'upcoming', 'Follow-up on 30-day Blood Pressure stabilization and lipid trends.',
    'https://wellora.ai/telehealth/room-98214', 'Pending follow-up discussion'
  );

  insertApt.run(
    primaryUserId, null, doc3, '2026-10-18', '03:30 PM',
    'in_person', 'upcoming', 'Seasonal skin allergy patch checkup.',
    '', 'Bring previous allergy prescription'
  );

  insertApt.run(
    primaryUserId, null, doc2, '2026-09-18', '05:00 PM',
    'video', 'completed', 'Routine metabolic profile review.',
    'https://wellora.ai/telehealth/room-77210', 'Advised continuing 10k steps and Telmisartan 40mg.'
  );

  // 10. Pharmacies & Medicine Catalog
  const insertPharmacy = db.prepare(`
    INSERT INTO pharmacies (name, address, rating, delivery_time_est, discount_percentage, logo_url)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const p1 = insertPharmacy.run('Apollo Pharmacy Express', 'Sector 18, Central Hub', 4.9, '30 mins', 20, 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=120').lastInsertRowid;
  const p2 = insertPharmacy.run('MedPlus Health Mart', 'MG Road Arcade', 4.7, '45 mins', 15, 'https://images.unsplash.com/photo-1576602976047-174e57a47881?w=120').lastInsertRowid;
  const p3 = insertPharmacy.run('Tata 1mg Superstore', 'Express Logistics Center', 4.8, '60 mins', 25, 'https://images.unsplash.com/photo-1586015555751-63c209930f30?w=120').lastInsertRowid;
  const p4 = insertPharmacy.run('Netmeds Wellness Hub', 'Ring Road Junction', 4.6, '40 mins', 18, 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=120').lastInsertRowid;

  const insertMedCatalog = db.prepare(`
    INSERT INTO medicine_catalog (
      pharmacy_id, name, generic_name, dosage, price, discounted_price, category,
      prescription_required, stock, image_url, description
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertMedCatalog.run(p1, 'Telmisartan 40mg (Telma 40)', 'Telmisartan', '40mg (30 Tablets)', 240, 192, 'Cardiovascular', 1, 150, 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300', 'Angiotensin II receptor blocker for hypertension and cardiovascular protection.');
  insertMedCatalog.run(p1, 'Omega-3 Triple Strength Fish Oil', 'EPA + DHA Fish Oil', '1000mg (60 Softgels)', 950, 760, 'Supplements', 0, 80, 'https://images.unsplash.com/photo-1577401239170-897942555fb3?w=300', 'Rich in EPA & DHA for heart, joint, and brain health.');
  insertMedCatalog.run(p1, 'Vitamin D3 60K Chewable', 'Cholecalciferol', '60,000 IU (8 Tabs)', 320, 256, 'Vitamins', 0, 200, 'https://images.unsplash.com/photo-1550572017-ed24050fcf42?w=300', 'High-dose weekly vitamin D for bone mineral density and immunity.');
  insertMedCatalog.run(p2, 'Metformin Glycomet-SR 500', 'Metformin Hydrochloride', '500mg (20 Tablets)', 110, 93, 'Diabetes', 1, 300, 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300', 'Sustained release biguanide for type 2 blood glucose regulation.');
  insertMedCatalog.run(p3, 'Wellora Organic Ashwagandha KSM-66', 'Withania Somnifera', '500mg (60 Veg Caps)', 599, 449, 'Ayurveda & Stress', 0, 120, 'https://images.unsplash.com/photo-1617897903246-719242758050?w=300', 'Standardized organic root extract to lower cortisol and improve sleep depth.');
  insertMedCatalog.run(p3, 'Accu-Chek Active 50 Glucose Test Strips', 'Blood Glucose Strips', '50 Strips pack', 899, 749, 'Diagnostic Devices', 0, 95, 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=300', 'High-precision blood glucose test strips for home monitoring.');
  insertMedCatalog.run(p4, 'Electral ORS Hydration Electrolytes', 'WHO Formula Oral Rehydration', 'Pack of 5 Sachets', 115, 95, 'Hydration', 0, 250, 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=300', 'WHO standard electrolyte formula for instant rehydration and electrolyte balance.');
  insertMedCatalog.run(p4, 'Paracetamol Calpol 650', 'Paracetamol', '650mg (15 Tablets)', 45, 38, 'Pain & Fever', 0, 400, 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300', 'Fast acting relief for fever, headache, and body aches.');

  // 11. Orders
  const insertOrder = db.prepare(`
    INSERT INTO orders (
      user_id, pharmacy_id, items, total_amount, discount_amount, delivery_fee,
      final_amount, status, delivery_address, payment_method, estimated_delivery
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertOrder.run(
    primaryUserId, p1,
    JSON.stringify([
      { name: 'Telmisartan 40mg (Telma 40)', qty: 2, price: 192 },
      { name: 'Omega-3 Triple Strength Fish Oil', qty: 1, price: 760 }
    ]),
    1430, 286, 0, 1144, 'dispatched',
    'A-402, Green Glen Heights, Outer Ring Road, Bengaluru 560103', 'UPI', 'Today by 04:30 PM'
  );

  insertOrder.run(
    primaryUserId, p3,
    JSON.stringify([
      { name: 'Vitamin D3 60K Chewable', qty: 1, price: 256 }
    ]),
    320, 64, 40, 296, 'delivered',
    'A-402, Green Glen Heights, Outer Ring Road, Bengaluru 560103', 'Credit Card', 'Delivered yesterday'
  );

  // 12. Lab Tests & Bookings
  const insertLabTest = db.prepare(`
    INSERT INTO lab_tests (
      title, category, test_count, sample_type, price, discounted_price, preparation_info, description, is_popular
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const t1 = insertLabTest.run(
    'Wellora Comprehensive Platinum Full Body Health Check', 'Full Body', 86, 'Blood & Urine',
    3499, 1499, '10-12 hours overnight fasting required. Free home sample collection.',
    'Includes complete hemogram, lipid panel, liver function (LFT), kidney function (KFT), HbA1c, thyroid (T3/T4/TSH), vitamin D3, vitamin B12, iron studies, and cardiac risk markers.', 1
  ).lastInsertRowid;

  const t2 = insertLabTest.run(
    'Advanced Cardiac Health & Lipid Panel', 'Heart', 24, 'Blood',
    1999, 999, '10-12 hours fasting. Avoid high-fat dinner prior night.',
    'High-sensitivity CRP (hs-CRP), Apolipoprotein A1 & B, Homocysteine, Total Cholesterol, HDL, LDL, VLDL, Triglycerides, and Heart Risk Ratios.', 1
  ).lastInsertRowid;

  const t3 = insertLabTest.run(
    'Diabetes Care & Metabolic Screen', 'Diabetes', 18, 'Blood & Urine',
    1499, 699, 'Fasting blood glucose + Post-prandial (2 hours post meal) sample collection.',
    'HbA1c with estimated average glucose (eAG), Fasting blood glucose, Urine microalbumin, Serum creatinine, and lipid screen.', 0
  ).lastInsertRowid;

  const t4 = insertLabTest.run(
    'Thyroid Complete Profile (Total & Free)', 'Thyroid', 6, 'Blood',
    899, 449, 'No fasting required. Take morning sample before morning thyroid medication.',
    'T3, T4, TSH Ultra-sensitive, Free T3, Free T4, and anti-TPO antibody screening.', 0
  ).lastInsertRowid;

  const t5 = insertLabTest.run(
    'Senior Citizen Wellness Package (Male / Female)', 'Senior Citizen', 72, 'Blood & Urine',
    2999, 1299, '12 hours overnight fasting. Includes PSA for males / CA-125 for females.',
    'Customized for adults 60+ covering bone health, arthritis markers, liver, kidney, cardiac, diabetes, and cancer screenings.', 1
  ).lastInsertRowid;

  const insertLabBooking = db.prepare(`
    INSERT INTO lab_bookings (
      user_id, family_member_id, test_id, booking_date, time_slot, home_collection, address, status, report_record_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertLabBooking.run(
    primaryUserId, null, t1, '2026-10-10', '07:30 AM - 08:30 AM', 1,
    'A-402, Green Glen Heights, Outer Ring Road, Bengaluru', 'scheduled', null
  );

  insertLabBooking.run(
    primaryUserId, parentId, t3, '2026-09-15', '08:00 AM - 09:00 AM', 1,
    'A-402, Green Glen Heights, Outer Ring Road, Bengaluru', 'completed', 5
  );

  // 13. Early Risk Detection
  const insertRisk = db.prepare(`
    INSERT INTO risks (
      user_id, title, category, risk_level, score_percentage, explanation, recommendations
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertRisk.run(
    primaryUserId,
    'Mild Blood Pressure Fluctuations Detected',
    'Hypertension',
    'medium',
    42,
    'Your evening systolic blood pressure showed a mild upward trend (+4 mmHg) over the past week, strongly correlated with late bedtimes and higher sodium intake on weekends.',
    JSON.stringify([
      'Schedule a brief check-in with your cardiologist Dr. Ananya Mehta.',
      'Maintain dietary sodium below 2,000 mg per day using DASH diet principles.',
      'Aim for 20 minutes of restorative zone-2 walking or box breathing before sleep.'
    ])
  );

  insertRisk.run(
    primaryUserId,
    'Optimal Metabolic & Blood Glucose Control',
    'Diabetes',
    'low',
    12,
    'Fasting blood sugar consistently averages 98 mg/dL over the past 7 days with stable glycemic response and active daily step counts.',
    JSON.stringify([
      'Maintain your current 9,000+ daily step count.',
      'Continue pairing starchy carbohydrates with healthy proteins and dietary fibers.'
    ])
  );

  insertRisk.run(
    primaryUserId,
    'Sedentary Screen-Time & Posture Fatigue Indicator',
    'Stress',
    'medium',
    38,
    'Heart rate variability dipped during 2:00 PM - 5:00 PM weekday blocks, indicating continuous seated screen fatigue without ergonomic stretch breaks.',
    JSON.stringify([
      'Enable Working Professional Mode for 45-minute desk posture break reminders.',
      'Hydrate with 250ml water every 90 minutes.',
      'Perform 2-minute cervical neck and shoulder blade stretches.'
    ])
  );

  // 14. Rewards & User Rewards
  const insertReward = db.prepare(`
    INSERT INTO rewards (
      title, partner_name, partner_category, points_cost, coupon_code,
      discount_text, description, expiry_date, image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const r1 = insertReward.run(
    'Flat ₹250 Off on Apollo Medicines', 'Apollo Pharmacy', 'Pharmacy',
    250, 'WELLORA-APOLLO250', '₹250 OFF on orders above ₹999',
    'Redeemable at all Apollo Pharmacy physical stores and online app orders.', '2026-12-31',
    'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=300'
  ).lastInsertRowid;

  const r2 = insertReward.run(
    '1 Month Free Cultpass Elite Access', 'Cult.fit', 'Fitness',
    400, 'WELLORA-CULTFREE', '1 Month Free Gym & Yoga',
    'Access 500+ premium fitness centers, group classes, and yoga sessions across India.', '2026-11-30',
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=300'
  ).lastInsertRowid;

  const r3 = insertReward.run(
    '15% Premium Rebate on Care Health Insurance', 'Care Health Insurance', 'Insurance',
    350, 'WELLORA-CARE15', '15% Off Annual Health Premium',
    'Exclusive discount on Super Top-up and comprehensive family floater policies.', '2027-03-31',
    'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=300'
  ).lastInsertRowid;

  const r4 = insertReward.run(
    'Flat 30% Off Noise Smart Health Band', 'Noise Wearables', 'Wearable',
    300, 'WELLORA-NOISE30', '30% Off on ColorFit Pro Band',
    'Get real-time SpO2, heart rate, and sleep sync directly into Wellora AI.', '2026-12-15',
    'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=300'
  ).lastInsertRowid;

  const insertUserReward = db.prepare(`
    INSERT INTO user_rewards (user_id, reward_id, coupon_code, redeemed_at)
    VALUES (?, ?, ?, datetime('now', ?))
  `);

  insertUserReward.run(primaryUserId, r1, 'WELLORA-APOLLO250', '-2 days');

  // 15. Challenges & User Challenges
  const insertChallenge = db.prepare(`
    INSERT INTO challenges (
      title, description, category, duration_days, target_value, target_unit,
      reward_points, participants_count, image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const c1 = insertChallenge.run(
    '7-Day 10K Steps Challenge', 'Walk 10,000 steps every single day for 7 consecutive days to boost cardiovascular stamina and burn 2,000+ kcal.',
    'Steps', 7, 70000, 'steps', 150, 482, 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=400'
  ).lastInsertRowid;

  const c2 = insertChallenge.run(
    'Hydro-Hero 3L Daily Hydration', 'Reach your 3,000ml hydration goal daily for 5 days. Track water logs to cleanse toxins and improve skin vibrancy.',
    'Hydration', 5, 15000, 'ml', 100, 319, 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=400'
  ).lastInsertRowid;

  const c3 = insertChallenge.run(
    'Sleep Harmony 8-Hour Rest Streak', 'Prioritize 8 hours of restorative sleep for 7 nights. Boost immunity, memory consolidation, and cellular repair.',
    'Sleep', 7, 56, 'hrs', 120, 204, 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=400'
  ).lastInsertRowid;

  const c4 = insertChallenge.run(
    '10-Minute Daily Mindfulness & Zen', 'Practice 10 minutes of guided breathing or meditation each morning to lower baseline cortisol by up to 25%.',
    'Mindfulness', 10, 100, 'mins', 130, 165, 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400'
  ).lastInsertRowid;

  const insertUserChallenge = db.prepare(`
    INSERT INTO user_challenges (user_id, challenge_id, current_progress, status, joined_at)
    VALUES (?, ?, ?, ?, datetime('now', ?))
  `);

  insertUserChallenge.run(primaryUserId, c1, 58450, 'active', '-5 days');
  insertUserChallenge.run(primaryUserId, c2, 13750, 'active', '-4 days');

  // 16. Community Posts & Comments
  const insertPost = db.prepare(`
    INSERT INTO community_posts (
      user_id, author_name, author_avatar, is_anonymous, category, title, content, likes_count, comments_count, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
  `);

  const pPost1 = insertPost.run(
    primaryUserId, 'Rahul Sharma', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120', 0,
    'Fitness', 'Down 3.5kg in 6 weeks with Wellora AI step tracking & intermittent fasting!',
    'Sharing a quick win! Combined 10,000 steps daily with a clean 16:8 eating window. The medicine reminder widget kept me 100% compliant with my blood pressure meds, and my morning BP dropped from 135/88 to 120/78! Consistency really is the secret key. Keep crushing your goals everyone!',
    34, 6, '-2 days'
  ).lastInsertRowid;

  const pPost2 = insertPost.run(
    primaryUserId, 'Anonymous Member', '', 1,
    'Mental Health', 'Working through severe work anxiety — small breathing micro-breaks actually work',
    'I used to think box breathing was just hype. But activating the Working Professional mode in Wellora that prompts me to take 2-minute 4-7-8 breathing breaks between back-to-back Zoom calls completely cut down my afternoon panic spikes. If you are struggling with desk stress, give it a shot.',
    48, 12, '-1 day'
  ).lastInsertRowid;

  const pPost3 = insertPost.run(
    primaryUserId, 'Kavita Verma', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120', 0,
    'Chronic Care', 'Managing elderly parents diabetes has never been this stress-free',
    'Setting up my dad on Family Mode was a game-changer. The caregiver alert notifies me the minute his morning Glycomet is taken or if a dose is delayed. His HbA1c is now at 6.8%. Truly thankful for this technology!',
    59, 9, '-3 hours'
  ).lastInsertRowid;

  const insertComment = db.prepare(`
    INSERT INTO community_comments (post_id, user_id, author_name, content, created_at)
    VALUES (?, ?, ?, ?, datetime('now', ?))
  `);

  insertComment.run(pPost1, primaryUserId, 'Dr. Ananya Mehta', 'Phenomenal progress, Rahul! Consistent zone-2 steps combined with timely medication adherence is the gold standard for vascular protection. Proud of your dedication!', '-1 day');
  insertComment.run(pPost1, primaryUserId, 'Siddharth Rao', 'Inspiring numbers! Did you follow any specific sodium restriction as well?', '-18 hours');
  insertComment.run(pPost2, primaryUserId, 'Pooja Nair', '100% agree! Box breathing activates the vagus nerve and pulls you right out of sympathetic fight-or-flight mode.', '-8 hours');

  // 17. Notifications
  const insertNotif = db.prepare(`
    INSERT INTO notifications (user_id, title, message, type, is_read, link_url, created_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now', ?))
  `);

  insertNotif.run(primaryUserId, 'Medicine Refill Reminder', 'Your Omega-3 Fish Oil has only 4 doses remaining. Tap to re-order from Apollo Pharmacy with 20% discount.', 'medicine_reminder', 0, '/app/medicines', '-2 hours');
  insertNotif.run(primaryUserId, 'Upcoming Video Consultation', 'Appointment with Dr. Ananya Mehta scheduled for Oct 12, 10:00 AM.', 'appointment', 0, '/app/appointments', '-6 hours');
  insertNotif.run(primaryUserId, 'Daily Streak Achieved!', 'You have completed 7 consecutive days of health tracking. +50 bonus reward points earned!', 'reward', 1, '/app/rewards', '-1 day');
  insertNotif.run(primaryUserId, 'Early Risk Insight', 'Mild systolic BP fluctuation detected over the weekend. View actionable recommendations.', 'risk_alert', 1, '/app/risks', '-2 days');

  // 18. Daily Tips (with Sponsored Partner Slot)
  const insertTip = db.prepare(`
    INSERT INTO daily_tips (category, title, content, author, is_sponsored, sponsor_brand)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertTip.run(
    'Cardio & Nutrition',
    'The 30-Minute Post-Meal Walk Protocol',
    'Taking a light 15 to 30-minute stroll after your largest meal of the day blunts post-prandial blood glucose spikes by up to 34% and accelerates digestive gastric motility without stressing your joints.',
    'Wellora Medical Board', 0, null
  );

  insertTip.run(
    'Hydration & Cellular Energy',
    'Morning Electrolyte Priming',
    'Drinking 500ml of room-temperature water with a pinch of Himalayan pink salt and lemon immediately upon waking restores overnight cellular fluid balance, fires up metabolic rate, and reduces mid-morning cognitive fatigue.',
    'Wellora Wellness Team', 0, null
  );

  insertTip.run(
    'Restorative Sleep',
    'The 3-2-1 Sleep Hygiene Routine',
    '3 hours before bed: no heavy meals. 2 hours before bed: cease stressful work communications. 1 hour before bed: turn off all blue-light screens to permit natural melatonin surge for restorative REM sleep.',
    'Dr. Neha Kapoor', 0, null
  );

  insertTip.run(
    'Sponsored Wellness',
    'Fuel Your Heart Health with Pure Organic Omega-3',
    'Boost cardiac circulation and joint mobility with clinically tested, triple-purified Omega-3 softgels. Exclusive 20% discount for Wellora AI members at Apollo Pharmacy.',
    'Apollo Pharmacy Partner', 1, 'Apollo Pharmacy'
  );

  // 19. Insurance Plans
  const insertInsurance = db.prepare(`
    INSERT INTO insurance_plans (
      provider_name, plan_name, coverage_amount, annual_premium, wellness_discount_percent,
      key_benefits, eligibility, logo_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertInsurance.run(
    'Care Health Insurance', 'Care Supreme Health Shield', '₹25,00,000', 14200, 20,
    JSON.stringify(['Zero Sub-limits on ICU & Room Rent', 'Unlimited Automatic Recharge of Sum Insured', 'Annual Free Health Checkup for All Family Members', 'Wellness Rewards: Up to 30% Renewal Discount']),
    'Age 18 - 65 years. No pre-policy medical test required for under 45.', 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=120'
  );

  insertInsurance.run(
    'HDFC ERGO', 'Optima Secure Family Floater', '₹50,00,000', 21500, 15,
    JSON.stringify(['2X Coverage from Day 1 at No Extra Cost', '100% Cashless at 13,000+ Network Hospitals', 'Ayush (Ayurveda/Homeopathy) In-patient Treatment Covered', 'Daily Cash Allowance']),
    'Age 18 - 70 years. Immediate cashless approval in 20 mins.', 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=120'
  );

  insertInsurance.run(
    'Star Health Insurance', 'Comprehensive Health Gold', '₹15,00,000', 11800, 18,
    JSON.stringify(['Pre and Post Hospitalization (60/90 Days)', 'Bariatric & Robotic Surgery Coverage', 'Newborn Baby & Maternity Cover', 'Air Ambulance Assistance']),
    'Age 18 - 65 years.', 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=120'
  );

  // 20. Government Schemes
  const insertGov = db.prepare(`
    INSERT INTO government_schemes (
      name, department, coverage_details, eligibility_criteria, documents_required, apply_url, seeded_stats
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertGov.run(
    'Ayushman Bharat — Pradhan Mantri Jan Arogya Yojana (PM-JAY)',
    'National Health Authority, Ministry of Health & Family Welfare',
    'Provides health coverage up to ₹5,00,000 per family per year for secondary and tertiary care hospitalization across 27,000+ empaneled public & private hospitals.',
    JSON.stringify(['Families listed in SECC 2011 database', 'Occupational criteria for urban workers (drivers, shop workers, sanitation, construction)', 'Rural households living in kutcha houses or SC/ST category', 'No cap on family size or age']),
    JSON.stringify(['Aadhaar Card', 'Ration Card / PM-JAY Family ID', 'Income Certificate / Caste Certificate (if applicable)']),
    'https://mera.pmjay.gov.in/search/login',
    JSON.stringify({ beneficiariesCovered: '55+ Crore Citizens', claimsPaid: '₹84,000+ Crores', hospitalsEmpaneled: '27,450 Hospitals' })
  );

  insertGov.run(
    'National Health Mission (NHM) Free Diagnostic & Drug Initiative',
    'Ministry of Health & Family Welfare, Govt. of India',
    'Ensures availability of essential medicines and free essential diagnostic tests in all primary and community health centers across rural and semi-urban regions.',
    JSON.stringify(['All Indian Citizens visiting Government PHCs, CHCs, and District Hospitals', 'Special priority for pregnant women, infants, and senior citizens']),
    JSON.stringify(['Aadhaar or Government Photo ID', 'OPD Registration Slip at Public Facility']),
    'https://nhm.gov.in',
    JSON.stringify({ freeMedicinesSupplied: '1,400+ Essential Drugs', healthWellnessCenters: '1,60,000+ Active Centers' })
  );

  insertGov.run(
    'Pradhan Mantri Surakshit Matritva Abhiyan (PMSMA)',
    'Ministry of Health & Family Welfare',
    'Guarantees comprehensive, free, high-quality antenatal care and clinical screening to all pregnant women on the 9th of every single month across the country.',
    JSON.stringify(['All pregnant women in their 2nd and 3rd trimesters']),
    JSON.stringify(['Mother & Child Protection (MCP) Card', 'Aadhaar Card']),
    'https://pmsma.nhp.gov.in',
    JSON.stringify({ antenatalCheckupsDone: '3.8+ Crore Women', highRiskIdentified: '32+ Lakhs' })
  );

  // 21. Organizations (Corporate Wellness)
  const insertOrg = db.prepare(`
    INSERT INTO organizations (name, org_type, employee_count, contact_email, wellness_score, challenges_active, plan)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertOrg.run('TechCorp Global India', 'corporate', 1450, 'hr@techcorp.com', 82, 4, 'corporate_enterprise');
  insertOrg.run('Apex Institute of Technology & Sciences', 'university', 3200, 'dean.wellness@apexuniv.edu', 75, 3, 'educational_campus');
  insertOrg.run('Zenith Financial Services Ltd.', 'corporate', 620, 'people@zenithfin.com', 79, 2, 'corporate_pro');

  // 22. Support Tickets
  const insertTicket = db.prepare(`
    INSERT INTO tickets (user_id, user_name, user_email, subject, category, priority, status, messages)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertTicket.run(
    primaryUserId, 'Rahul Sharma', 'aditya@wellora.ai',
    'Question regarding diagnostic lab home sample collection timing',
    'Appointments', 'medium', 'open',
    JSON.stringify([
      { sender: 'user', message: 'Hello! I booked a Comprehensive Full Body checkup for Saturday 7:30 AM. Will the phlebotomist bring the vacutainers for fasting blood sugar?', timestamp: '2026-10-05 14:20' },
      { sender: 'agent', message: 'Hi Rahul! Yes, our certified diagnostic partner phlebotomist arrives with pre-labeled barcoded vacuum tubes and cold-chain carrier box. You will receive an SMS with phlebotomist details 1 hour prior.', timestamp: '2026-10-05 14:35' }
    ])
  );

  insertTicket.run(
    primaryUserId, 'Rahul Sharma', 'aditya@wellora.ai',
    'Apple Watch heart rate sync permission query',
    'Technical', 'low', 'resolved',
    JSON.stringify([
      { sender: 'user', message: 'Can I sync both my Apple Health and Garmin band at the same time?', timestamp: '2026-09-22 10:15' },
      { sender: 'agent', message: 'Hi Rahul, yes! Wellora AI integrates seamlessly with Apple HealthKit, Google Fit, Fitbit, and Garmin. The platform will automatically deduplicate overlapping timestamps.', timestamp: '2026-09-22 10:40' }
    ])
  );

  // 23. Feature Requests & Feedback
  const insertFeedback = db.prepare(`
    INSERT INTO feedbacks (user_id, user_name, type, title, description, category, upvotes, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertFeedback.run(
    primaryUserId, 'Rahul Sharma', 'feature_request',
    'AI Meal Photo Scanner for Instant Calorie & Macro Breakdown',
    'It would be awesome if we could snap a photo of our lunch plate and have the Wellora AI model estimate calories, carbs, protein, and glycemic load automatically.',
    'AI & Tracking', 142, 'planned'
  );

  insertFeedback.run(
    null, 'Sneha Patel', 'feature_request',
    'WhatsApp Medicine Reminder Alerts for Elderly Parents',
    'Elderly parents sometimes miss app notifications. Direct WhatsApp reminder messages with a quick "Taken" button would ensure 100% adherence.',
    'Medicines & Reminders', 98, 'in_progress'
  );

  insertFeedback.run(
    null, 'Amitabh Sen', 'feature_request',
    'PDF Health Passport Export with QR Code for Emergency ER Doctors',
    'Generate a 1-page emergency medical summary with blood group, allergies, active meds, and emergency contact accessible via a secure QR code.',
    'Health Records', 76, 'completed'
  );

  // 24. Admin Financials (12 Months Revenue vs Cost for Admin Chart)
  const insertFin = db.prepare(`
    INSERT INTO admin_financials (
      month, subscription_revenue, lab_commissions, pharmacy_commissions, corporate_revenue,
      cloud_cost, marketing_cost, salary_cost, compliance_cost, support_cost
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const baseSub = [120000, 135000, 150000, 172000, 195000, 220000, 248000, 280000, 315000, 360000, 410000, 465000];
  const baseLab = [45000, 52000, 60000, 71000, 84000, 96000, 110000, 128000, 145000, 168000, 192000, 220000];
  const basePharma = [38000, 44000, 51000, 62000, 73000, 85000, 99000, 115000, 132000, 154000, 178000, 205000];
  const baseCorp = [80000, 90000, 110000, 130000, 150000, 180000, 210000, 250000, 290000, 340000, 390000, 450000];

  months.forEach((m, idx) => {
    insertFin.run(
      m,
      baseSub[idx],
      baseLab[idx],
      basePharma[idx],
      baseCorp[idx],
      25000 + idx * 2200,   // cloud
      45000 + idx * 3500,   // marketing
      110000 + idx * 4000,  // salaries
      15000 + idx * 500,    // compliance
      12000 + idx * 800     // support
    );
  });

  // 25. Contact inquiries
  const insertContact = db.prepare(`
    INSERT INTO contact_inquiries (name, email, phone, subject, message)
    VALUES (?, ?, ?, ?, ?)
  `);

  insertContact.run(
    'Dr. Rajesh Gupta', 'rajesh.gupta@maxhospital.com', '+91 98450 11223',
    'Partnership inquiry for Max Healthcare OPD integration',
    'We are interested in integrating our 400+ consultant doctors into the Wellora AI verified doctor directory.'
  );

  console.log('✅ Wellora AI Database seeded successfully with comprehensive, realistic production data!');
}

module.exports = seed;

if (require.main === module) {
  try {
    seed();
  } catch (err) {
    console.error('❌ Error seeding database:', err);
  }
}

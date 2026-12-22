const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const os = require('os');

const isVercel = Boolean(process.env.VERCEL);

// In Vercel serverless environment, the root directory is read-only.
// /tmp (os.tmpdir()) is the only writable directory.
const dataDir = isVercel ? os.tmpdir() : path.join(__dirname, '../../data');
const dbPath = path.join(dataDir, 'wellora.db');

const candidateBundledPaths = [
  path.join(__dirname, '../../data/wellora.db'),
  path.join(__dirname, '../../../data/wellora.db'),
  path.join(process.cwd(), 'server/data/wellora.db'),
  path.join(process.cwd(), 'data/wellora.db')
];
const bundledDbPath = candidateBundledPaths.find(p => fs.existsSync(p));

if (!fs.existsSync(dataDir)) {
  try {
    fs.mkdirSync(dataDir, { recursive: true });
  } catch (err) {
    console.warn('Could not create data directory:', err.message);
  }
}

// On Vercel, if the tmp database doesn't exist yet, copy from bundled db if present
if (isVercel && !fs.existsSync(dbPath)) {
  if (bundledDbPath) {
    try {
      fs.copyFileSync(bundledDbPath, dbPath);
      console.log(`✅ Wellora AI: Copied bundled database to /tmp/wellora.db`);
    } catch (e) {
      console.warn('Could not copy bundled database:', e.message);
    }
  }
}

const db = new Database(dbPath);
db.pragma(isVercel ? 'journal_mode = MEMORY' : 'journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      phone TEXT,
      age INTEGER,
      gender TEXT,
      blood_group TEXT,
      height_cm REAL,
      weight_kg REAL,
      conditions TEXT DEFAULT '[]',
      health_goals TEXT DEFAULT '[]',
      allergies TEXT DEFAULT '[]',
      emergency_contact TEXT DEFAULT '{}',
      current_mode TEXT DEFAULT 'standard',
      points INTEGER DEFAULT 350,
      streak_days INTEGER DEFAULT 5,
      health_score INTEGER DEFAULT 84,
      plan TEXT DEFAULT 'free',
      two_factor_enabled INTEGER DEFAULT 0,
      consent_settings TEXT DEFAULT '{"dataSharing": true, "anonymizedResearch": true, "marketing": false}',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS family_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      relation TEXT NOT NULL,
      age INTEGER,
      gender TEXT,
      blood_group TEXT,
      conditions TEXT DEFAULT '[]',
      allergies TEXT DEFAULT '[]',
      emergency_contact TEXT,
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS vitals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      family_member_id INTEGER,
      type TEXT NOT NULL,
      value REAL NOT NULL,
      value_secondary REAL,
      unit TEXT NOT NULL,
      notes TEXT,
      logged_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (family_member_id) REFERENCES family_members(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS medicines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      family_member_id INTEGER,
      name TEXT NOT NULL,
      dosage TEXT NOT NULL,
      frequency TEXT NOT NULL,
      timings TEXT NOT NULL,
      food_relation TEXT DEFAULT 'after_food',
      duration_days INTEGER DEFAULT 30,
      stock_remaining INTEGER DEFAULT 20,
      low_stock_threshold INTEGER DEFAULT 5,
      prescription_url TEXT,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (family_member_id) REFERENCES family_members(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS medicine_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      medicine_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      family_member_id INTEGER,
      scheduled_time TEXT NOT NULL,
      status TEXT DEFAULT 'taken',
      logged_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (medicine_id) REFERENCES medicines(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      family_member_id INTEGER,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      file_url TEXT,
      doctor_name TEXT,
      hospital_name TEXT,
      date TEXT NOT NULL,
      tags TEXT DEFAULT '[]',
      notes TEXT,
      is_lab_synced INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      specialty TEXT NOT NULL,
      qualification TEXT,
      experience_years INTEGER,
      hospital_name TEXT,
      location TEXT,
      rating REAL DEFAULT 4.8,
      review_count INTEGER DEFAULT 120,
      consultation_fee REAL DEFAULT 500,
      available_days TEXT DEFAULT '["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]',
      available_slots TEXT DEFAULT '["09:00 AM", "11:00 AM", "02:30 PM", "05:00 PM", "07:00 PM"]',
      image_url TEXT,
      bio TEXT
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      family_member_id INTEGER,
      doctor_id INTEGER NOT NULL,
      appointment_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      type TEXT DEFAULT 'video',
      status TEXT DEFAULT 'upcoming',
      symptoms_reason TEXT,
      meeting_link TEXT,
      prescription_notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS doctor_articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      doctor_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      snippet TEXT NOT NULL,
      content TEXT NOT NULL,
      read_time TEXT DEFAULT '4 min read',
      published_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS pharmacies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      address TEXT,
      rating REAL DEFAULT 4.7,
      delivery_time_est TEXT DEFAULT '45 mins',
      discount_percentage INTEGER DEFAULT 15,
      logo_url TEXT
    );

    CREATE TABLE IF NOT EXISTS medicine_catalog (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pharmacy_id INTEGER,
      name TEXT NOT NULL,
      generic_name TEXT,
      dosage TEXT,
      price REAL NOT NULL,
      discounted_price REAL NOT NULL,
      category TEXT,
      prescription_required INTEGER DEFAULT 0,
      stock INTEGER DEFAULT 100,
      image_url TEXT,
      description TEXT,
      FOREIGN KEY (pharmacy_id) REFERENCES pharmacies(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      pharmacy_id INTEGER,
      items TEXT NOT NULL,
      total_amount REAL NOT NULL,
      discount_amount REAL DEFAULT 0,
      delivery_fee REAL DEFAULT 0,
      final_amount REAL NOT NULL,
      status TEXT DEFAULT 'placed',
      delivery_address TEXT NOT NULL,
      payment_method TEXT DEFAULT 'UPI',
      estimated_delivery TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS lab_tests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      test_count INTEGER DEFAULT 1,
      sample_type TEXT DEFAULT 'Blood',
      price REAL NOT NULL,
      discounted_price REAL NOT NULL,
      preparation_info TEXT,
      description TEXT,
      is_popular INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS lab_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      family_member_id INTEGER,
      test_id INTEGER NOT NULL,
      booking_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      home_collection INTEGER DEFAULT 1,
      address TEXT,
      status TEXT DEFAULT 'scheduled',
      report_record_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (test_id) REFERENCES lab_tests(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS risks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      risk_level TEXT NOT NULL,
      score_percentage INTEGER NOT NULL,
      explanation TEXT NOT NULL,
      recommendations TEXT DEFAULT '[]',
      detected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS rewards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      partner_name TEXT NOT NULL,
      partner_category TEXT NOT NULL,
      points_cost INTEGER NOT NULL,
      coupon_code TEXT NOT NULL,
      discount_text TEXT NOT NULL,
      description TEXT,
      expiry_date TEXT,
      image_url TEXT
    );

    CREATE TABLE IF NOT EXISTS user_rewards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      reward_id INTEGER NOT NULL,
      coupon_code TEXT NOT NULL,
      redeemed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (reward_id) REFERENCES rewards(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS challenges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      duration_days INTEGER DEFAULT 7,
      target_value REAL NOT NULL,
      target_unit TEXT NOT NULL,
      reward_points INTEGER NOT NULL,
      participants_count INTEGER DEFAULT 50,
      image_url TEXT
    );

    CREATE TABLE IF NOT EXISTS user_challenges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      challenge_id INTEGER NOT NULL,
      current_progress REAL DEFAULT 0,
      status TEXT DEFAULT 'active',
      joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (challenge_id) REFERENCES challenges(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS community_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      author_name TEXT NOT NULL,
      author_avatar TEXT,
      is_anonymous INTEGER DEFAULT 0,
      category TEXT DEFAULT 'General',
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      likes_count INTEGER DEFAULT 0,
      comments_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS community_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      author_name TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'general',
      is_read INTEGER DEFAULT 0,
      link_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS daily_tips (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      author TEXT DEFAULT 'Wellora Medical Board',
      is_sponsored INTEGER DEFAULT 0,
      sponsor_brand TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS insurance_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      provider_name TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      coverage_amount TEXT NOT NULL,
      annual_premium REAL NOT NULL,
      wellness_discount_percent INTEGER DEFAULT 15,
      key_benefits TEXT DEFAULT '[]',
      eligibility TEXT,
      logo_url TEXT
    );

    CREATE TABLE IF NOT EXISTS government_schemes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      department TEXT NOT NULL,
      coverage_details TEXT NOT NULL,
      eligibility_criteria TEXT DEFAULT '[]',
      documents_required TEXT DEFAULT '[]',
      apply_url TEXT,
      seeded_stats TEXT DEFAULT '{}'
    );

    CREATE TABLE IF NOT EXISTS organizations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      org_type TEXT DEFAULT 'corporate',
      employee_count INTEGER DEFAULT 100,
      contact_email TEXT NOT NULL,
      wellness_score INTEGER DEFAULT 76,
      challenges_active INTEGER DEFAULT 3,
      plan TEXT DEFAULT 'corporate_pro',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      user_name TEXT NOT NULL,
      user_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      category TEXT DEFAULT 'General',
      priority TEXT DEFAULT 'medium',
      status TEXT DEFAULT 'open',
      messages TEXT DEFAULT '[]',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS feedbacks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      user_name TEXT,
      type TEXT DEFAULT 'feature_request',
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT DEFAULT 'General',
      upvotes INTEGER DEFAULT 1,
      status TEXT DEFAULT 'under_review',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contact_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS assistant_conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      member_id INTEGER,
      title TEXT NOT NULL DEFAULT 'New Chat',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS assistant_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      conversation_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      is_emergency INTEGER DEFAULT 0,
      is_fallback INTEGER DEFAULT 0,
      feedback INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (conversation_id) REFERENCES assistant_conversations(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      role TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_daily_tips (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      tip_date TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_rate_limits (
      user_id INTEGER PRIMARY KEY,
      daily_count INTEGER DEFAULT 0,
      reset_date TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS admin_financials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      month TEXT NOT NULL,
      subscription_revenue REAL DEFAULT 0,
      lab_commissions REAL DEFAULT 0,
      pharmacy_commissions REAL DEFAULT 0,
      corporate_revenue REAL DEFAULT 0,
      cloud_cost REAL DEFAULT 0,
      marketing_cost REAL DEFAULT 0,
      salary_cost REAL DEFAULT 0,
      compliance_cost REAL DEFAULT 0,
      support_cost REAL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      action TEXT NOT NULL,
      ip_address TEXT,
      user_agent TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

initDatabase();

// Auto-seed if database has no users (e.g. freshly created in /tmp on Vercel or locally)
try {
  const userCheck = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (!userCheck || userCheck.count === 0) {
    console.log('🌱 Empty database detected. Auto-seeding initial Wellora AI demo data...');
    const seed = require('../seed');
    seed(db);
  }
} catch (seedErr) {
  console.warn('Auto-seed check error:', seedErr.message);
}

module.exports = db;

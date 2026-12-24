-- Wellora AI — Supabase Postgres Schema
-- Paste and run this once in Supabase Dashboard → SQL Editor.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'user',
  phone TEXT,
  age INTEGER,
  gender TEXT,
  blood_group TEXT,
  height_cm DOUBLE PRECISION,
  weight_kg DOUBLE PRECISION,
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
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS family_members (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  relation TEXT NOT NULL,
  age INTEGER,
  gender TEXT,
  blood_group TEXT,
  conditions TEXT DEFAULT '[]',
  allergies TEXT DEFAULT '[]',
  emergency_contact TEXT,
  avatar TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vitals (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  family_member_id INTEGER REFERENCES family_members(id) ON DELETE SET NULL,
  type TEXT NOT NULL,
  value DOUBLE PRECISION NOT NULL,
  value_secondary DOUBLE PRECISION,
  unit TEXT NOT NULL,
  notes TEXT,
  logged_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS medicines (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  family_member_id INTEGER REFERENCES family_members(id) ON DELETE SET NULL,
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
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS medicine_logs (
  id SERIAL PRIMARY KEY,
  medicine_id INTEGER NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  family_member_id INTEGER,
  scheduled_time TEXT NOT NULL,
  status TEXT DEFAULT 'taken',
  logged_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS records (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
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
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS doctors (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  qualification TEXT,
  experience_years INTEGER,
  hospital_name TEXT,
  location TEXT,
  rating DOUBLE PRECISION DEFAULT 4.8,
  review_count INTEGER DEFAULT 120,
  consultation_fee DOUBLE PRECISION DEFAULT 500,
  available_days TEXT DEFAULT '["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]',
  available_slots TEXT DEFAULT '["09:00 AM", "11:00 AM", "02:30 PM", "05:00 PM", "07:00 PM"]',
  image_url TEXT,
  bio TEXT
);

CREATE TABLE IF NOT EXISTS appointments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  family_member_id INTEGER,
  doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  appointment_date TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  type TEXT DEFAULT 'video',
  status TEXT DEFAULT 'upcoming',
  symptoms_reason TEXT,
  meeting_link TEXT,
  prescription_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS doctor_articles (
  id SERIAL PRIMARY KEY,
  doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  snippet TEXT NOT NULL,
  content TEXT NOT NULL,
  read_time TEXT DEFAULT '4 min read',
  published_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pharmacies (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT,
  rating DOUBLE PRECISION DEFAULT 4.7,
  delivery_time_est TEXT DEFAULT '45 mins',
  discount_percentage INTEGER DEFAULT 15,
  logo_url TEXT
);

CREATE TABLE IF NOT EXISTS medicine_catalog (
  id SERIAL PRIMARY KEY,
  pharmacy_id INTEGER REFERENCES pharmacies(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  generic_name TEXT,
  dosage TEXT,
  price DOUBLE PRECISION NOT NULL,
  discounted_price DOUBLE PRECISION NOT NULL,
  category TEXT,
  prescription_required INTEGER DEFAULT 0,
  stock INTEGER DEFAULT 100,
  image_url TEXT,
  description TEXT
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pharmacy_id INTEGER,
  items TEXT NOT NULL,
  total_amount DOUBLE PRECISION NOT NULL,
  discount_amount DOUBLE PRECISION DEFAULT 0,
  delivery_fee DOUBLE PRECISION DEFAULT 0,
  final_amount DOUBLE PRECISION NOT NULL,
  status TEXT DEFAULT 'placed',
  delivery_address TEXT NOT NULL,
  payment_method TEXT DEFAULT 'UPI',
  estimated_delivery TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS lab_tests (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  test_count INTEGER DEFAULT 1,
  sample_type TEXT DEFAULT 'Blood',
  price DOUBLE PRECISION NOT NULL,
  discounted_price DOUBLE PRECISION NOT NULL,
  preparation_info TEXT,
  description TEXT,
  is_popular INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS lab_bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  family_member_id INTEGER,
  test_id INTEGER NOT NULL REFERENCES lab_tests(id) ON DELETE CASCADE,
  booking_date TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  home_collection INTEGER DEFAULT 1,
  address TEXT,
  status TEXT DEFAULT 'scheduled',
  report_record_id INTEGER,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS risks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  risk_level TEXT NOT NULL,
  score_percentage INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  recommendations TEXT DEFAULT '[]',
  detected_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rewards (
  id SERIAL PRIMARY KEY,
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
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reward_id INTEGER NOT NULL REFERENCES rewards(id) ON DELETE CASCADE,
  coupon_code TEXT NOT NULL,
  redeemed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS challenges (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  duration_days INTEGER DEFAULT 7,
  target_value DOUBLE PRECISION NOT NULL,
  target_unit TEXT NOT NULL,
  reward_points INTEGER NOT NULL,
  participants_count INTEGER DEFAULT 50,
  image_url TEXT
);

CREATE TABLE IF NOT EXISTS user_challenges (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_id INTEGER NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  current_progress DOUBLE PRECISION DEFAULT 0,
  status TEXT DEFAULT 'active',
  joined_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS community_posts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  author_avatar TEXT,
  is_anonymous INTEGER DEFAULT 0,
  category TEXT DEFAULT 'General',
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS community_comments (
  id SERIAL PRIMARY KEY,
  post_id INTEGER NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'general',
  is_read INTEGER DEFAULT 0,
  link_url TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS daily_tips (
  id SERIAL PRIMARY KEY,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  author TEXT DEFAULT 'Wellora Medical Board',
  is_sponsored INTEGER DEFAULT 0,
  sponsor_brand TEXT,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS insurance_plans (
  id SERIAL PRIMARY KEY,
  provider_name TEXT NOT NULL,
  plan_name TEXT NOT NULL,
  coverage_amount TEXT NOT NULL,
  annual_premium DOUBLE PRECISION NOT NULL,
  wellness_discount_percent INTEGER DEFAULT 15,
  key_benefits TEXT DEFAULT '[]',
  eligibility TEXT,
  logo_url TEXT
);

CREATE TABLE IF NOT EXISTS government_schemes (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  coverage_details TEXT NOT NULL,
  eligibility_criteria TEXT DEFAULT '[]',
  documents_required TEXT DEFAULT '[]',
  apply_url TEXT,
  seeded_stats TEXT DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS organizations (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  org_type TEXT DEFAULT 'corporate',
  employee_count INTEGER DEFAULT 100,
  contact_email TEXT NOT NULL,
  wellness_score INTEGER DEFAULT 76,
  challenges_active INTEGER DEFAULT 3,
  plan TEXT DEFAULT 'corporate_pro',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tickets (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  user_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  category TEXT DEFAULT 'General',
  priority TEXT DEFAULT 'medium',
  status TEXT DEFAULT 'open',
  messages TEXT DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS feedbacks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER,
  user_name TEXT,
  type TEXT DEFAULT 'feature_request',
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT DEFAULT 'General',
  upvotes INTEGER DEFAULT 1,
  status TEXT DEFAULT 'under_review',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contact_inquiries (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assistant_conversations (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  member_id INTEGER,
  title TEXT NOT NULL DEFAULT 'New Chat',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assistant_messages (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES assistant_conversations(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  is_emergency INTEGER DEFAULT 0,
  is_fallback INTEGER DEFAULT 0,
  feedback INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ai_daily_tips (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tip_date TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ai_rate_limits (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  daily_count INTEGER DEFAULT 0,
  reset_date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_financials (
  id SERIAL PRIMARY KEY,
  month TEXT NOT NULL,
  subscription_revenue DOUBLE PRECISION DEFAULT 0,
  lab_commissions DOUBLE PRECISION DEFAULT 0,
  pharmacy_commissions DOUBLE PRECISION DEFAULT 0,
  corporate_revenue DOUBLE PRECISION DEFAULT 0,
  cloud_cost DOUBLE PRECISION DEFAULT 0,
  marketing_cost DOUBLE PRECISION DEFAULT 0,
  salary_cost DOUBLE PRECISION DEFAULT 0,
  compliance_cost DOUBLE PRECISION DEFAULT 0,
  support_cost DOUBLE PRECISION DEFAULT 0
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  timestamp TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

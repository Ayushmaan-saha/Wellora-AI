# 🌿 Wellora AI — AI-Powered Personal Health & Well-Being Assistant

> **"Your Health, Our Priority"**  
> *TRACK · REMIND · CARE · TOGETHER*

[![React 19](https://img.shields.io/badge/React-19.2-61DAFB?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.3-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Express 5](https://img.shields.io/badge/Express-5.2-000000?logo=express)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3.0-003B57?logo=sqlite)](https://sqlite.org/)
[![License: ISC](https://img.shields.io/badge/License-ISC-green.svg)](https://opensource.org/licenses/ISC)

---

## 🌟 Brand Slogans
- *"Smarter Health, Happier Tomorrows"*
- *"Better Habits, Brighter Tomorrows"*
- *"Healthier Individuals, Happier Families"*
- *"Healthy People, Stronger Communities"*
- *"Good Health Creates Greater Possibilities"*

---

## 🚀 Quick Start (One Command Setup)

Clone or open the repository, then run:

```bash
# 1. Install dependencies
npm install && npm install --prefix client

# 2. Seed database with rich demo data
npm run seed

# 3. Start development server (API + Client concurrently)
npm run dev
```

The application will launch on:
- **Frontend Web App**: `http://localhost:5173`
- **Backend REST API**: `http://localhost:5000`

---

## ⚡ Vercel Deployment (1-Click Ready)

The project includes built-in Vercel configuration (`vercel.json`), serverless API bridges (`/api`), and serverless SQLite handling (`/tmp` persistence with automatic demo seeding on cold-start).

### Steps to Deploy:
1. **Push to GitHub / GitLab / Bitbucket** or deploy directly with the [Vercel CLI](https://vercel.com/cli):
   ```bash
   vercel
   ```
2. **Settings in Vercel Dashboard** (auto-detected via `vercel.json`):
   - **Root Directory**: `./` (default)
   - **Framework Preset**: `Other` or `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. **Environment Variables** (add under Project Settings → Environment Variables):
   - `JWT_SECRET`: `wellora_ultra_secure_jwt_secret_token_2026`
   - `GEMINI_API_KEY`: *(Optional)* Your Google Gemini API Key
   - `NODE_ENV`: `production`
4. Click **Deploy**! Everything (frontend SPA routing, API routes, and database seeding) works out of the box.

---

## 🔑 Demo Credentials

Fast 1-click demo logins are available directly on the **[Sign In](/login)** page:

| Role | Email | Password | Key Permissions & Features |
|---|---|---|---|
| **Standard User** | `aditya@wellora.ai` | `password123` | Full health tracking, AI assistant, records vault, medicine reminders, symptom checker, pharmacy store, rewards |
| **Platform Admin** | `admin@wellora.ai` | `admin123` | Full admin suite: revenue analytics, partner catalog, doctor directory, user management, costs breakdown |
| **Doctor / Provider** | `doctor.mehta@wellora.ai` | `doctor123` | Telehealth schedule, patient consultation notes, verified medical articles |
| **Corporate HR Admin**| `hr@techcorp.com` | `org123` | Aggregate employee health scores, department wellness challenges, corporate invoices |

---

## 🛠️ Tech Stack & Architecture

- **Frontend**:
  - React 19 + Vite 8
  - Tailwind CSS 4 with signature brand palette (`#0F9D8A` Teal, soft pastels)
  - React Router 7 for declarative protected client-side routing
  - Lucide React icons & Recharts for interactive clinical and wellness charts
  - Framer Motion & Canvas Confetti for gamification rewards
  - Web Speech API for voice-driven health assistant interaction
  - PWA manifest (`manifest.json`) for mobile-first installation
- **Backend**:
  - Node.js + Express 5 with RESTful modular routing
  - `better-sqlite3` embedded high-performance relational database with 30 schema tables
  - JWT authentication with `bcryptjs` password hashing and role-based middleware (`user`, `doctor`, `org_admin`, `admin`)
  - `node-cron` background scheduler for automated medicine dosage & refill notifications
- **AI Health Engine**:
  - Google Gemini API integration with intelligent clinical fallback rule engine
  - Multilingual health advice (English + Hindi)
  - Immediate emergency keyword triage (flags critical symptoms for 112/108 escalation)

---

## 🧭 Application Modules & Page Directory

### 🌐 Public Pages
1. **Landing / Home Page (`/`)**: Hero section, animated dashboard preview, value propositions, customer segments, 4-step workflow, doctor/lab partners, pricing comparison, testimonials, and FAQ accordion.
2. **About Page (`/about`)**: Company vision, core values, clinical board advisory, and partner network.
3. **Contact Page (`/contact`)**: Interactive support and contact message form saving directly to the database.
4. **Data Security Page (`/security`)**: Explains AES-256 encryption, HIPAA/GDPR principles, and consent models.
5. **Privacy Policy (`/privacy`)** & **Terms of Service (`/terms`)**: Transparent legal and data usage terms.
6. **Authentication (`/login`, `/signup`)**: 3-step personalized onboarding with age, conditions, and wellness goals.

### 📱 Core User Application (`/app`)
- **4.1 Dashboard (`/app/dashboard`)**: Dynamic greeting, circular Health Score (0–100), daily vitals trackers (steps, water, sleep, calories), today's medicines checklist, upcoming consultations, streak counter, and AI daily tip.
- **4.2 AI Health Assistant (`/app/ai-assistant`)**: Conversational AI assistant with voice input, suggested prompts, multilingual language switch (EN/HI), profile vitals context, and emergency medical triage.
- **4.3 Health Records Vault (`/app/records`)**: Encrypted document vault with category tagging (Prescription, Lab Report, Scan), search & filter, diagnostic lab auto-sync, and medical timeline.
- **4.4 Medicine Management (`/app/medicines`)**: Add medications with dosage and frequency, mark as taken/pending, view adherence rates, low-stock alerts, and integrated Pharmacy Marketplace with cart & checkout.
- **4.5 Health Tracking & Wearables (`/app/tracking`)**: Log and visualize BP, blood sugar, weight, BMI auto-calculation, heart rate, and 1-click simulated sync with Apple Health / Fitbit / Garmin devices.
- **4.6 Early Risk Detection (`/app/risks`)**: Rule-based AI biomarker risk engine and interactive Symptom Checker offering clinical triage, red flag alerts, and next step guidance.
- **4.7 Family Health Management (`/app/family`)**: Add dependent profiles (Child, Elderly Parent, Spouse) and switch views dynamically with isolated records and reminders.
- **4.8 Customer Lifestyle Modes (`/app/modes`)**: Switch between Student, Working Professional, Elderly (high contrast & large font), Chronic Care, Fitness Enthusiast, and Preventive Care modes.
- **4.9 Doctors & Telehealth (`/app/doctors`)**: Directory of verified physicians with filters by specialty, simulated instant video consultation room, and verified health articles.
- **4.10 Diagnostic Labs (`/app/labs`)**: Browse specialized test packages (Full Body, Cardiac, Thyroid, Diabetes) and book home sample collections with phlebotomist dispatch.
- **4.11 Gamification & Rewards (`/app/rewards`)**: Earn points for logging vitals and taking medications; unlock achievement badges and redeem real partner discounts.
- **4.12 Community & Challenges (`/app/community`)**: Join step & hydration challenges, view community leaderboard, create posts (with optional anonymity), and discuss wellness tips.
- **4.13 Notifications Center (`/app/notifications`)**: Real-time push notification center with granular preferences for email, push, and in-app alerts.
- **4.14 Insurance & Government Schemes (`/app/insurance`)**: Compare wellness-discounted insurance plans and check eligibility for **Ayushman Bharat PM-JAY** with an interactive assessment form.
- **4.15 Corporate Wellness (`/app/corporate`)**: Corporate dashboard featuring anonymized team health metrics, department challenges, and employee invitations.
- **4.16 Support & Feature Voting (`/app/support`)**: Help center FAQ, support ticket submission, and community-driven feature request voting board.
- **4.17 Subscriptions & Payments (`/app/subscription`)**: Tier comparison (Free, Individual, Family, Corporate) with mock Razorpay/Stripe checkout modal and instant plan activation.
- **4.18 Printable Health Passport (`/app/report`)**: Generate a clean, comprehensive PDF-ready clinical summary of vitals, medications, and risk alerts to share with physicians.
- **4.19 Settings & Privacy (`/app/settings`)**: Profile editor, theme toggle, two-factor authentication, GDPR data export (JSON), and audit trail logs.

### 🛡️ Platform Admin Panel (`/admin`)
- Real-time KPI counters (Total Users, Active Subscribers, Appointments, Orders, Doctors).
- Monthly Revenue vs. Cost breakdown with net profit margin charts.
- Partner management, verified doctor directory additions, and community moderation.

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env`:

```env
PORT=5000
JWT_SECRET=wellora_ultra_secure_jwt_secret_token_2026
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
```

*(Note: If `GEMINI_API_KEY` is not provided, the built-in rule-based clinical health engine will automatically handle all medical queries with 100% functionality).*

---

## ⚠️ Medical Disclaimer

> **Wellora AI provides general wellness information and is not a substitute for professional medical advice, diagnosis, or treatment. In case of acute discomfort or medical emergencies, call emergency medical services (112 / 108 / 911) or consult a licensed physician immediately.**

---

*Built with ❤️ by the Wellora AI Team*

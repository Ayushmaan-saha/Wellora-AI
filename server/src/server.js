require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const cron = require('node-cron');
const db = require('./config/db');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const vitalsRoutes = require('./routes/vitalsRoutes');
const medicineRoutes = require('./routes/medicineRoutes');
const recordRoutes = require('./routes/recordRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const pharmacyRoutes = require('./routes/pharmacyRoutes');
const labRoutes = require('./routes/labRoutes');
const riskRoutes = require('./routes/riskRoutes');
const rewardRoutes = require('./routes/rewardRoutes');
const communityRoutes = require('./routes/communityRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const insuranceRoutes = require('./routes/insuranceRoutes');
const orgRoutes = require('./routes/orgRoutes');
const supportRoutes = require('./routes/supportRoutes');
const aiRoutes = require('./routes/aiRoutes');
const assistantRoutes = require('./routes/assistantRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// URL Normalizer: handles cases where Vercel rewrites mutate or strip req.url
app.use((req, res, next) => {
  const original = req.headers['x-matched-path'] || req.headers['x-vercel-matched-path'] || req.originalUrl;
  if (original && original.startsWith('/api') && (req.url === '/' || req.url === '/api' || req.url === '/api/index' || req.url === '/api/index.js')) {
    req.url = original;
  }
  next();
});

// Request Logger
app.use((req, res, next) => {
  if (!req.url.startsWith('/api/ai/chat')) {
    console.log(`[${new Date().toISOString().substring(11, 19)}] ${req.method} ${req.url}`);
  }
  next();
});

// API Routes Mounting
const registerApiRoutes = (prefix = '/api') => {
  app.use(`${prefix}/auth`, authRoutes);
  app.use(`${prefix}/user`, userRoutes);
  app.use(`${prefix}/vitals`, vitalsRoutes);
  app.use(`${prefix}/medicines`, medicineRoutes);
  app.use(`${prefix}/records`, recordRoutes);
  app.use(`${prefix}/doctors`, doctorRoutes);
  app.use(`${prefix}/pharmacy`, pharmacyRoutes);
  app.use(`${prefix}/labs`, labRoutes);
  app.use(`${prefix}/risks`, riskRoutes);
  app.use(`${prefix}/rewards`, rewardRoutes);
  app.use(`${prefix}/community`, communityRoutes);
  app.use(`${prefix}/notifications`, notificationRoutes);
  app.use(`${prefix}/insurance`, insuranceRoutes);
  app.use(`${prefix}/organizations`, orgRoutes);
  app.use(`${prefix}/support`, supportRoutes);
  app.use(`${prefix}/ai`, aiRoutes);            // legacy AI routes (kept for backwards compat)
  app.use(`${prefix}/assistant`, assistantRoutes); // new Gemini-powered assistant
  app.use(`${prefix}/admin`, adminRoutes);
};

registerApiRoutes('/api');

// Health Check API
const healthHandler = async (req, res) => {
  let dbStatus = db.isSupabase ? 'supabase-https' : db.isPostgres ? 'postgres' : 'sqlite';
  if (db.isSupabase) {
    try {
      const { error } = await db.supabase.from('users').select('id', { count: 'exact', head: true });
      if (error) {
        dbStatus = (error.code === 'PGRST205' || error.code === '42P01')
          ? 'supabase-https (schema missing)'
          : `supabase_error: ${error.message}`;
      }
    } catch (err) {
      dbStatus = `supabase_error: ${err.message}`;
    }
  } else if (db.isPostgres) {
    try {
      await db.query('SELECT 1');
    } catch (err) {
      dbStatus = `postgres_error: ${err.message}`;
    }
  }
  res.json({
    status: 'online',
    appName: 'Wellora AI',
    version: '1.0.0',
    tagline: 'Your Health, Our Priority',
    database: dbStatus,
    timestamp: new Date().toISOString(),
    environment: process.env.VERCEL ? 'vercel-serverless' : 'standalone-node'
  });
};
app.get('/api/health', healthHandler);
app.get('/health', healthHandler);

// Serve Client Static Files & Cron only in Standalone Node Environment (not Vercel)
if (!process.env.VERCEL) {
  const fs = require('fs');
  const clientDistPath = fs.existsSync(path.join(__dirname, '../../dist'))
    ? path.join(__dirname, '../../dist')
    : path.join(__dirname, '../../client/dist');

  app.use(express.static(clientDistPath));
  app.use((req, res, next) => {
    if (req.url.startsWith('/api/')) return next();
    const indexHtml = path.join(clientDistPath, 'index.html');
    res.sendFile(indexHtml, (err) => {
      if (err) {
        res.status(200).send('Wellora AI Backend API is active. Run Vite dev server for frontend.');
      }
    });
  });

  // Scheduled Background Cron (Medicine reminders & refill checks every hour)
  cron.schedule('0 * * * *', async () => {
    try {
      if (db.isSupabase) {
        const { data: meds, error } = await db.supabase
          .from('medicines')
          .select('user_id, name, stock_remaining, low_stock_threshold')
          .eq('is_active', 1);
        if (error) throw error;
        const lowStockMeds = (meds || []).filter(m => m.stock_remaining <= m.low_stock_threshold);
        if (lowStockMeds.length > 0) {
          const rows = lowStockMeds.map(m => ({
            user_id: m.user_id,
            title: 'Automatic Refill Reminder',
            message: `Your stock of ${m.name} is running low (${m.stock_remaining} left). Order refill now.`,
            type: 'medicine_reminder',
            link_url: '/app/medicines'
          }));
          const { error: insertErr } = await db.supabase.from('notifications').insert(rows);
          if (insertErr) throw insertErr;
        }
      } else {
        const lowStockMeds = await db.prepare('SELECT user_id, name, stock_remaining FROM medicines WHERE is_active = 1 AND stock_remaining <= low_stock_threshold').all();
        for (const m of lowStockMeds) {
          await db.prepare(`
            INSERT INTO notifications (user_id, title, message, type, link_url)
            VALUES (?, 'Automatic Refill Reminder', ?, 'medicine_reminder', '/app/medicines')
          `).run(m.user_id, `Your stock of ${m.name} is running low (${m.stock_remaining} left). Order refill now.`);
        }
      }
    } catch (e) {
      console.error('Background cron error:', e.message);
    }
  });
}

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ success: false, message: 'Internal server error occurred.' });
});

// Only start listening when running locally (not on Vercel serverless)
if (!process.env.VERCEL) {
  (async () => {
    try {
      await db.ready;
    } catch (err) {
      console.error('Database startup warning:', err.message);
    }
    app.listen(PORT, () => {
      console.log(`===============================================`);
      console.log(`🚀 Wellora AI Server running on http://localhost:${PORT}`);
      console.log(`🌿 Tagline: "Your Health, Our Priority"`);
      console.log(`⚡ Sub-tagline: "TRACK · REMIND · CARE · TOGETHER"`);
      console.log(`===============================================`);
    });
  })();
}

// Export for Vercel serverless functions
module.exports = app;

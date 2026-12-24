import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Activity, Pill, Heart, Droplets, Moon, Footprints, Flame,
  CheckCircle2, AlertTriangle, Calendar, Plus, Bot, Sparkles,
  ArrowRight, ShieldCheck, RefreshCw, ChevronRight, Trophy,
  Stethoscope, Clock, Zap
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';

export default function DashboardPage() {
  const { user, authFetch, activeProfile } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [medicines, setMedicines] = useState([]);
  const [todayLogs, setTodayLogs] = useState([]);
  const [vitalsSummary, setVitalsSummary] = useState([]);
  const [vitalsHistory, setVitalsHistory] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [risks, setRisks] = useState([]);
  const [dailyTip, setDailyTip] = useState(null);
  const [waterIntake, setWaterIntake] = useState(2750);
  const [syncingWearable, setSyncingWearable] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [activeProfile]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const famQuery = activeProfile ? `?family_member_id=${activeProfile.id}` : '';

      const [medRes, vitalsRes, aptRes, riskRes, notifRes] = await Promise.all([
        authFetch(`/api/medicines${famQuery}`),
        authFetch(`/api/vitals${famQuery}`),
        authFetch('/api/doctors/appointments'),
        authFetch('/api/risks'),
        authFetch('/api/notifications')
      ]);

      const medData = await medRes.json();
      const vitalsData = await vitalsRes.json();
      const aptData = await aptRes.json();
      const riskData = await riskRes.json();
      const notifData = await notifRes.json();

      if (medData.success) {
        setMedicines(medData.medicines || []);
        setTodayLogs(medData.todayLogs || []);
      }
      if (vitalsData.success) {
        setVitalsSummary(vitalsData.summary || []);
        setVitalsHistory(vitalsData.vitals || []);
      }
      if (aptData.success) {
        setAppointments(aptData.appointments || []);
      }
      if (riskData.success) {
        setRisks(riskData.risks || []);
      }
      if (notifData.success && notifData.dailyTips?.length) {
        setDailyTip(notifData.dailyTips[0]);
      }
    } catch (err) {
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkTaken = async (medId, time) => {
    try {
      const res = await authFetch(`/api/medicines/${medId}/log`, {
        method: 'POST',
        body: JSON.stringify({
          scheduled_time: time,
          status: 'taken',
          family_member_id: activeProfile?.id
        })
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Dose Logged', message: data.message, type: 'success' });
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickWater = async () => {
    const newTotal = waterIntake + 250;
    setWaterIntake(newTotal);
    try {
      await authFetch('/api/vitals', {
        method: 'POST',
        body: JSON.stringify({
          type: 'water',
          value: newTotal,
          unit: 'ml',
          notes: 'Quick +250ml log from dashboard'
        })
      });
      addToast({ title: 'Hydration Logged! 💧', message: '+250ml added. Total: ' + newTotal + ' ml', type: 'success' });
    } catch (e) {}
  };

  const handleSyncWearable = async () => {
    setSyncingWearable(true);
    try {
      const res = await authFetch('/api/vitals/sync-wearable', {
        method: 'POST',
        body: JSON.stringify({ device: 'Smart Watch' })
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Wearable Synced', message: data.message, type: 'success' });
        fetchDashboardData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSyncingWearable(false);
    }
  };

  // Sample chart weekly data
  const chartData = [
    { day: 'Mon', bp: 128, steps: 7400, sugar: 108 },
    { day: 'Tue', bp: 126, steps: 8600, sugar: 105 },
    { day: 'Wed', bp: 124, steps: 9200, sugar: 102 },
    { day: 'Thu', bp: 122, steps: 10400, sugar: 99 },
    { day: 'Fri', bp: 125, steps: 8900, sugar: 104 },
    { day: 'Sat', bp: 121, steps: 11200, sugar: 98 },
    { day: 'Sun', bp: 120, steps: 9850, sugar: 95 },
  ];

  const displayName = activeProfile ? activeProfile.name : (user?.name || 'Rahul Sharma');
  const healthScore = user?.health_score || 86;

  return (
    <div className="space-y-6">
      {/* Top Banner: Greeting & Daily AI Tip */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* User Greeting & Health Score Ring */}
        <div className="lg:col-span-2 h-full p-6 rounded-3xl bg-gradient-to-r from-primary-700 via-primary-600 to-secondary-600 text-white shadow-xl shadow-primary-600/15 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-2 z-10 text-center sm:text-left min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-medium tracking-wide text-white border border-white/20">
              <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Smarter Health, Happier Tomorrows</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display tracking-tight leading-tight">
              Good Morning, {displayName}!
            </h1>
            <p className="text-sm text-emerald-100 max-w-md leading-relaxed font-normal">
              Your resting heart rate is stable at <strong className="font-semibold tabular-nums">69 bpm</strong> and 7-day systolic BP trends show a <strong className="font-semibold tabular-nums">6% improvement</strong>.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2 justify-center sm:justify-start">
              <button
                onClick={handleSyncWearable}
                disabled={syncingWearable}
                className="px-3.5 py-1.5 rounded-xl bg-white text-primary-700 hover:bg-slate-100 font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingWearable ? 'animate-spin' : ''}`} />
                <span>{syncingWearable ? 'Syncing...' : 'Sync Smart Watch'}</span>
              </button>
              <Link
                to="/app/tracking"
                className="px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs transition-colors flex items-center gap-1"
              >
                <span>Log Vitals</span>
                <Plus className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Health Score Gauge (Radial 0-100) */}
          <div className="z-10 flex flex-col items-center justify-center p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex-shrink-0 w-36 h-36">
            <div className="relative flex items-center justify-center">
              <div className="text-3xl font-semibold tabular-nums tracking-tight">{healthScore}</div>
              <span className="text-xs text-emerald-200 absolute -bottom-4 font-medium tabular-nums">/ 100</span>
            </div>
            <div className="text-xs font-medium text-emerald-300 mt-4 tracking-wide">
              Health Score
            </div>
          </div>

          {/* Subtle Background Glow Shape */}
          <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        </div>

        {/* Daily Health Tip Card */}
        <div className="h-full p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium tracking-wide text-primary-600 dark:text-primary-400 flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">AI Daily Wellness Tip</span>
              </span>
              {dailyTip?.is_sponsored ? (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-medium flex-shrink-0">
                  Sponsored · {dailyTip.sponsor_brand}
                </span>
              ) : null}
            </div>
            <h3 className="font-medium text-base text-slate-900 dark:text-white tracking-tight leading-snug">
              {dailyTip?.title || 'The 30-Minute Post-Meal Walk Protocol'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-4 font-normal">
              {dailyTip?.content || 'Taking a light 15 to 30-minute stroll after your largest meal blunts post-prandial blood glucose spikes by up to 34% and improves gastric motility.'}
            </p>
          </div>

          <Link
            to="/app/ai-assistant"
            className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1 pt-3 border-t border-slate-100 dark:border-slate-800"
          >
            <span>Ask Wellora AI about this</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* VITALS QUICK WIDGETS STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-stretch">
        {/* Steps */}
        <div className="h-full flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm gap-2">
          <div className="flex items-center justify-between gap-2 text-slate-500">
            <Footprints className="w-4 h-4 text-emerald-500 flex-shrink-0" />
            <span className="text-xs font-medium text-emerald-600 truncate">98% Goal</span>
          </div>
          <div>
            <div className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-white">9,850</div>
            <div className="text-xs text-slate-500 mt-1">Target: 10,000 steps</div>
          </div>
        </div>

        {/* Blood Pressure */}
        <div className="h-full flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm gap-2">
          <div className="flex items-center justify-between gap-2 text-slate-500">
            <Heart className="w-4 h-4 text-rose-500 flex-shrink-0" />
            <span className="text-xs font-medium text-emerald-600 truncate">Normal</span>
          </div>
          <div>
            <div className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-white">120/78 <span className="text-xs font-normal text-slate-400">mmHg</span></div>
            <div className="text-xs text-slate-500 mt-1">Last: Today 8:00 AM</div>
          </div>
        </div>

        {/* Blood Sugar */}
        <div className="h-full flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm gap-2">
          <div className="flex items-center justify-between gap-2 text-slate-500">
            <Activity className="w-4 h-4 text-blue-500 flex-shrink-0" />
            <span className="text-xs font-medium text-emerald-600 truncate">Fasting</span>
          </div>
          <div>
            <div className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-white">95 <span className="text-xs font-normal text-slate-400">mg/dL</span></div>
            <div className="text-xs text-slate-500 mt-1">Optimal glycemic range</div>
          </div>
        </div>

        {/* Water Intake with +250ml logger */}
        <div className="h-full flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm gap-2">
          <div className="flex items-center justify-between gap-2 text-slate-500">
            <Droplets className="w-4 h-4 text-sky-500 flex-shrink-0" />
            <button
              onClick={handleQuickWater}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded-lg hover:bg-sky-100 flex-shrink-0"
            >
              +250ml
            </button>
          </div>
          <div>
            <div className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-white">{waterIntake} <span className="text-xs font-normal text-slate-400">ml</span></div>
            <div className="text-xs text-slate-500 mt-1">Goal: 3,000 ml</div>
          </div>
        </div>

        {/* Sleep */}
        <div className="h-full flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm gap-2">
          <div className="flex items-center justify-between gap-2 text-slate-500">
            <Moon className="w-4 h-4 text-indigo-500 flex-shrink-0" />
            <span className="text-xs font-medium text-indigo-600 truncate">88% Score</span>
          </div>
          <div>
            <div className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-white">7.6 <span className="text-xs font-normal text-slate-400">hrs</span></div>
            <div className="text-xs text-slate-500 mt-1">Deep Sleep: 2.1 hrs</div>
          </div>
        </div>

        {/* Calories */}
        <div className="h-full flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm gap-2">
          <div className="flex items-center justify-between gap-2 text-slate-500">
            <Flame className="w-4 h-4 text-orange-500 flex-shrink-0" />
            <span className="text-xs font-medium text-orange-600 truncate">Burned</span>
          </div>
          <div>
            <div className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-white">2,090 <span className="text-xs font-normal text-slate-400">kcal</span></div>
            <div className="text-xs text-slate-500 mt-1">Activity + BMR</div>
          </div>
        </div>
      </div>

      {/* TWO COLUMN SECTION: TODAY'S MEDICINES & WEEKLY TRENDS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Today's Medicine Checklist */}
        <div className="h-full flex flex-col p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Pill className="w-5 h-5 text-primary-600 flex-shrink-0" />
              <h3 className="font-semibold text-base tracking-tight text-slate-900 dark:text-white truncate">Today's Medicines</h3>
            </div>
            <Link to="/app/medicines" className="text-xs font-medium text-primary-600 hover:underline flex-shrink-0">
              Manage
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {medicines.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                No active medicines scheduled for this profile.
              </div>
            ) : (
              medicines.map((med) => {
                const timings = med.timings || ['08:00 AM'];
                return (
                  <div
                    key={med.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="font-medium text-sm text-slate-800 dark:text-white flex items-center gap-1.5 min-w-0">
                        <span className="truncate">{med.name}</span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] font-medium text-slate-600 dark:text-slate-300 flex-shrink-0">
                          {med.dosage}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-2 truncate">
                        <Clock className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{timings.join(', ')}</span>
                        <span>·</span>
                        <span className="capitalize truncate">{med.food_relation?.replace('_', ' ')}</span>
                      </div>
                      {med.is_low_stock && (
                        <div className="text-xs font-medium text-rose-500">
                          Low Stock ({med.stock_remaining} left) — Refill needed
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleMarkTaken(med.id, timings[0])}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs shadow-sm transition-all hover:scale-105 flex items-center gap-1 flex-shrink-0"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Taken</span>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Weekly Vitals Trend Area Chart (Recharts) */}
        <div className="lg:col-span-2 h-full flex flex-col p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-semibold text-base tracking-tight text-slate-900 dark:text-white truncate">Weekly Health Trends</h3>
              <p className="text-xs text-slate-500 mt-0.5">Systolic Blood Pressure & Daily Step Counts</p>
            </div>
            <Link to="/app/tracking" className="text-xs font-medium text-primary-600 hover:underline flex-shrink-0">
              Full Analytics
            </Link>
          </div>

          <div className="h-60 w-full flex-1 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorBp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F9D8A" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0F9D8A" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis domain={[100, 140]} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="bp" stroke="#0F9D8A" strokeWidth={3} fillOpacity={1} fill="url(#colorBp)" name="Systolic BP (mmHg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* UPCOMING APPOINTMENTS & EARLY RISKS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Upcoming Appointments */}
        <div className="h-full flex flex-col p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Calendar className="w-5 h-5 text-secondary-600 flex-shrink-0" />
              <h3 className="font-semibold text-base tracking-tight text-slate-900 dark:text-white truncate">Upcoming Appointments</h3>
            </div>
            <Link to="/app/doctors" className="text-xs font-medium text-secondary-600 hover:underline flex-shrink-0">
              Book Doctor
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {appointments.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-400">
                No upcoming doctor appointments scheduled.
              </div>
            ) : (
              appointments.slice(0, 2).map((apt) => (
                <div
                  key={apt.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={apt.doctor_image || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=100'} alt={apt.doctor_name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="font-medium text-sm text-slate-800 dark:text-white truncate">{apt.doctor_name}</div>
                      <div className="text-xs text-slate-500 truncate">{apt.specialty} · {apt.hospital_name}</div>
                      <div className="text-xs font-medium text-primary-600 mt-0.5 tabular-nums truncate">
                        {apt.appointment_date} at {apt.time_slot} ({apt.type.toUpperCase()})
                      </div>
                    </div>
                  </div>

                  {apt.type === 'video' ? (
                    <Link
                      to="/app/doctors"
                      className="px-3.5 py-1.5 rounded-xl bg-secondary-600 hover:bg-secondary-700 text-white font-medium text-xs shadow transition-all hover:scale-105 flex-shrink-0"
                    >
                      Join Room
                    </Link>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Early Risk Anomaly Alert Card */}
        <div className="h-full flex flex-col p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
              <h3 className="font-semibold text-base tracking-tight text-slate-900 dark:text-white truncate">Early Risk Screening</h3>
            </div>
            <Link to="/app/risks" className="text-xs font-medium text-amber-600 hover:underline flex-shrink-0">
              Symptom Checker
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {risks.slice(0, 2).map((r) => (
              <div
                key={r.id}
                className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm text-amber-900 dark:text-amber-200 truncate">{r.title}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-100 flex-shrink-0">
                    {r.risk_level} Risk
                  </span>
                </div>
                <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                  {r.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

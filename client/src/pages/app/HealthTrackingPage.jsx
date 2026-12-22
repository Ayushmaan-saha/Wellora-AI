import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Activity, Heart, Droplets, Moon, Footprints, Flame, Plus,
  RefreshCw, TrendingUp, Sparkles, Smartphone, Watch, Award,
  Scale, Smile, X, CheckCircle2, ChevronRight
} from 'lucide-react';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';

export default function HealthTrackingPage() {
  const { authFetch, activeProfile, user } = useAuth();
  const { addToast } = useNotification();

  const [activeMetric, setActiveMetric] = useState('bp'); // 'bp' | 'blood_sugar' | 'steps' | 'water' | 'sleep' | 'heart_rate' | 'weight' | 'mood'
  const [vitals, setVitals] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  // Log Modal
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [wearableModalOpen, setWearableModalOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [newLog, setNewLog] = useState({
    type: 'bp',
    value: '',
    value_secondary: '',
    unit: 'mmHg',
    notes: ''
  });

  const metrics = [
    { id: 'bp', label: 'Blood Pressure', unit: 'mmHg', icon: Heart, color: '#0F9D8A', target: '< 120/80' },
    { id: 'blood_sugar', label: 'Blood Glucose', unit: 'mg/dL', icon: Activity, color: '#0284C7', target: '70-99 Fasting' },
    { id: 'steps', label: 'Daily Steps', unit: 'steps', icon: Footprints, color: '#10B981', target: '10,000 steps' },
    { id: 'water', label: 'Hydration', unit: 'ml', icon: Droplets, color: '#38BDF8', target: '3,000 ml' },
    { id: 'sleep', label: 'Sleep Rest', unit: 'hrs', icon: Moon, color: '#8B5CF6', target: '8.0 hrs' },
    { id: 'heart_rate', label: 'Heart Rate', unit: 'bpm', icon: Heart, color: '#F43F5E', target: '60-80 bpm' },
    { id: 'weight', label: 'Weight & BMI', unit: 'kg', icon: Scale, color: '#F59E0B', target: 'BMI 18.5-24.9' },
    { id: 'mood', label: 'Mood Score', unit: 'pts', icon: Smile, color: '#EC4899', target: '5 / 5 Zen' }
  ];

  useEffect(() => {
    fetchVitals();
  }, [activeProfile, activeMetric]);

  const fetchVitals = async () => {
    try {
      setLoading(true);
      const famQuery = activeProfile ? `&family_member_id=${activeProfile.id}` : '';
      const res = await authFetch(`/api/vitals?type=${activeMetric}${famQuery}&limit=30`);
      const data = await res.json();
      if (data.success) {
        setVitals(data.vitals || []);
        setSummary(data.summary || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/vitals', {
        method: 'POST',
        body: JSON.stringify({
          ...newLog,
          family_member_id: activeProfile?.id
        })
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Logged Vital! 📈', message: data.message, type: 'success' });
        setLogModalOpen(false);
        setNewLog({ type: activeMetric, value: '', value_secondary: '', unit: '', notes: '' });
        fetchVitals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSyncDevice = async (device) => {
    setSyncing(true);
    try {
      const res = await authFetch('/api/vitals/sync-wearable', {
        method: 'POST',
        body: JSON.stringify({ device })
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Device Synced! ⌚', message: data.message, type: 'success' });
        setWearableModalOpen(false);
        fetchVitals();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSyncing(false);
    }
  };

  // Format chart data
  const chartData = vitals.map(v => ({
    date: v.logged_at ? v.logged_at.substring(5, 10) : 'Today',
    value: v.value,
    secondary: v.value_secondary || null
  }));

  const activeMetricObj = metrics.find(m => m.id === activeMetric) || metrics[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-primary-600" />
            <span>Health & Vitals Tracking</span>
          </h1>
          <p className="text-xs text-slate-500">
            Real-time biomarker monitoring with wearable device sync and clinical target zones.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setWearableModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Watch className="w-4 h-4 text-emerald-500" />
            <span>Connect Wearable</span>
          </button>

          <button
            onClick={() => {
              setNewLog(prev => ({ ...prev, type: activeMetric, unit: activeMetricObj.unit }));
              setLogModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-600/30 transition-all hover:scale-105 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Log Vital (+15 Pts)</span>
          </button>
        </div>
      </div>

      {/* METRIC SELECTOR TABS STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {metrics.map((m) => {
          const Icon = m.icon;
          const isSelected = activeMetric === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setActiveMetric(m.id)}
              className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                isSelected
                  ? 'bg-primary-50 dark:bg-primary-950/60 border-primary-500 ring-2 ring-primary-500/20 shadow-md'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className={`w-4 h-4 ${isSelected ? 'text-primary-600' : 'text-slate-400'}`} />
                <span className="text-[10px] font-bold text-slate-400">{m.unit}</span>
              </div>
              <div className="mt-2">
                <div className={`font-bold text-xs ${isSelected ? 'text-primary-700 dark:text-primary-300' : 'text-slate-800 dark:text-slate-200'}`}>
                  {m.label}
                </div>
                <div className="text-[10px] text-slate-400">Target: {m.target}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* INTERACTIVE CHART CONTAINER */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <span>{activeMetricObj.label} History & Trend</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 font-bold">
                Clinical Target: {activeMetricObj.target}
              </span>
            </h3>
            <p className="text-xs text-slate-500">Showing sequential biomarker logs over time.</p>
          </div>

          <div className="text-xs font-semibold text-slate-400">
            Total Logs: <strong className="text-slate-700 dark:text-slate-200">{chartData.length} entries</strong>
          </div>
        </div>

        <div className="h-72 w-full pt-4">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              No logs recorded yet for {activeMetricObj.label}. Click "+ Log Vital" to record your first entry.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="metricGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={activeMetricObj.color} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={activeMetricObj.color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={activeMetricObj.color}
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#metricGrad)"
                  name={`${activeMetricObj.label} (${activeMetricObj.unit})`}
                />
                {activeMetric === 'bp' && (
                  <Area
                    type="monotone"
                    dataKey="secondary"
                    stroke="#0284C7"
                    strokeWidth={2}
                    fillOpacity={0}
                    name="Diastolic (mmHg)"
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* LOG VITAL MODAL */}
      {logModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Log {activeMetricObj.label}</h3>
              <button onClick={() => setLogModalOpen(false)} className="p-1.5 rounded-xl text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLogSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {activeMetric === 'bp' ? 'Systolic Value (mmHg)' : `${activeMetricObj.label} Value (${activeMetricObj.unit})`} *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={newLog.value}
                  onChange={(e) => setNewLog({ ...newLog, value: e.target.value })}
                  placeholder={activeMetric === 'bp' ? 'e.g. 120' : 'Enter numeric value'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500 font-bold"
                />
              </div>

              {activeMetric === 'bp' && (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Diastolic Value (mmHg) *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={newLog.value_secondary}
                    onChange={(e) => setNewLog({ ...newLog, value_secondary: e.target.value })}
                    placeholder="e.g. 80"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500 font-bold"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Notes / Circumstance (Optional)</label>
                <input
                  type="text"
                  value={newLog.notes}
                  onChange={(e) => setNewLog({ ...newLog, notes: e.target.value })}
                  placeholder="e.g. Morning fasting, post 30-min brisk walk"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLogModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold shadow-md shadow-primary-600/30"
                >
                  Save Entry (+15 Pts)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WEARABLE CONNECT SIMULATOR MODAL */}
      {wearableModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Watch className="w-5 h-5 text-emerald-500" />
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Connect Smart Wearable</h3>
              </div>
              <button onClick={() => setWearableModalOpen(false)} className="p-1.5 rounded-xl text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Select your health tracker device to import real-time steps, resting heart rate, sleep stages, and active calories.
            </p>

            <div className="grid grid-cols-2 gap-3">
              {[
                { name: 'Apple HealthKit', icon: '🍎', desc: 'Sync steps & ECG' },
                { name: 'Fitbit Band', icon: '⚡', desc: 'Sync sleep & HR' },
                { name: 'Garmin Connect', icon: '🧭', desc: 'VO2 Max & zones' },
                { name: 'Noise ColorFit', icon: '⌚', desc: 'SpO2 & activity' }
              ].map((dev, idx) => (
                <button
                  key={idx}
                  disabled={syncing}
                  onClick={() => handleSyncDevice(dev.name)}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-left transition-all hover:scale-105 space-y-1"
                >
                  <div className="text-2xl">{dev.icon}</div>
                  <div className="font-bold text-xs text-slate-800 dark:text-white">{dev.name}</div>
                  <div className="text-[10px] text-slate-400">{dev.desc}</div>
                </button>
              ))}
            </div>

            {syncing && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Reading live sensor stream from device...</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

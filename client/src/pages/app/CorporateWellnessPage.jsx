import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Building2, Users, Trophy, TrendingUp, Sparkles, Plus,
  ShieldCheck, Heart, Award, ArrowRight, BarChart3, CheckCircle2
} from 'lucide-react';

export default function CorporateWellnessPage() {
  const { authFetch, user } = useAuth();
  const { addToast } = useNotification();

  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [regForm, setRegForm] = useState({
    name: '',
    org_type: 'corporate',
    employee_count: 100,
    contact_email: '',
    plan: 'corporate_pro'
  });

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/api/organizations/metrics');
      const data = await res.json();
      if (data.success) {
        setMetrics(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterOrg = async (e) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/organizations/register', {
        method: 'POST',
        body: JSON.stringify(regForm)
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Program Registered! 🏢', message: data.message, type: 'success' });
        setRegisterModalOpen(false);
        fetchMetrics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-primary-600" />
            <span>Corporate & Campus Wellness Portal</span>
          </h1>
          <p className="text-xs text-slate-500">
            Empower teams and university students with group fitness challenges, ergonomic stretch alarms, and anonymized health metrics.
          </p>
        </div>

        <button
          onClick={() => setRegisterModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-600/30 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Register Organization</span>
        </button>
      </div>

      {/* AGGREGATE KPI METRICS STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-1">
          <div className="text-slate-400 text-xs font-semibold">Active Members Enrolled</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{metrics?.totalEnrolledMembers || '5,270'}</div>
          <div className="text-[10px] text-emerald-600 font-bold">+14% Growth this quarter</div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-1">
          <div className="text-slate-400 text-xs font-semibold">Avg Organization Score</div>
          <div className="text-2xl font-black text-primary-600">{metrics?.averageCompanyWellnessScore || '78'}/100</div>
          <div className="text-[10px] text-slate-500">Based on steps & sleep</div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-1">
          <div className="text-slate-400 text-xs font-semibold">Monthly Steps Logged</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">{metrics?.monthlyStepsLoggedTotal || '14.8M'}</div>
          <div className="text-[10px] text-emerald-600 font-bold">10k Steps Streak Leaders</div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-1">
          <div className="text-slate-400 text-xs font-semibold">Work Burnout Reduction</div>
          <div className="text-2xl font-black text-emerald-600">{metrics?.stressReductionIndex || '+28%'}</div>
          <div className="text-[10px] text-slate-500">Via 20-20-20 & Box Breathing</div>
        </div>
      </div>

      {/* PARTICIPATING ORGANIZATIONS LIST */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          Enrolled Companies & Universities
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {metrics?.organizations?.map((org) => (
            <div
              key={org.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                    {org.org_type}
                  </span>
                  <span className="text-xs font-black text-primary-600">Score: {org.wellness_score}/100</span>
                </div>

                <h3 className="font-bold text-base text-slate-900 dark:text-white leading-tight">{org.name}</h3>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1 text-slate-600 dark:text-slate-300">
                  <div>Employees / Students: <strong>{org.employee_count}</strong></div>
                  <div>Active Team Challenges: <strong>{org.challenges_active} Challenges</strong></div>
                  <div className="text-slate-400 text-[11px] truncate">HR Contact: {org.contact_email}</div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => addToast({ title: 'Organization Selected', message: `Viewing aggregate wellness dashboard for ${org.name}.`, type: 'info' })}
                  className="w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs"
                >
                  View Aggregate Analytics
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* REGISTER ORG MODAL */}
      {registerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in zoom-in-95">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Register Organization Wellness Program</h3>

            <form onSubmit={handleRegisterOrg} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Company / University Name *</label>
                <input
                  type="text"
                  required
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  placeholder="e.g. Zenith Tech Solutions Ltd."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Organization Type</label>
                  <select
                    value={regForm.org_type}
                    onChange={(e) => setRegForm({ ...regForm, org_type: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    <option value="corporate">Corporate Enterprise</option>
                    <option value="university">University / College</option>
                    <option value="institution">Government Institution</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Estimated Members</label>
                  <input
                    type="number"
                    min="10"
                    required
                    value={regForm.employee_count}
                    onChange={(e) => setRegForm({ ...regForm, employee_count: parseInt(e.target.value) || 50 })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">HR / Administrator Email *</label>
                <input
                  type="email"
                  required
                  value={regForm.contact_email}
                  onChange={(e) => setRegForm({ ...regForm, contact_email: e.target.value })}
                  placeholder="hr@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRegisterModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold shadow-md"
                >
                  Register Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

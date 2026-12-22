import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  HeartPulse, Shield, FileText, CheckCircle2, Award,
  Sparkles, ExternalLink, ArrowRight, Building, Check, HelpCircle
} from 'lucide-react';

export default function InsurancePage() {
  const { authFetch, user } = useAuth();
  const { addToast } = useNotification();

  const [activeTab, setActiveTab] = useState('insurance'); // 'insurance' | 'schemes' | 'checker'
  const [plans, setPlans] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Eligibility Checker Form State
  const [checkerForm, setCheckerForm] = useState({
    annualIncome: '180000',
    hasRationCard: 'yes',
    category: 'General',
    occupation: 'farmer',
    state: 'Karnataka'
  });
  const [eligibilityResult, setEligibilityResult] = useState(null);
  const [evaluating, setEvaluating] = useState(false);

  useEffect(() => {
    fetchInsuranceData();
  }, []);

  const fetchInsuranceData = async () => {
    try {
      setLoading(true);
      const [pRes, sRes] = await Promise.all([
        authFetch('/api/insurance/plans'),
        authFetch('/api/insurance/government-schemes')
      ]);
      const pData = await pRes.json();
      const sData = await sRes.json();

      if (pData.success) setPlans(pData.plans || []);
      if (sData.success) setSchemes(sData.schemes || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestQuote = async (planId) => {
    try {
      const res = await authFetch('/api/insurance/request-quote', {
        method: 'POST',
        body: JSON.stringify({ plan_id: planId })
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Quote Generated! 📄', message: data.message, type: 'success' });
      }
    } catch (e) {}
  };

  const handleCheckEligibility = async (e) => {
    e.preventDefault();
    setEvaluating(true);
    try {
      const res = await authFetch('/api/insurance/check-scheme-eligibility', {
        method: 'POST',
        body: JSON.stringify(checkerForm)
      });
      const data = await res.json();
      if (data.success) {
        setEligibilityResult(data.result);
        addToast({ title: 'Eligibility Evaluated', message: 'Scheme eligibility verified.', type: 'info' });
      }
    } catch (e) {
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
            <HeartPulse className="w-6 h-6 text-primary-600" />
            <span>Insurance & Government Health Schemes</span>
          </h1>
          <p className="text-xs text-slate-500">
            Wellness-linked premium discounts, instant quotes, and Ayushman Bharat PM-JAY eligibility verification.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('insurance')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'insurance' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
          >
            Health Insurance Plans
          </button>
          <button
            onClick={() => setActiveTab('schemes')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'schemes' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
          >
            Govt Health Schemes
          </button>
          <button
            onClick={() => setActiveTab('checker')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'checker' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
          >
            PM-JAY Eligibility Checker
          </button>
        </div>
      </div>

      {/* WELLNESS REBATE BANNER */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-600 via-primary-600 to-secondary-600 text-white shadow-xl shadow-primary-600/15 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Health Score Advantage: {user?.health_score || 86}/100</span>
          </div>
          <h2 className="text-2xl font-bold font-display">
            You Qualify For Up to 20% Health Insurance Rebate
          </h2>
          <p className="text-xs text-emerald-100 max-w-lg">
            Because of your consistent 7-day 10k step tracking and stable BP logs, our insurance partners offer verified discounts on annual premiums.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('insurance')}
          className="px-5 py-2.5 rounded-2xl bg-white text-primary-700 font-bold text-xs shadow-md hover:bg-slate-100 flex-shrink-0"
        >
          Compare Discounted Plans
        </button>
      </div>

      {/* TAB 1: INSURANCE COMPARISON */}
      {activeTab === 'insurance' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((p) => (
            <div
              key={p.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <img src={p.logo_url} alt={p.provider_name} className="w-12 h-12 rounded-xl object-cover" />
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    {p.personalizedDiscountPercent}% Off Applied
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white leading-tight">{p.plan_name}</h3>
                  <div className="text-xs text-slate-500">{p.provider_name}</div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1">
                  <div>Sum Insured: <strong className="text-primary-600">{p.coverage_amount}</strong></div>
                  <div className="text-slate-500">Eligibility: {p.eligibility}</div>
                </div>

                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  {p.key_benefits?.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Annual Premium:</span>
                  <div>
                    <span className="text-base font-black text-slate-900 dark:text-white">₹{p.discountedPremium}</span>
                    <span className="text-xs text-slate-400 line-through ml-1.5">₹{p.originalPremium}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleRequestQuote(p.id)}
                  className="w-full py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow transition-all"
                >
                  Request Official Policy Quote
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: GOVERNMENT HEALTH SCHEMES */}
      {activeTab === 'schemes' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {schemes.map((s) => (
              <div
                key={s.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="text-[10px] font-bold text-primary-600 uppercase tracking-wide">{s.department}</div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white leading-tight">{s.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{s.coverage_details}</p>

                  <div className="space-y-1.5 pt-2">
                    <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">Key Beneficiary Criteria:</div>
                    <ul className="text-[11px] text-slate-500 space-y-1">
                      {s.eligibility_criteria?.map((c, idx) => (
                        <li key={idx} className="flex items-start gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <button
                    onClick={() => setActiveTab('checker')}
                    className="text-xs font-bold text-primary-600 hover:underline"
                  >
                    Check My Eligibility
                  </button>
                  <a
                    href={s.apply_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PM-JAY ELIGIBILITY CHECKER */}
      {activeTab === 'checker' && (
        <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
              Ayushman Bharat PM-JAY Eligibility Checker
            </h2>
            <p className="text-xs text-slate-500">
              Answer 5 basic questions to determine if your household qualifies for ₹5,00,000 free cashless hospital treatment under the National Health Protection Scheme.
            </p>
          </div>

          <form onSubmit={handleCheckEligibility} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Annual Household Income (₹) *</label>
                <input
                  type="number"
                  required
                  value={checkerForm.annualIncome}
                  onChange={(e) => setCheckerForm({ ...checkerForm, annualIncome: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Possess State Ration Card?</label>
                <select
                  value={checkerForm.hasRationCard}
                  onChange={(e) => setCheckerForm({ ...checkerForm, hasRationCard: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                >
                  <option value="yes">Yes (Possess Ration / Food Security Card)</option>
                  <option value="no">No</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Social Category</label>
                <select
                  value={checkerForm.category}
                  onChange={(e) => setCheckerForm({ ...checkerForm, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                >
                  <option value="General">General</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="BPL">BPL (Below Poverty Line)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Occupation Sector</label>
                <select
                  value={checkerForm.occupation}
                  onChange={(e) => setCheckerForm({ ...checkerForm, occupation: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                >
                  <option value="farmer">Agriculture / Farming / Landless</option>
                  <option value="driver">Transport / Auto / Cab Driver</option>
                  <option value="construction">Construction / Daily Wage</option>
                  <option value="artisan">Artisan / Small Trade</option>
                  <option value="salaried">Salaried / Private Employee</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={evaluating}
              className="w-full py-3 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-600/30 flex items-center justify-center gap-2"
            >
              <span>{evaluating ? 'Verifying Scheme Database...' : 'Verify Eligibility'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {eligibilityResult && (
            <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-3 text-xs animate-in fade-in">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Eligibility Result: Highly Likely Eligible</span>
              </div>
              <p className="text-emerald-900 dark:text-emerald-200">
                <strong>{eligibilityResult.schemeName}</strong>: {eligibilityResult.coverageAmount}
              </p>
              <div className="text-slate-600 dark:text-slate-300">
                <strong>Next Step:</strong> {eligibilityResult.nextSteps}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

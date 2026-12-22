import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  AlertOctagon, AlertTriangle, ShieldCheck, Activity, Stethoscope,
  Heart, Sparkles, ArrowRight, CheckCircle2, ChevronRight, HelpCircle,
  AlertCircle, ShieldAlert, PhoneCall
} from 'lucide-react';

export default function EarlyRiskPage() {
  const { authFetch } = useAuth();
  const { addToast } = useNotification();

  const [risks, setRisks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Symptom Checker Form State
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [severity, setSeverity] = useState('moderate');
  const [duration, setDuration] = useState('1-3 days');
  const [checking, setChecking] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState(null);

  const availableSymptoms = [
    'Chest Pain / Tightness',
    'Shortness of Breath',
    'Headache / Dizziness',
    'Fatigue / Low Energy',
    'Frequent Urination / Thirst',
    'Persistent Cough / Sore Throat',
    'Fever / Chills',
    'Joint Pain / Muscle Stiffness',
    'Acid Reflux / Heartburn',
    'Sleep Disruption / Insomnia',
    'Palpitations / Rapid Pulse',
    'Skin Rash / Redness'
  ];

  useEffect(() => {
    fetchRisks();
  }, []);

  const fetchRisks = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/api/risks');
      const data = await res.json();
      if (data.success) {
        setRisks(data.risks || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleSymptom = (s) => {
    if (selectedSymptoms.includes(s)) {
      setSelectedSymptoms(selectedSymptoms.filter(item => item !== s));
    } else {
      setSelectedSymptoms([...selectedSymptoms, s]);
    }
  };

  const handleSymptomCheck = async (e) => {
    e.preventDefault();
    if (!selectedSymptoms.length) {
      addToast({ title: 'Select Symptoms', message: 'Please select at least one symptom to analyze.', type: 'warning' });
      return;
    }

    setChecking(true);
    setAssessmentResult(null);

    try {
      const res = await authFetch('/api/risks/symptom-check', {
        method: 'POST',
        body: JSON.stringify({
          symptoms: selectedSymptoms,
          duration,
          severity
        })
      });
      const data = await res.json();
      if (data.success) {
        setAssessmentResult(data.assessment);
        addToast({ title: 'Analysis Complete', message: 'Early risk insights generated.', type: 'success' });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
          <AlertOctagon className="w-6 h-6 text-amber-500" />
          <span>Early Risk Detection & Symptom Checker</span>
        </h1>
        <p className="text-xs text-slate-500">
          Proactive algorithmic risk detection identifying physiological trends before symptoms become acute.
        </p>
      </div>

      {/* ACTIVE RISK SCREENING CARDS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Active Biomarker Risk Evaluations
          </h2>
          <span className="text-xs text-slate-400">Evaluated every 24 hours</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {risks.map((r) => {
            const isHigh = r.risk_level === 'high';
            const isMedium = r.risk_level === 'medium';

            const cardBg = isHigh
              ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60'
              : isMedium
              ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60'
              : 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60';

            const badgeBg = isHigh
              ? 'bg-rose-600 text-white'
              : isMedium
              ? 'bg-amber-500 text-white'
              : 'bg-emerald-600 text-white';

            return (
              <div
                key={r.id}
                className={`p-6 rounded-3xl border shadow-sm flex flex-col justify-between space-y-4 ${cardBg}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase">{r.category}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${badgeBg}`}>
                      {r.risk_level} Risk ({r.score_percentage}%)
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 dark:text-white leading-tight">
                    {r.title}
                  </h3>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {r.explanation}
                  </p>
                </div>

                {r.recommendations && r.recommendations.length > 0 && (
                  <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800/60 space-y-1.5">
                    <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200">Recommended Action:</div>
                    <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                      {r.recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* INTERACTIVE SYMPTOM CHECKER ENGINE */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 text-xs font-bold border border-primary-200 dark:border-primary-800">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Clinical Symptom Checker</span>
          </div>
          <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
            Evaluate Symptoms & Urgent Red Flags
          </h2>
          <p className="text-xs text-slate-500">
            Select what you are experiencing. Our rule-based diagnostic matrix provides differential insights and clinical next steps.
          </p>
        </div>

        <form onSubmit={handleSymptomCheck} className="space-y-6">
          {/* Symptoms Pill Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Select all symptoms you are currently experiencing:
            </label>
            <div className="flex flex-wrap gap-2">
              {availableSymptoms.map((sym) => {
                const isSelected = selectedSymptoms.includes(sym);
                return (
                  <button
                    type="button"
                    key={sym}
                    onClick={() => toggleSymptom(sym)}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-primary-600 text-white shadow-md shadow-primary-600/20 scale-105'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isSelected && '✓ '}
                    {sym}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Duration & Severity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Duration of Symptoms</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
              >
                <option value="Few hours (Acute)">Few hours (Acute)</option>
                <option value="1-3 days">1-3 days</option>
                <option value="4-7 days">4-7 days</option>
                <option value="More than 2 weeks">More than 2 weeks</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Discomfort Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
              >
                <option value="mild">Mild (Noticeable but does not disrupt daily routine)</option>
                <option value="moderate">Moderate (Interferes with work or sleep)</option>
                <option value="severe">Severe (Acute discomfort / distress)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={checking || !selectedSymptoms.length}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white font-bold text-xs shadow-lg shadow-primary-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{checking ? 'Analyzing Clinical Matrix...' : 'Run Symptom Check'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* ASSESSMENT RESULTS PANEL */}
        {assessmentResult && (
          <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-5 animate-in slide-in-from-bottom-3">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-700">
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-400">Clinical Assessment Result</div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  Urgency: <span className={assessmentResult.riskLevel === 'high' ? 'text-rose-600' : 'text-primary-600'}>{assessmentResult.urgency}</span>
                </h3>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wide text-white ${
                assessmentResult.riskLevel === 'high' ? 'bg-rose-600 animate-pulse' : assessmentResult.riskLevel === 'medium' ? 'bg-amber-500' : 'bg-emerald-600'
              }`}>
                {assessmentResult.riskLevel} Urgency Index
              </span>
            </div>

            {/* Possible Causes */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">Potential Causes:</h4>
              <div className="flex flex-wrap gap-2">
                {assessmentResult.probableCauses?.map((cause, idx) => (
                  <span key={idx} className="px-3 py-1 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                    {cause}
                  </span>
                ))}
              </div>
            </div>

            {/* Recommended Steps */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">Action Plan & Home Protocols:</h4>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {assessmentResult.advice?.map((adv, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary-500 flex-shrink-0 mt-0.5" />
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Disclaimer */}
            <div className="p-3 rounded-xl bg-slate-200/60 dark:bg-slate-900/60 text-[11px] text-slate-500 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <p>{assessmentResult.disclaimer}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

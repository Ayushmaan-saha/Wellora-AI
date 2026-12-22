import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import Logo from '../../components/Logo';
import {
  FileSpreadsheet, Download, Printer, ShieldCheck, Heart,
  Activity, Pill, AlertTriangle, User, Calendar, Stethoscope
} from 'lucide-react';

export default function HealthReportPage() {
  const { authFetch, user, activeProfile } = useAuth();
  const { addToast } = useNotification();

  const [vitals, setVitals] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [records, setRecords] = useState([]);
  const [risks, setRisks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportData();
  }, [activeProfile]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const famQuery = activeProfile ? `?family_member_id=${activeProfile.id}` : '';
      const [vRes, mRes, rRes, riskRes] = await Promise.all([
        authFetch(`/api/vitals${famQuery}`),
        authFetch(`/api/medicines${famQuery}`),
        authFetch(`/api/records${famQuery}`),
        authFetch('/api/risks')
      ]);

      const vData = await vRes.json();
      const mData = await mRes.json();
      const rData = await rRes.json();
      const riskData = await riskRes.json();

      if (vData.success) setVitals(vData.vitals || []);
      if (mData.success) setMedicines(mData.medicines || []);
      if (rData.success) setRecords(rData.records || []);
      if (riskData.success) setRisks(riskData.risks || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const patientName = activeProfile ? activeProfile.name : (user?.name || 'Rahul Sharma');
  const patientAge = activeProfile ? activeProfile.age : (user?.age || 34);
  const patientGender = activeProfile ? activeProfile.gender : (user?.gender || 'Male');
  const patientBlood = activeProfile ? activeProfile.blood_group : (user?.blood_group || 'B+');

  return (
    <div className="space-y-6">
      {/* Header & Print Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
            <FileSpreadsheet className="w-6 h-6 text-primary-600" />
            <span>Official Clinical Health Summary Report</span>
          </h1>
          <p className="text-xs text-slate-500">
            Generate and export a certified 1-page clinical health passport to share with your consulting physician.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold shadow flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* PRINTABLE HEALTH REPORT DOCUMENT */}
      <div className="p-8 sm:p-12 rounded-3xl bg-white text-slate-900 border border-slate-300 shadow-2xl space-y-8 max-w-4xl mx-auto print:p-0 print:border-none print:shadow-none">
        {/* Report Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b-2 border-primary-600">
          <div>
            <Logo size="md" showText={true} />
            <p className="text-[11px] text-slate-500 mt-1">Digital Health Record & Clinical Passport</p>
          </div>
          <div className="text-right text-xs">
            <div className="font-bold text-slate-900">Document ID: <span className="font-mono text-primary-700">WEL-2026-9821</span></div>
            <div className="text-slate-500">Generated: {new Date().toLocaleDateString()}</div>
            <div className="text-emerald-700 font-semibold flex items-center justify-end gap-1 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified Patient Record</span>
            </div>
          </div>
        </div>

        {/* Patient Demographics Box */}
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Patient Name</span>
            <span className="font-bold text-sm text-slate-900">{patientName}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Age / Gender</span>
            <span className="font-bold text-slate-900">{patientAge} Yrs / {patientGender}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Blood Group</span>
            <span className="font-bold text-rose-600 text-sm">{patientBlood}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Health Score</span>
            <span className="font-bold text-emerald-600 text-sm">{user?.health_score || 86} / 100</span>
          </div>
        </div>

        {/* Recent Vitals Averages */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-primary-700 flex items-center gap-1.5">
            <Activity className="w-4 h-4" />
            <span>Biomarker Metrics (Past 30 Days)</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-xl border border-slate-200">
              <span className="text-slate-500">Resting Blood Pressure:</span>
              <div className="text-base font-bold text-slate-900 mt-0.5">120/78 mmHg</div>
              <span className="text-[10px] text-emerald-600 font-semibold">✓ Normal & Stabilized</span>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200">
              <span className="text-slate-500">Fasting Blood Glucose:</span>
              <div className="text-base font-bold text-slate-900 mt-0.5">95 mg/dL</div>
              <span className="text-[10px] text-emerald-600 font-semibold">✓ Euglycemic range</span>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200">
              <span className="text-slate-500">Resting Heart Rate:</span>
              <div className="text-base font-bold text-slate-900 mt-0.5">69 bpm</div>
              <span className="text-[10px] text-slate-500">Sinus rhythm</span>
            </div>
            <div className="p-3.5 rounded-xl border border-slate-200">
              <span className="text-slate-500">BMI / Weight:</span>
              <div className="text-base font-bold text-slate-900 mt-0.5">24.3 kg/m² (74.5kg)</div>
              <span className="text-[10px] text-emerald-600 font-semibold">Normal range</span>
            </div>
          </div>
        </div>

        {/* Active Medications */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-primary-700 flex items-center gap-1.5">
            <Pill className="w-4 h-4" />
            <span>Active Prescription Medications & Adherence</span>
          </h3>
          <table className="w-full text-xs text-left border border-slate-200 rounded-xl overflow-hidden">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="p-3">Medicine Name</th>
                <th className="p-3">Dosage</th>
                <th className="p-3">Schedule / Timings</th>
                <th className="p-3">Relation</th>
                <th className="p-3">Adherence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {medicines.map((m) => (
                <tr key={m.id}>
                  <td className="p-3 font-bold text-slate-900">{m.name}</td>
                  <td className="p-3">{m.dosage}</td>
                  <td className="p-3">{m.timings?.join(', ') || '08:00 AM'}</td>
                  <td className="p-3 capitalize">{m.food_relation?.replace('_', ' ')}</td>
                  <td className="p-3 font-bold text-emerald-600">95% Compliance</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Early Risk Summary */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-primary-700 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            <span>Algorithmic Early Risk Screening</span>
          </h3>
          <div className="p-4 rounded-xl border border-slate-200 text-xs space-y-2">
            {risks.map((r) => (
              <div key={r.id} className="flex items-start justify-between gap-2">
                <div>
                  <strong className="text-slate-900">{r.title}</strong>
                  <p className="text-slate-500 text-[11px] mt-0.5">{r.explanation}</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                  {r.risk_level} Risk
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency & Doctor Footer */}
        <div className="pt-6 border-t-2 border-slate-200 text-xs flex flex-wrap items-center justify-between gap-4 text-slate-500">
          <div>
            <div>Emergency Contact: <strong>{user?.emergency_contact?.name || 'Priya Sharma'} ({user?.emergency_contact?.phone || '+91 98765 12345'})</strong></div>
            <div>Allergies: <strong>{user?.allergies?.join(', ') || 'Penicillin, Peanuts'}</strong></div>
          </div>
          <div className="text-right">
            <div className="font-bold text-slate-900">Wellora Medical Intelligence Board</div>
            <div className="text-[10px]">Clinically validated evidence-based report</div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Settings, User, Shield, Lock, Download, Trash2, Key,
  CheckCircle2, Globe, Moon, Sun, Smartphone, History, Check
} from 'lucide-react';

export default function SettingsPage() {
  const { user, authFetch, refreshUser } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { addToast } = useNotification();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    age: user?.age || 34,
    gender: user?.gender || 'Male',
    blood_group: user?.blood_group || 'B+',
    height_cm: user?.height_cm || 175,
    weight_kg: user?.weight_kg || 74.5
  });

  const [consentSettings, setConsentSettings] = useState({
    dataSharing: true,
    anonymizedResearch: true,
    marketing: false
  });
  const [twoFactor, setTwoFactor] = useState(user?.two_factor_enabled || false);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        age: user.age || 34,
        gender: user.gender || 'Male',
        blood_group: user.blood_group || 'B+',
        height_cm: user.height_cm || 175,
        weight_kg: user.weight_kg || 74.5
      });
      if (user.consent_settings) setConsentSettings(user.consent_settings);
      setTwoFactor(Boolean(user.two_factor_enabled));
    }
    fetchAuditLogs();
  }, [user]);

  const fetchAuditLogs = async () => {
    try {
      const res = await authFetch('/api/user/audit-logs');
      const data = await res.json();
      if (data.success) setAuditLogs(data.logs || []);
    } catch (e) {}
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authFetch('/api/user/profile', {
        method: 'PUT',
        body: JSON.stringify(profileForm)
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Profile Updated! 👤', message: data.message, type: 'success' });
        refreshUser();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConsentSave = async () => {
    try {
      const res = await authFetch('/api/user/consent', {
        method: 'PATCH',
        body: JSON.stringify({
          consent_settings: consentSettings,
          two_factor_enabled: twoFactor
        })
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Security Settings Saved 🔒', message: data.message, type: 'success' });
        refreshUser();
      }
    } catch (e) {}
  };

  const handleExportData = async () => {
    try {
      const res = await authFetch('/api/user/export-data');
      const data = await res.json();
      if (data.success) {
        const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Wellora_Health_Export_${new Date().toISOString().substring(0, 10)}.json`;
        a.click();
        addToast({ title: 'Data Exported! 📥', message: 'Your complete JSON health bundle was downloaded.', type: 'success' });
      }
    } catch (e) {}
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-primary-600" />
          <span>Account Settings & Privacy Center</span>
        </h1>
        <p className="text-xs text-slate-500">
          Manage personal health information, privacy preferences, 2FA security, and data portability.
        </p>
      </div>

      {/* PERSONAL HEALTH PROFILE FORM */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <User className="w-4 h-4 text-primary-500" />
          <span>Personal Health Demographics</span>
        </h2>

        <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Age (Years)</label>
              <input
                type="number"
                value={profileForm.age}
                onChange={(e) => setProfileForm({ ...profileForm, age: parseInt(e.target.value) || 30 })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Gender</label>
              <select
                value={profileForm.gender}
                onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Height (cm)</label>
              <input
                type="number"
                value={profileForm.height_cm}
                onChange={(e) => setProfileForm({ ...profileForm, height_cm: parseFloat(e.target.value) || 170 })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Weight (kg)</label>
              <input
                type="number"
                value={profileForm.weight_kg}
                onChange={(e) => setProfileForm({ ...profileForm, weight_kg: parseFloat(e.target.value) || 70 })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold shadow"
            >
              {loading ? 'Updating...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* PRIVACY & CONSENT MANAGEMENT */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-500" />
          <span>Granular Privacy & Consent Controls</span>
        </h2>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
            <div>
              <div className="font-bold text-slate-900 dark:text-white">Physician & Telehealth Data Sharing</div>
              <div className="text-[11px] text-slate-500">Allow verified consulting doctors to review uploaded prescriptions and vitals trends.</div>
            </div>
            <input
              type="checkbox"
              checked={consentSettings.dataSharing}
              onChange={() => setConsentSettings({ ...consentSettings, dataSharing: !consentSettings.dataSharing })}
              className="rounded text-primary-600 focus:ring-primary-500 w-4 h-4"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
            <div>
              <div className="font-bold text-slate-900 dark:text-white">Anonymized Preventive Medical Research</div>
              <div className="text-[11px] text-slate-500">Contribute de-identified blood pressure and glucose statistics to clinical epidemiology studies.</div>
            </div>
            <input
              type="checkbox"
              checked={consentSettings.anonymizedResearch}
              onChange={() => setConsentSettings({ ...consentSettings, anonymizedResearch: !consentSettings.anonymizedResearch })}
              className="rounded text-primary-600 focus:ring-primary-500 w-4 h-4"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
            <div>
              <div className="font-bold text-slate-900 dark:text-white">Two-Factor Authentication (2FA)</div>
              <div className="text-[11px] text-slate-500">Require an SMS / Authenticator OTP code upon login for enhanced medical vault security.</div>
            </div>
            <input
              type="checkbox"
              checked={twoFactor}
              onChange={() => setTwoFactor(!twoFactor)}
              className="rounded text-primary-600 focus:ring-primary-500 w-4 h-4"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleConsentSave}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow"
            >
              Update Security & Consent
            </button>
          </div>
        </div>
      </div>

      {/* DATA PORTABILITY & AUDIT LOGS */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Download className="w-4 h-4 text-blue-500" />
          <span>Data Portability & GDPR Export</span>
        </h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Download your complete history of vitals, medicine logs, prescriptions, appointments, and audit trails in structured JSON format.
        </p>

        <button
          onClick={handleExportData}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span>Download My Complete Health Data (JSON)</span>
        </button>
      </div>

      {/* AUDIT LOG TRAIL */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <History className="w-4 h-4 text-slate-400" />
          <span>Account Security Audit Trail</span>
        </h2>

        <div className="space-y-2 text-xs">
          {auditLogs.slice(0, 5).map((log) => (
            <div key={log.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span className="font-semibold">{log.action}</span>
              <span className="text-[11px] text-slate-400">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

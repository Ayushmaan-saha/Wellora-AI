import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Bell, CheckCircle2, Trash2, Pill, AlertTriangle, Calendar,
  Gift, Bot, ExternalLink, Settings, Sparkles
} from 'lucide-react';

export default function NotificationsPage() {
  const { authFetch } = useAuth();
  const { addToast } = useNotification();

  const [notifications, setNotifications] = useState([]);
  const [dailyTips, setDailyTips] = useState([]);
  const [loading, setLoading] = useState(true);

  const [preferences, setPreferences] = useState({
    pushReminders: true,
    emailAlerts: true,
    caregiverPings: true,
    dailyTips: true
  });

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/api/notifications');
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications || []);
        setDailyTips(data.dailyTips || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await authFetch('/api/notifications/mark-read', { method: 'PATCH' });
      addToast({ title: 'Success', message: 'All notifications marked as read.', type: 'success' });
      fetchNotifications();
    } catch (e) {}
  };

  const handleClearAll = async () => {
    try {
      await authFetch('/api/notifications/clear', { method: 'DELETE' });
      addToast({ title: 'Cleared', message: 'Notification history wiped.', type: 'info' });
      fetchNotifications();
    } catch (e) {}
  };

  const getIcon = (type) => {
    switch (type) {
      case 'medicine_reminder':
        return <Pill className="w-5 h-5 text-secondary-500" />;
      case 'risk_alert':
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'appointment':
        return <Calendar className="w-5 h-5 text-blue-500" />;
      case 'reward':
        return <Gift className="w-5 h-5 text-emerald-500" />;
      default:
        return <Bell className="w-5 h-5 text-primary-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-primary-600" />
            <span>Notification Center & Daily Tips</span>
          </h1>
          <p className="text-xs text-slate-500">
            Real-time medicine reminders, caregiver alerts, appointment updates, and daily wellness tips.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleMarkAllRead}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors"
          >
            Mark All Read
          </button>
          <button
            onClick={handleClearAll}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-rose-50 hover:text-rose-600 text-xs font-semibold transition-colors"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Notifications Inbox Column */}
        <div className="lg:col-span-2 space-y-3">
          {notifications.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              You are all caught up! No active notifications.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                  n.is_read
                    ? 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
                    : 'bg-primary-50/50 dark:bg-primary-950/30 border-primary-200 dark:border-primary-800 shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 flex-shrink-0 mt-0.5">
                    {getIcon(n.type)}
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white">{n.title}</h4>
                      {!n.is_read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-600"></span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{n.message}</p>
                    <div className="text-[10px] text-slate-400 pt-1">{n.created_at?.substring(0, 16)}</div>
                  </div>
                </div>

                {n.link_url && (
                  <Link
                    to={n.link_url}
                    className="p-1.5 text-primary-600 hover:text-primary-700 flex-shrink-0"
                    title="View Action"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                )}
              </div>
            ))
          )}
        </div>

        {/* Sidebar: Preferences & Daily Tips List */}
        <div className="space-y-6">
          {/* Notification Preferences Box */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4 text-xs">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Delivery Preferences</h3>

            <div className="space-y-3">
              {[
                { label: 'Push & Browser Audio Alarms', key: 'pushReminders' },
                { label: 'Email Digest & Lab Sync Alerts', key: 'emailAlerts' },
                { label: 'Caregiver Emergency Missed Pings', key: 'caregiverPings' },
                { label: 'Daily Science-Backed Health Tips', key: 'dailyTips' }
              ].map((pref) => (
                <div key={pref.key} className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300 font-medium">{pref.label}</span>
                  <input
                    type="checkbox"
                    checked={preferences[pref.key]}
                    onChange={() => setPreferences({ ...preferences, [pref.key]: !preferences[pref.key] })}
                    className="rounded text-primary-600 focus:ring-primary-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Daily Health Tips Stack */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-primary-500" />
              <span>Rotational Health Tips</span>
            </div>

            <div className="space-y-3">
              {dailyTips.map((tip) => (
                <div key={tip.id} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-primary-600 uppercase">{tip.category}</span>
                    {tip.is_sponsored ? (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold">Sponsored</span>
                    ) : null}
                  </div>
                  <div className="font-bold text-slate-800 dark:text-white">{tip.title}</div>
                  <p className="text-[11px] text-slate-500 line-clamp-3 leading-relaxed">{tip.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

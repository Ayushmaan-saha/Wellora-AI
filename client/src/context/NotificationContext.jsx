import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ title, message, type = 'info', duration = 4500 }) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast = { id, title, message, type };

    setToasts(prev => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }

    // Optional: trigger browser Web Notification if permitted
    if ('Notification' in window && Notification.permission === 'granted' && type === 'warning') {
      try {
        new Notification(title || 'Wellora Health Alert', {
          body: message,
          icon: '/favicon.svg'
        });
      } catch (e) {
        // ignore
      }
    }

    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const requestBrowserPermission = async () => {
    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        addToast({
          title: 'Notifications Enabled',
          message: 'You will now receive timely medicine and health reminders on your device.',
          type: 'success'
        });
      }
    }
  };

  return (
    <NotificationContext.Provider value={{ addToast, removeToast, requestBrowserPermission }}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map(toast => {
          const typeStyles = {
            success: 'bg-emerald-500 text-white border-emerald-400/30',
            error: 'bg-rose-500 text-white border-rose-400/30',
            warning: 'bg-amber-500 text-white border-amber-400/30',
            info: 'bg-slate-900 text-white dark:bg-slate-800 border-slate-700'
          };

          const icons = {
            success: <CheckCircle2 className="w-5 h-5 flex-shrink-0" />,
            error: <AlertCircle className="w-5 h-5 flex-shrink-0" />,
            warning: <AlertTriangle className="w-5 h-5 flex-shrink-0" />,
            info: <Info className="w-5 h-5 flex-shrink-0 text-primary-400" />
          };

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start justify-between gap-3 p-4 rounded-2xl shadow-xl border transition-all transform animate-in slide-in-from-bottom-5 ${typeStyles[toast.type] || typeStyles.info}`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{icons[toast.type] || icons.info}</div>
                <div>
                  {toast.title && <h4 className="font-semibold text-sm leading-snug">{toast.title}</h4>}
                  <p className="text-xs opacity-90 mt-0.5 leading-relaxed">{toast.message}</p>
                </div>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="p-1 rounded-lg hover:bg-white/20 transition-colors"
                aria-label="Close notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  return useContext(NotificationContext);
}

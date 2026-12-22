import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Layers, GraduationCap, Briefcase, HeartHandshake, Activity,
  Dumbbell, ShieldPlus, CheckCircle2, Clock, Droplets, Moon,
  Flame, Sparkles, Smile, ArrowRight, BellRing, PhoneCall
} from 'lucide-react';

export default function CustomerModesPage() {
  const { user, switchMode } = useAuth();
  const { addToast } = useNotification();

  // Active micro-tools inside the selected mode
  const [pomodoroRunning, setPomodoroRunning] = useState(false);
  const [pomodoroSeconds, setPomodoroSeconds] = useState(25 * 60);
  const [selectedMood, setSelectedMood] = useState('Zen 🧘');
  const [workoutType, setWorkoutType] = useState('Zone 2 Jogging');

  const modes = [
    {
      id: 'student',
      title: 'Student & Youth Mode',
      icon: GraduationCap,
      color: 'from-blue-600 to-indigo-600',
      badge: 'Academic Focus & Mind',
      description: 'Study Pomodoro timers, exam anxiety management, mood journal, and blue-light screen eye breaks.',
      features: ['25-5 Study Break Timer', 'Exam Stress Breathing Guide', 'Daily Mood & Sleep Balance']
    },
    {
      id: 'professional',
      title: 'Working Professional Mode',
      icon: Briefcase,
      color: 'from-teal-600 to-emerald-600',
      badge: 'Burnout Shield',
      description: '45-minute desk posture reminders, 20-20-20 screen rule, corporate stress management, and hydration prompts.',
      features: ['Ergonomic Cervical Stretch Alarm', 'Automatic Hydration Ping', 'Workplace Heart Rate Monitor']
    },
    {
      id: 'elderly',
      title: 'Elderly Senior Care Mode',
      icon: HeartHandshake,
      color: 'from-amber-600 to-orange-600',
      badge: 'High Contrast & Caregiver',
      description: 'Large accessible typography, high-contrast buttons, voice medicine readout, and automated caregiver SOS alerts.',
      features: ['Loud Medicine Voice Prompt', 'Family Missed-Dose Notification', '1-Tap Emergency SOS Card']
    },
    {
      id: 'chronic',
      title: 'Chronic Patient Mode (BP / Diabetes)',
      icon: Activity,
      color: 'from-rose-600 to-pink-600',
      badge: 'Vital Target Zones',
      description: 'Strict glucose & BP target zones, meal sequencing alerts, and 30-day physician summary reports.',
      features: ['Glucose Target Deviation Warning', 'DASH Low-Sodium Food Guide', 'Doctor-Ready PDF Export']
    },
    {
      id: 'fitness',
      title: 'Fitness Enthusiast Mode',
      icon: Dumbbell,
      color: 'from-purple-600 to-fuchsia-600',
      badge: 'Performance & Nutrition',
      description: 'Workout logging, macro split calculator, calorie burn tracking, and competitive leaderboard challenges.',
      features: ['Macro Protein Benchmark Guide', '10K Steps Challenge Arena', 'Cult.fit & Noise Rewards']
    },
    {
      id: 'standard',
      title: 'Preventive Care Mode (Universal)',
      icon: ShieldPlus,
      color: 'from-primary-600 to-secondary-600',
      badge: 'General Longevity',
      description: 'Annual health checkup countdown, age-based cancer screenings, vaccination tracker, and routine vitals logging.',
      features: ['Annual Body Checkup Reminder', 'Preventive Screening Schedule', 'All-Round Health Score']
    }
  ];

  const handleSwitch = (modeId) => {
    switchMode(modeId);
  };

  const handlePomodoroToggle = () => {
    setPomodoroRunning(!pomodoroRunning);
    addToast({
      title: pomodoroRunning ? 'Timer Paused' : 'Study Pomodoro Started ⏱️',
      message: pomodoroRunning ? 'Take a quick breath.' : '25-minute focused study interval begun!',
      type: 'info'
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
          <Layers className="w-6 h-6 text-primary-600" />
          <span>Specialized Customer Modes</span>
        </h1>
        <p className="text-xs text-slate-500">
          Switch your Wellora AI experience to match your current lifestyle, age group, or medical condition.
        </p>
      </div>

      {/* Modes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modes.map((m) => {
          const Icon = m.icon;
          const isCurrent = (user?.current_mode || 'standard') === m.id;
          return (
            <div
              key={m.id}
              className={`p-6 rounded-3xl bg-white dark:bg-slate-900 border shadow-sm flex flex-col justify-between space-y-5 transition-all ${
                isCurrent
                  ? 'border-primary-500 ring-2 ring-primary-500/20 shadow-lg'
                  : 'border-slate-200/80 dark:border-slate-800 hover:border-primary-400'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${m.color} text-white flex items-center justify-center shadow-md`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {m.badge}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">{m.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-1">
                    {m.description}
                  </p>
                </div>

                <ul className="space-y-1.5 pt-2 text-xs text-slate-600 dark:text-slate-300">
                  {m.features.map((f, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary-500 flex-shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => handleSwitch(m.id)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                    isCurrent
                      ? 'bg-primary-600 text-white shadow-md shadow-primary-600/20'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-white'
                  }`}
                >
                  <span>{isCurrent ? '✓ Active Mode' : `Activate ${m.title.split(' ')[0]} Mode`}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* DEDICATED MODE INTERACTIVE WIDGET AREA BASED ON CURRENT USER MODE */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary-500" />
              <span>Active Mode Toolkit ({user?.current_mode?.toUpperCase() || 'STANDARD'})</span>
            </h2>
            <p className="text-xs text-slate-500">Live tools configured for your active profile.</p>
          </div>
        </div>

        {/* Student Mode Toolkit */}
        {(user?.current_mode === 'student') && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-blue-50 dark:bg-slate-800/80 border border-blue-200 dark:border-blue-900/60 space-y-3">
              <div className="font-bold text-sm text-blue-900 dark:text-blue-200 flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <span>25-Min Study Focus Timer (Pomodoro)</span>
              </div>
              <div className="text-3xl font-black text-blue-950 dark:text-white">
                {Math.floor(pomodoroSeconds / 60)}:00
              </div>
              <button
                onClick={handlePomodoroToggle}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow hover:bg-blue-700"
              >
                {pomodoroRunning ? 'Pause Timer' : 'Start 25-Min Focus'}
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-indigo-50 dark:bg-slate-800/80 border border-indigo-200 dark:border-indigo-900/60 space-y-3">
              <div className="font-bold text-sm text-indigo-900 dark:text-indigo-200 flex items-center gap-2">
                <Smile className="w-4 h-4 text-indigo-600" />
                <span>Daily Exam Mood Log</span>
              </div>
              <div className="flex gap-2">
                {['Stressed 😰', 'Calm 🧘', 'Focused 💡', 'Tired 😴', 'Energized ⚡'].map((mood) => (
                  <button
                    key={mood}
                    onClick={() => { setSelectedMood(mood); addToast({ title: 'Mood Logged', message: `Logged mood as ${mood}`, type: 'success' }); }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${selectedMood === mood ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-700'}`}
                  >
                    {mood}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Working Professional Mode Toolkit */}
        {(user?.current_mode === 'professional') && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-teal-50 dark:bg-slate-800/80 border border-teal-200 dark:border-teal-900/60 space-y-3">
              <div className="font-bold text-sm text-teal-900 dark:text-teal-200 flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-600" />
                <span>Desk Posture & 20-20-20 Screen Alarm</span>
              </div>
              <p className="text-xs text-teal-800 dark:text-teal-300">
                Every 20 minutes, look at an object 20 feet away for 20 seconds to prevent digital eye strain and cervical neck stiffness.
              </p>
              <button
                onClick={() => addToast({ title: 'Posture Alarm Set 🔔', message: 'You will receive a gentle reminder every 45 minutes.', type: 'success' })}
                className="px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700"
              >
                Set 45-Min Ergonomic Alarm
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-slate-800/80 border border-emerald-200 dark:border-emerald-900/60 space-y-3">
              <div className="font-bold text-sm text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                <Droplets className="w-4 h-4 text-emerald-600" />
                <span>Workplace Hydration Prompts</span>
              </div>
              <p className="text-xs text-emerald-800 dark:text-emerald-300">
                Keep a 1L water bottle at your workstation. Aim for 250ml every 90 minutes during work hours.
              </p>
              <div className="text-xs font-bold text-emerald-700">Today: 2,750 ml / 3,000 ml reached</div>
            </div>
          </div>
        )}

        {/* Elderly Senior Mode Toolkit */}
        {(user?.current_mode === 'elderly') && (
          <div className="p-6 rounded-2xl bg-amber-50 dark:bg-slate-800/80 border-2 border-amber-400 space-y-4">
            <div className="font-bold text-base text-amber-900 dark:text-amber-200 flex items-center gap-2">
              <BellRing className="w-5 h-5 text-amber-600 animate-bounce" />
              <span>Elderly Senior Care Dashboard Active</span>
            </div>
            <p className="text-sm text-amber-800 dark:text-amber-300 leading-relaxed">
              Fonts are enlarged for maximum clarity. If any scheduled morning or evening dose is missed, a real-time caregiver alert is automatically sent to family members.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => addToast({ title: 'Caregiver Ping Sent', message: 'Notified Rahul Sharma that all medications are taken.', type: 'success' })}
                className="px-5 py-3 bg-emerald-600 text-white rounded-2xl text-sm font-bold shadow"
              >
                ✓ Confirm Medicines Taken
              </button>
              <a
                href="tel:112"
                className="px-5 py-3 bg-rose-600 text-white rounded-2xl text-sm font-bold shadow flex items-center gap-2"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Call Emergency Helpline (112)</span>
              </a>
            </div>
          </div>
        )}

        {/* Standard / Chronic / Fitness preview */}
        {(!user?.current_mode || ['standard', 'chronic', 'fitness'].includes(user?.current_mode)) && (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-2">
            <div className="font-bold text-slate-800 dark:text-slate-200">
              Active Mode: {user?.current_mode || 'standard'} Mode
            </div>
            <p className="text-slate-500">
              Your profile is operating under regular clinical monitoring. You can switch to any specialized mode above at any time to unlock customized timers, high-contrast layouts, and habit trackers.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotification } from '../context/NotificationContext';
import Logo from './Logo';
import {
  LayoutDashboard, Bot, FolderLock, Pill, Activity, AlertOctagon,
  Users, Layers, Stethoscope, TestTube2, Gift, Flame, Trophy,
  Bell, FileSpreadsheet, Building2, HelpCircle, CreditCard,
  Settings, LogOut, Sun, Moon, PhoneCall, AlertTriangle, ShieldAlert,
  ChevronDown, Check, Sparkles, Menu, X, ArrowUpRight, HeartPulse,
  Download, UserCheck, ShieldCheck
} from 'lucide-react';

export default function AppLayout() {
  const { user, logout, activeProfile, switchProfile, familyMembers, switchMode } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { requestBrowserPermission } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);
  const [pwaPrompt, setPwaPrompt] = useState(null);

  // Close mobile sidebar on navigation
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // PWA install banner listener
  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setPwaPrompt(e);
    });
  }, []);

  const handleInstallPwa = () => {
    if (pwaPrompt) {
      pwaPrompt.prompt();
      pwaPrompt.userChoice.then(() => setPwaPrompt(null));
    }
  };

  const navSections = [
    {
      title: 'Health Management',
      items: [
        { name: 'Dashboard', path: '/app/dashboard', icon: LayoutDashboard },
        { name: 'AI Health Assistant', path: '/app/ai-assistant', icon: Bot, badge: 'Smart' },
        { name: 'Health Records Vault', path: '/app/records', icon: FolderLock },
        { name: 'Medicine Management', path: '/app/medicines', icon: Pill },
        { name: 'Health Tracking & Vitals', path: '/app/tracking', icon: Activity },
        { name: 'Early Risk & Symptoms', path: '/app/risks', icon: AlertOctagon, highlight: true }
      ]
    },
    {
      title: 'Care & Community',
      items: [
        { name: 'Family Health', path: '/app/family', icon: Users },
        { name: 'Special Customer Modes', path: '/app/modes', icon: Layers },
        { name: 'Doctors & Telehealth', path: '/app/doctors', icon: Stethoscope },
        { name: 'Diagnostic Labs', path: '/app/labs', icon: TestTube2 },
        { name: 'Rewards & Leaderboard', path: '/app/rewards', icon: Trophy, badge: `${user?.points || 480} pts` },
        { name: 'Community Challenges', path: '/app/community', icon: Flame }
      ]
    },
    {
      title: 'Services & Support',
      items: [
        { name: 'Insurance & Govt Schemes', path: '/app/insurance', icon: HeartPulse },
        { name: 'Corporate Wellness', path: '/app/corporate', icon: Building2 },
        { name: 'Help & Feature Voting', path: '/app/support', icon: HelpCircle },
        { name: 'Subscription & Plans', path: '/app/subscription', icon: CreditCard },
        { name: 'Health Summary Report', path: '/app/report', icon: FileSpreadsheet },
        { name: 'Settings & Privacy', path: '/app/settings', icon: Settings }
      ]
    }
  ];

  // Check if elderly mode is active to apply accessible font classes
  const isElderlyMode = user?.current_mode === 'elderly';

  return (
    <div className={`wellora-canvas min-h-screen bg-[#F6F7FB] dark:bg-[#0f1018] text-[#1C1B29] dark:text-slate-100 flex flex-col ${isElderlyMode ? 'mode-elderly' : ''}`}>
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 h-16 bg-white dark:bg-[#1C1B29] border-b border-[#ECEFF4] dark:border-white/10 flex items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-2xl text-[#1C1B29] dark:text-slate-300 hover:bg-[#ECEFF4] dark:hover:bg-white/10 lg:hidden"
            aria-label="Open navigation sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Logo size="sm" to="/app/dashboard" />
        </div>

        {/* Center / Right Header controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active Family Profile Selector */}
          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#ECEFF4] dark:bg-white/10 hover:bg-[#E2E6EE] dark:hover:bg-white/15 text-xs font-semibold text-[#1C1B29] dark:text-slate-100 transition-colors"
            >
              <div className="w-5 h-5 rounded-full bg-[#1C1B29] text-white flex items-center justify-center font-bold text-[10px]">
                {activeProfile ? activeProfile.name.charAt(0) : (user?.name ? user.name.charAt(0) : 'U')}
              </div>
              <span className="hidden md:inline">
                {activeProfile ? `${activeProfile.name} (${activeProfile.relation})` : `${user?.name || 'Self'} (Primary)`}
              </span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>

            {profileMenuOpen && (
              <div className="absolute left-0 sm:right-0 sm:left-auto mt-2 w-64 bg-white dark:bg-[#1C1B29] rounded-2xl shadow-soft-lg border border-[#ECEFF4] dark:border-white/10 py-2 z-50">
                <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Switch Active Health Profile
                </div>
                <button
                  onClick={() => { switchProfile(null); setProfileMenuOpen(false); }}
                  className={`w-full text-left px-3.5 py-2.5 text-xs font-medium flex items-center justify-between hover:bg-[#F6F7FB] dark:hover:bg-white/10 ${!activeProfile ? 'bg-[#E6F4F7] dark:bg-white/10 text-[#1C1B29] dark:text-white font-semibold' : 'text-[#1C1B29] dark:text-slate-200'}`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-full bg-[#1C1B29] text-white flex items-center justify-center text-xs font-bold">
                      {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <div>{user?.name || 'Rahul Sharma'}</div>
                      <div className="text-[10px] text-slate-500">Primary Account</div>
                    </div>
                  </div>
                  {!activeProfile && <Check className="w-4 h-4 text-[#1C1B29] dark:text-white" />}
                </button>

                {familyMembers.map((member) => (
                  <button
                    key={member.id}
                    onClick={() => { switchProfile(member); setProfileMenuOpen(false); }}
                    className={`w-full text-left px-3.5 py-2.5 text-xs font-medium flex items-center justify-between hover:bg-[#F6F7FB] dark:hover:bg-white/10 ${activeProfile?.id === member.id ? 'bg-[#E6F4F7] dark:bg-white/10 text-[#1C1B29] dark:text-white font-semibold' : 'text-[#1C1B29] dark:text-slate-200'}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img src={member.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80'} alt={member.name} className="w-6 h-6 rounded-full object-cover" />
                      <div>
                        <div>{member.name}</div>
                        <div className="text-[10px] text-slate-500 capitalize">{member.relation} · Age {member.age}</div>
                      </div>
                    </div>
                    {activeProfile?.id === member.id && <Check className="w-4 h-4 text-[#1C1B29] dark:text-white" />}
                  </button>
                ))}

                <div className="p-2 border-t border-[#ECEFF4] dark:border-white/10">
                  <Link
                    to="/app/family"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block text-center py-1.5 px-2 rounded-2xl text-xs font-semibold text-[#1C1B29] dark:text-white hover:bg-[#ECEFF4] dark:hover:bg-white/10 transition-colors"
                  >
                    + Manage Family Members
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Gamification Points & Streak */}
          <Link
            to="/app/rewards"
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#FFF2DE] text-[#1C1B29] text-xs font-bold transition-colors hover:bg-[#FAE6C8]"
          >
            <div className="flex items-center gap-1">
              <Gift className="w-3.5 h-3.5 text-[#1C1B29]" />
              <span>{user?.points || 480} pts</span>
            </div>
            <span className="text-[#1C1B29]/25">|</span>
            <div className="flex items-center gap-1 text-[#1C1B29]">
              <Flame className="w-3.5 h-3.5" />
              <span>{user?.streak_days || 7}d streak</span>
            </div>
          </Link>

          {/* Emergency SOS Button */}
          <button
            onClick={() => setEmergencyModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#FFDCE1] hover:bg-[#F9CBD2] text-[#1C1B29] text-xs font-bold transition-colors"
            title="Emergency Medical Alert"
          >
            <ShieldAlert className="w-4 h-4 text-[#1C1B29]" />
            <span className="hidden sm:inline">SOS</span>
          </button>

          {/* Notifications Bell */}
          <Link
            to="/app/notifications"
            className="relative p-2 rounded-2xl text-[#1C1B29] dark:text-slate-300 hover:bg-[#ECEFF4] dark:hover:bg-white/10 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#1C1B29]"></span>
          </Link>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-2xl text-[#1C1B29] dark:text-slate-300 hover:bg-[#ECEFF4] dark:hover:bg-white/10 transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-5 h-5 text-amber-300" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* User Profile Avatar / Logout */}
          <button
            onClick={logout}
            className="p-2 rounded-2xl text-slate-500 hover:text-[#1C1B29] hover:bg-[#FFDCE1] dark:hover:bg-white/10 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Body Container with Sidebar + Content */}
      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        {/* Desktop Sidebar: Deep dark charcoal/navy vertical pill rail */}
        <aside className="hidden lg:flex flex-col w-64 xl:w-72 bg-[#1C1B29] text-slate-300 rounded-3xl my-4 ml-4 p-4 space-y-6 overflow-y-auto max-h-[calc(100vh-6rem)] sticky top-20">
          {/* Active Mode Widget */}
          <div className="p-4 rounded-2xl bg-white/10">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-300 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#EFE6FF]" />
                Active Mode
              </span>
              <Link to="/app/modes" className="text-[11px] text-white font-semibold hover:underline">
                Switch
              </Link>
            </div>
            <div className="font-bold text-sm text-white capitalize flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#E6F4F7]" />
              <span>{user?.current_mode || 'standard'} Mode</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Personalized health prompts & reminders tailored to your lifestyle.
            </p>
          </div>

          {/* Nav Sections */}
          <nav className="flex-1 space-y-5">
            {navSections.map((section, idx) => (
              <div key={idx} className="space-y-1">
                <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {section.title}
                </div>
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `relative flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-colors ${
                          isActive
                            ? 'text-[#1C1B29]'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.div
                              layoutId="sidebar-active-pill"
                              className="absolute inset-0 rounded-2xl bg-white"
                              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                            />
                          )}
                          <div className="relative z-10 flex items-center gap-3">
                            <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={1.75} />
                            <span>{item.name}</span>
                          </div>
                          {item.badge && (
                            <span className="relative z-10 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EFE6FF] text-[#1C1B29]">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            ))}

            {/* Admin Link if role is admin */}
            {user?.role === 'admin' && (
              <div className="pt-2">
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-colors ${
                      isActive
                        ? 'bg-white text-[#1C1B29]'
                        : 'text-[#FFF2DE] bg-white/10 hover:bg-white/15'
                    }`
                  }
                >
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                  <span>Admin Panel</span>
                </NavLink>
              </div>
            )}
          </nav>

          {/* Web App PWA Download Card */}
          {pwaPrompt && (
            <div className="p-4 rounded-2xl bg-white/10 text-white text-xs space-y-2">
              <div className="font-semibold flex items-center gap-1.5">
                <Download className="w-4 h-4 text-[#E6F4F7]" />
                <span>Install Wellora App</span>
              </div>
              <p className="text-[11px] text-slate-300">
                Install as a native app for instant medicine alerts.
              </p>
              <button
                onClick={handleInstallPwa}
                className="w-full py-1.5 bg-white hover:bg-[#ECEFF4] text-[#1C1B29] rounded-2xl font-bold text-center transition-colors"
              >
                Install Now
              </button>
            </div>
          )}
        </aside>

        {/* Mobile Sidebar Overlay Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-[#1C1B29]/50"
              onClick={() => setSidebarOpen(false)}
            />
            <div className="relative flex-1 flex flex-col max-w-xs w-full bg-[#1C1B29] text-slate-300 rounded-r-3xl p-4 space-y-4 z-50 overflow-y-auto">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <Logo size="sm" to="/app/dashboard" />
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 rounded-2xl hover:bg-white/10 text-slate-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-4">
                {navSections.map((section, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {section.title}
                    </div>
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          onClick={() => setSidebarOpen(false)}
                          className={({ isActive }) =>
                            `flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold ${
                              isActive
                                ? 'bg-white text-[#1C1B29]'
                                : 'text-slate-300 hover:bg-white/10 hover:text-white'
                            }`
                          }
                        >
                          <div className="flex items-center gap-3">
                            <Icon className="w-4 h-4" strokeWidth={1.75} />
                            <span>{item.name}</span>
                          </div>
                        </NavLink>
                      );
                    })}
                  </div>
                ))}

                {user?.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-[#FFF2DE] bg-white/10"
                  >
                    <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                    <span>Admin Panel</span>
                  </NavLink>
                )}
              </nav>
            </div>
          </div>
        )}

        {/* Content Outlet Area */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-12 space-y-6 overflow-y-auto">
          {/* Active Family Profile Notice Banner if inspecting child/parent */}
          {activeProfile && (
            <div className="flex items-center justify-between p-4 rounded-2xl bg-[#FFF2DE] text-[#1C1B29] text-xs">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#1C1B29]" />
                <span>
                  Viewing family member profile: <strong>{activeProfile.name}</strong> ({activeProfile.relation} · Blood: {activeProfile.blood_group})
                </span>
              </div>
              <button
                onClick={() => switchProfile(null)}
                className="font-bold underline text-[#1C1B29] hover:opacity-80"
              >
                Switch back to Primary
              </button>
            </div>
          )}

          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>

          {/* Universal Medical Disclaimer in user app footer */}
          <div className="p-5 rounded-3xl bg-[#ECEFF4] dark:bg-[#1C1B29] text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2.5 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-[#1C1B29] dark:text-[#FFF2DE] flex-shrink-0 mt-0.5" />
            <p>
              <strong className="text-[#1C1B29] dark:text-white">Medical Disclaimer:</strong> Wellora AI provides personalized wellness tracking, preventive risk indicators, and medication reminders. It is not a substitute for clinical diagnostics, prescription dispensing, or emergency treatment. In medical emergencies, immediately contact emergency services (112/108) or consult a licensed physician.
            </p>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Quick-Action Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-20 bg-white dark:bg-[#1C1B29] border-t border-[#ECEFF4] dark:border-white/10 flex items-center justify-around py-2 px-1 lg:hidden">
        <NavLink
          to="/app/dashboard"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl text-[10px] font-semibold transition-colors ${
              isActive ? 'bg-[#ECEFF4] text-[#1C1B29] dark:bg-white dark:text-[#1C1B29]' : 'text-slate-500'
            }`
          }
        >
          <LayoutDashboard className="w-5 h-5" strokeWidth={1.75} />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/app/ai-assistant"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl text-[10px] font-semibold transition-colors ${
              isActive ? 'bg-[#ECEFF4] text-[#1C1B29] dark:bg-white dark:text-[#1C1B29]' : 'text-slate-500'
            }`
          }
        >
          <Bot className="w-5 h-5" strokeWidth={1.75} />
          <span>AI Chat</span>
        </NavLink>

        <NavLink
          to="/app/tracking"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl text-[10px] font-semibold transition-colors ${
              isActive ? 'bg-[#ECEFF4] text-[#1C1B29] dark:bg-white dark:text-[#1C1B29]' : 'text-slate-500'
            }`
          }
        >
          <Activity className="w-5 h-5" strokeWidth={1.75} />
          <span>Vitals</span>
        </NavLink>

        <NavLink
          to="/app/medicines"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl text-[10px] font-semibold transition-colors ${
              isActive ? 'bg-[#ECEFF4] text-[#1C1B29] dark:bg-white dark:text-[#1C1B29]' : 'text-slate-500'
            }`
          }
        >
          <Pill className="w-5 h-5" strokeWidth={1.75} />
          <span>Meds</span>
        </NavLink>

        <button
          onClick={() => setSidebarOpen(true)}
          className="flex flex-col items-center gap-1 py-1.5 px-3 rounded-2xl text-[10px] font-semibold text-slate-500"
        >
          <Menu className="w-5 h-5" strokeWidth={1.75} />
          <span>More</span>
        </button>
      </nav>

      {/* Emergency SOS Modal */}
      {emergencyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1B29]/60">
          <div className="bg-white dark:bg-[#1C1B29] rounded-3xl max-w-lg w-full p-6 shadow-soft-lg space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FFDCE1] text-[#1C1B29] flex items-center justify-center">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#1C1B29] dark:text-white leading-tight">Emergency SOS Alert</h3>
                  <p className="text-xs text-rose-600 font-semibold">Immediate Medical Assistance Required</p>
                </div>
              </div>
              <button
                onClick={() => setEmergencyModalOpen(false)}
                className="p-2 rounded-2xl text-slate-400 hover:bg-[#ECEFF4] dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Dial Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <a
                href="tel:112"
                className="flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-[#FFDCE1] hover:bg-[#F9CBD2] text-[#1C1B29] font-bold text-sm transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Call 112 (National Emergency)</span>
              </a>
              <a
                href="tel:108"
                className="flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-[#FFDCE1] hover:bg-[#F9CBD2] text-[#1C1B29] font-bold text-sm transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Call 108 (Ambulance)</span>
              </a>
            </div>

            {/* Patient Medical Emergency Card */}
            <div className="p-4 rounded-2xl bg-[#F6F7FB] dark:bg-white/5 space-y-2.5 text-xs">
              <div className="font-bold text-[#1C1B29] dark:text-slate-100">Patient Emergency Information:</div>
              <div className="grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-300">
                <div><span className="text-slate-400">Name:</span> {user?.name || 'Rahul Sharma'}</div>
                <div><span className="text-slate-400">Blood Group:</span> <strong className="text-rose-600 dark:text-rose-400">{user?.blood_group || 'B+'}</strong></div>
                <div><span className="text-slate-400">Age / Gender:</span> {user?.age || 34} / {user?.gender || 'Male'}</div>
                <div><span className="text-slate-400">Emergency Contact:</span> {user?.emergency_contact?.name || 'Priya Sharma'} ({user?.emergency_contact?.phone || '+91 98765 12345'})</div>
              </div>
              <div className="pt-2 border-t border-[#ECEFF4] dark:border-white/10 text-slate-600 dark:text-slate-300">
                <span className="text-slate-400">Known Allergies:</span> {user?.allergies?.join(', ') || 'Penicillin, Peanuts'}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setEmergencyModalOpen(false)}
                className="px-5 py-2.5 rounded-2xl bg-[#ECEFF4] dark:bg-white/10 hover:bg-[#E2E6EE] dark:hover:bg-white/15 font-semibold text-xs text-[#1C1B29] dark:text-white"
              >
                Dismiss SOS Alert
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { useAuth } from './context/AuthContext';

// Public Pages
import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import DataSecurityPage from './pages/DataSecurityPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';

// App Layout & Protected User Pages
import AppLayout from './components/AppLayout';
import DashboardPage from './pages/app/DashboardPage';
import AIAssistantPage from './pages/app/AIAssistantPage';
import HealthVaultPage from './pages/app/HealthVaultPage';
import MedicinesPage from './pages/app/MedicinesPage';
import HealthTrackingPage from './pages/app/HealthTrackingPage';
import EarlyRiskPage from './pages/app/EarlyRiskPage';
import FamilyHealthPage from './pages/app/FamilyHealthPage';
import CustomerModesPage from './pages/app/CustomerModesPage';
import DoctorsPage from './pages/app/DoctorsPage';
import DiagnosticLabsPage from './pages/app/DiagnosticLabsPage';
import RewardsPage from './pages/app/RewardsPage';
import CommunityPage from './pages/app/CommunityPage';
import NotificationsPage from './pages/app/NotificationsPage';
import InsurancePage from './pages/app/InsurancePage';
import CorporateWellnessPage from './pages/app/CorporateWellnessPage';
import SupportPage from './pages/app/SupportPage';
import SubscriptionPage from './pages/app/SubscriptionPage';
import HealthReportPage from './pages/app/HealthReportPage';
import SettingsPage from './pages/app/SettingsPage';

// Admin Page
import AdminPanelPage from './pages/admin/AdminPanelPage';

// Protected Route Wrapper
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-semibold text-slate-500">Loading Wellora AI...</span>
        </div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/security" element={<DataSecurityPage />} />
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Protected User App Routes */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/app/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="ai-assistant" element={<AIAssistantPage />} />
        <Route path="records" element={<HealthVaultPage />} />
        <Route path="medicines" element={<MedicinesPage />} />
        <Route path="tracking" element={<HealthTrackingPage />} />
        <Route path="risks" element={<EarlyRiskPage />} />
        <Route path="family" element={<FamilyHealthPage />} />
        <Route path="modes" element={<CustomerModesPage />} />
        <Route path="doctors" element={<DoctorsPage />} />
        <Route path="labs" element={<DiagnosticLabsPage />} />
        <Route path="rewards" element={<RewardsPage />} />
        <Route path="community" element={<CommunityPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="insurance" element={<InsurancePage />} />
        <Route path="corporate" element={<CorporateWellnessPage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="subscription" element={<SubscriptionPage />} />
        <Route path="report" element={<HealthReportPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Admin Panel */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminPanelPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </MotionConfig>
  );
}

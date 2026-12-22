import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from './NotificationContext';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('wellora_token'));
  const [loading, setLoading] = useState(true);
  const [activeProfile, setActiveProfile] = useState(null); // null = Primary user, or object for Family Member
  const [familyMembers, setFamilyMembers] = useState([]);
  const { addToast } = useNotification();

  // Load user data on boot
  const loadUser = useCallback(async (jwtToken) => {
    try {
      setLoading(true);
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${jwtToken}` }
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        // Also fetch family members
        const famRes = await fetch('/api/user/family', {
          headers: { Authorization: `Bearer ${jwtToken}` }
        });
        const famData = await famRes.json();
        if (famData.success) {
          setFamilyMembers(famData.familyMembers);
        }
      } else {
        logout();
      }
    } catch (err) {
      console.error('Error fetching user:', err);
      logout();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadUser(token);
    } else {
      setLoading(false);
    }
  }, [token, loadUser]);

  const login = async (email, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.success) {
      localStorage.setItem('wellora_token', data.token);
      setToken(data.token);
      setUser(data.user);
      setActiveProfile(null);
      addToast({
        title: 'Welcome back!',
        message: `Signed in as ${data.user.name}`,
        type: 'success'
      });
      // Fetch family
      const famRes = await fetch('/api/user/family', {
        headers: { Authorization: `Bearer ${data.token}` }
      });
      const famData = await famRes.json();
      if (famData.success) setFamilyMembers(famData.familyMembers);
      return { success: true, user: data.user };
    } else {
      addToast({
        title: 'Login failed',
        message: data.message || 'Invalid credentials.',
        type: 'error'
      });
      return { success: false, message: data.message };
    }
  };

  const signup = async (formData) => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    const data = await res.json();
    if (data.success) {
      localStorage.setItem('wellora_token', data.token);
      setToken(data.token);
      setUser(data.user);
      setActiveProfile(null);
      addToast({
        title: 'Account Created! 🎉',
        message: 'Welcome to Wellora AI. Your health journey begins today!',
        type: 'success'
      });
      return { success: true };
    } else {
      addToast({
        title: 'Registration Failed',
        message: data.message || 'Could not complete signup.',
        type: 'error'
      });
      return { success: false, message: data.message };
    }
  };

  // Fast 1-Click Demo Login
  const demoLogin = async (role = 'user') => {
    const credentials = {
      user: { email: 'aditya@wellora.ai', password: 'password123' },
      admin: { email: 'admin@wellora.ai', password: 'admin123' },
      doctor: { email: 'doctor.mehta@wellora.ai', password: 'doctor123' },
      org_admin: { email: 'hr@techcorp.com', password: 'org123' }
    };
    const cred = credentials[role] || credentials.user;
    return await login(cred.email, cred.password);
  };

  const logout = () => {
    localStorage.removeItem('wellora_token');
    setToken(null);
    setUser(null);
    setActiveProfile(null);
    setFamilyMembers([]);
  };

  // Switch Active Profile (Primary user or Family member)
  const switchProfile = (memberOrNull) => {
    setActiveProfile(memberOrNull);
    addToast({
      title: 'Profile Switched',
      message: memberOrNull ? `Now viewing health metrics for ${memberOrNull.name} (${memberOrNull.relation})` : `Switched to your primary personal profile.`,
      type: 'info'
    });
  };

  // Switch Customer Mode (Standard, Student, Professional, Elderly, Chronic, Fitness)
  const switchMode = async (mode) => {
    if (!token) return;
    try {
      const res = await fetch('/api/auth/mode', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ mode })
      });
      const data = await res.json();
      if (data.success) {
        setUser(prev => ({ ...prev, current_mode: mode }));
        addToast({
          title: `Switched to ${mode.charAt(0).toUpperCase() + mode.slice(1)} Mode`,
          message: 'Dashboard and health reminders tailored to your lifestyle.',
          type: 'success'
        });
      }
    } catch (err) {
      console.error('Mode switch error:', err);
    }
  };

  // Upgrade Plan
  const upgradePlan = async (planName) => {
    if (!token) return;
    try {
      const res = await fetch('/api/user/plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ plan: planName })
      });
      const data = await res.json();
      if (data.success) {
        setUser(prev => ({ ...prev, plan: planName }));
        addToast({
          title: 'Plan Upgraded! 🌟',
          message: `You now have access to all ${planName.replace('_', ' ').toUpperCase()} features.`,
          type: 'success'
        });
        return true;
      }
    } catch (err) {
      console.error('Upgrade plan error:', err);
    }
    return false;
  };

  // Auth fetch wrapper
  const authFetch = useCallback(async (url, options = {}) => {
    const headers = {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`
    };
    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    return fetch(url, { ...options, headers });
  }, [token]);

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      signup,
      demoLogin,
      logout,
      activeProfile,
      switchProfile,
      familyMembers,
      setFamilyMembers,
      switchMode,
      upgradePlan,
      authFetch,
      refreshUser: () => token && loadUser(token)
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

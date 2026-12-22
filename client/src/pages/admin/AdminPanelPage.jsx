import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import Logo from '../../components/Logo';
import {
  ShieldCheck, Users, DollarSign, TrendingUp, Stethoscope,
  Building2, TestTube2, MessageSquare, AlertTriangle, Plus,
  Trash2, Check, ExternalLink, ArrowRight, BarChart3, Activity
} from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';

export default function AdminPanelPage() {
  const { authFetch, user } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'partners' | 'doctors' | 'financials'
  const [stats, setStats] = useState(null);
  const [financialTrends, setFinancialTrends] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [doctorsList, setDoctorsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add Doctor Form Modal
  const [addDocModal, setAddDocModal] = useState(false);
  const [newDoc, setNewDoc] = useState({
    name: '',
    specialty: 'Cardiologist',
    qualification: 'MBBS, MD',
    experience_years: 10,
    hospital_name: 'Max Super Specialty Hospital',
    location: 'Connaught Place, New Delhi',
    consultation_fee: 700,
    image_url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400',
    bio: 'Specialist in preventive health and lifestyle disease management.'
  });

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [sRes, uRes, dRes] = await Promise.all([
        authFetch('/api/admin/stats'),
        authFetch('/api/admin/users'),
        authFetch('/api/doctors')
      ]);

      const sData = await sRes.json();
      const uData = await uRes.json();
      const dData = await dRes.json();

      if (sData.success) {
        setStats(sData.stats);
        setFinancialTrends(sData.financialTrends || []);
      }
      if (uData.success) setUsersList(uData.users || []);
      if (dData.success) setDoctorsList(dData.doctors || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/doctors', {
        method: 'POST',
        body: JSON.stringify(newDoc)
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Doctor Added', message: data.message, type: 'success' });
        setAddDocModal(false);
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4 space-y-4">
        <ShieldCheck className="w-16 h-16 text-rose-500" />
        <h2 className="text-2xl font-bold">Admin Privileges Required</h2>
        <p className="text-xs text-slate-400">You must be logged in as an administrator to view the executive portal.</p>
        <button
          onClick={() => navigate('/login')}
          className="px-6 py-2.5 rounded-xl bg-primary-600 text-white font-bold text-xs"
        >
          Sign In with Admin Account
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 space-y-8 selection:bg-amber-500 selection:text-black">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <Logo size="md" to="/admin" />
          <span className="px-3 py-1 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 text-xs font-black uppercase tracking-wider">
            Executive Admin Control
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/app/dashboard"
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
          >
            Switch to Patient App
          </Link>
        </div>
      </div>

      {/* ADMIN NAVIGATION TABS */}
      <div className="flex rounded-2xl bg-slate-900 border border-slate-800 p-1 text-xs font-semibold overflow-x-auto">
        {[
          { id: 'overview', label: 'KPIs & Operations' },
          { id: 'financials', label: 'Revenue vs Operating Costs' },
          { id: 'users', label: 'User Directory' },
          { id: 'doctors', label: 'Verified Doctors' },
          { id: 'partners', label: 'Ecosystem Partners' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl whitespace-nowrap transition-colors ${
              activeTab === tab.id ? 'bg-amber-500 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW KPIS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPI Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-xs text-slate-400 font-semibold">Total Registered Users</div>
              <div className="text-2xl font-black text-white">{stats?.totalUsers || '1,424'}</div>
              <div className="text-[10px] text-emerald-400 font-bold">+28% YoY Growth</div>
            </div>

            <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-xs text-slate-400 font-semibold">Gross Monthly Revenue</div>
              <div className="text-2xl font-black text-amber-400">{stats?.grossMonthlyRevenue || '₹14,25,000'}</div>
              <div className="text-[10px] text-slate-400">Margin: {stats?.profitMargin || '58.4%'}</div>
            </div>

            <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-xs text-slate-400 font-semibold">Total Consultations & Telehealth</div>
              <div className="text-2xl font-black text-blue-400">{stats?.totalAppointments || '343'}</div>
              <div className="text-[10px] text-emerald-400 font-bold">98% Satisfaction</div>
            </div>

            <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-1">
              <div className="text-xs text-slate-400 font-semibold">Diagnostic Lab Bookings</div>
              <div className="text-2xl font-black text-purple-400">{stats?.totalLabBookings || '217'}</div>
              <div className="text-[10px] text-slate-400">Home collections synced</div>
            </div>
          </div>

          {/* Revenue Breakdown by Stream */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="font-bold text-base text-white">Monthly Revenue Breakdown by Vertical</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700 space-y-1">
                <span className="text-slate-400">Subscriptions (Pro & Family):</span>
                <div className="text-lg font-black text-emerald-400">₹4,65,000</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700 space-y-1">
                <span className="text-slate-400">Diagnostic Lab Commissions:</span>
                <div className="text-lg font-black text-purple-400">₹2,20,000</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700 space-y-1">
                <span className="text-slate-400">Pharmacy Partner Revenue:</span>
                <div className="text-lg font-black text-blue-400">₹2,05,000</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700 space-y-1">
                <span className="text-slate-400">Corporate Enterprise Contracts:</span>
                <div className="text-lg font-black text-amber-400">₹4,50,000</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FINANCIALS CHART (REVENUE VS OPERATING COST) */}
      {activeTab === 'financials' && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Financial Statement: Total Revenue vs Operational Costs</h2>
              <p className="text-xs text-slate-400">Covers Cloud (AWS), Clinical Salaries, Marketing, Legal/Compliance, and Support.</p>
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financialTrends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#020617', borderRadius: '12px', border: '1px solid #334155', color: '#fff', fontSize: '12px' }}
                />
                <Legend />
                <Bar dataKey="totalRevenue" fill="#10B981" name="Gross Revenue (₹)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="totalCost" fill="#F43F5E" name="Total Operational Cost (₹)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* TAB 3: USER DIRECTORY */}
      {activeTab === 'users' && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-white">Registered User Database</h2>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-3">User ID</th>
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Role</th>
                  <th className="pb-3">Active Mode</th>
                  <th className="pb-3">Points</th>
                  <th className="pb-3">Health Score</th>
                  <th className="pb-3">Plan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {usersList.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 font-mono text-slate-400">#{u.id}</td>
                    <td className="py-3 font-bold text-white">{u.name}</td>
                    <td className="py-3 text-slate-400">{u.email}</td>
                    <td className="py-3 capitalize">{u.role}</td>
                    <td className="py-3 capitalize">{u.current_mode}</td>
                    <td className="py-3 text-amber-400 font-bold">{u.points}</td>
                    <td className="py-3 text-emerald-400 font-bold">{u.health_score}/100</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-800 text-slate-200">
                        {u.plan}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: VERIFIED DOCTORS */}
      {activeTab === 'doctors' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Verified Specialist Physicians Directory</h2>
            <button
              onClick={() => setAddDocModal(true)}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Verified Doctor</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {doctorsList.map((doc) => (
              <div key={doc.id} className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center gap-3">
                  <img src={doc.image_url} alt={doc.name} className="w-12 h-12 rounded-xl object-cover" />
                  <div>
                    <h3 className="font-bold text-sm text-white">{doc.name}</h3>
                    <div className="text-xs text-amber-400 font-semibold">{doc.specialty}</div>
                    <div className="text-[10px] text-slate-400">{doc.hospital_name} · Fee ₹{doc.consultation_fee}</div>
                  </div>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2">{doc.bio}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: ECOSYSTEM PARTNERS */}
      {activeTab === 'partners' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="font-bold text-base text-white">Integrated Diagnostic Pathology Networks</h3>
            <p className="text-xs text-slate-400">Apex Pathology Labs, Max Diagnostics, Apollo Health Check Hub.</p>
            <div className="text-xs text-emerald-400 font-bold">● API Cold-Chain Vacutainer Sync Active</div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="font-bold text-base text-white">Pharmacy Fulfillment Hubs</h3>
            <p className="text-xs text-slate-400">Apollo Express, Tata 1mg, Netmeds, MedPlus.</p>
            <div className="text-xs text-emerald-400 font-bold">● 45-Minute Dispatch SLA Online</div>
          </div>
        </div>
      )}

      {/* ADD DOCTOR MODAL */}
      {addDocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-800 space-y-4 animate-in zoom-in-95 text-white">
            <h3 className="font-bold text-lg">Add Verified Doctor</h3>

            <form onSubmit={handleAddDoctor} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Doctor Full Name *</label>
                <input
                  type="text"
                  required
                  value={newDoc.name}
                  onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
                  placeholder="e.g. Dr. Siddharth Sen"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Specialty</label>
                  <input
                    type="text"
                    required
                    value={newDoc.specialty}
                    onChange={(e) => setNewDoc({ ...newDoc, specialty: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Consultation Fee (₹)</label>
                  <input
                    type="number"
                    required
                    value={newDoc.consultation_fee}
                    onChange={(e) => setNewDoc({ ...newDoc, consultation_fee: parseFloat(e.target.value) || 500 })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Hospital Affiliation</label>
                <input
                  type="text"
                  value={newDoc.hospital_name}
                  onChange={(e) => setNewDoc({ ...newDoc, hospital_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setAddDocModal(false)} className="px-4 py-2 rounded-xl border border-slate-700 font-semibold">
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold shadow">
                  Save Doctor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

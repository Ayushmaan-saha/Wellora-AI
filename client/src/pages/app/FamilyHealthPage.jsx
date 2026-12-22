import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Users, Plus, Trash2, Heart, CheckCircle2, AlertTriangle,
  UserCheck, ShieldAlert, X, ChevronRight, Sparkles, Activity
} from 'lucide-react';

export default function FamilyHealthPage() {
  const { authFetch, familyMembers, setFamilyMembers, switchProfile, activeProfile, user } = useAuth();
  const { addToast } = useNotification();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newMember, setNewMember] = useState({
    name: '',
    relation: 'spouse',
    age: 30,
    gender: 'Female',
    blood_group: 'O+',
    conditions: '',
    allergies: '',
    emergency_contact: '',
    avatar: ''
  });

  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      const condArray = newMember.conditions.split(',').map(c => c.trim()).filter(Boolean);
      const allArray = newMember.allergies.split(',').map(a => a.trim()).filter(Boolean);

      const res = await authFetch('/api/user/family', {
        method: 'POST',
        body: JSON.stringify({
          ...newMember,
          conditions: condArray,
          allergies: allArray
        })
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Family Member Added! 👨‍👩‍👧', message: data.message, type: 'success' });
        setAddModalOpen(false);
        setNewMember({
          name: '',
          relation: 'spouse',
          age: 30,
          gender: 'Female',
          blood_group: 'O+',
          conditions: '',
          allergies: '',
          emergency_contact: '',
          avatar: ''
        });
        // Refresh family list
        const famRes = await authFetch('/api/user/family');
        const famData = await famRes.json();
        if (famData.success) setFamilyMembers(famData.familyMembers);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMember = async (id) => {
    if (!window.confirm('Remove this family member profile?')) return;
    try {
      await authFetch(`/api/user/family/${id}`, { method: 'DELETE' });
      addToast({ title: 'Removed', message: 'Family member profile deleted.', type: 'info' });
      if (activeProfile?.id === id) switchProfile(null);
      const famRes = await authFetch('/api/user/family');
      const famData = await famRes.json();
      if (famData.success) setFamilyMembers(famData.familyMembers);
    } catch (e) {}
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
            <Users className="w-6 h-6 text-purple-600" />
            <span>Family Health Management</span>
          </h1>
          <p className="text-xs text-slate-500">
            One unified account to track records, medicines, and caregiver alerts for your spouse, children, and elderly parents.
          </p>
        </div>

        <button
          onClick={() => setAddModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md shadow-purple-600/30 transition-all hover:scale-105 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Family Member</span>
        </button>
      </div>

      {/* Slogan Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-900/40 via-purple-800/30 to-slate-900 border border-purple-800/40 text-purple-200 text-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-purple-400" />
          <span className="text-slogan text-xl font-bold text-white">"Healthier Individuals, Happier Families"</span>
        </div>
        <span className="text-[11px] font-semibold text-purple-300">Caregiver Alerts Active</span>
      </div>

      {/* Primary User Card */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border-2 border-primary-500 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary-600 text-white flex items-center justify-center font-black text-xl shadow-md">
              {user?.name?.charAt(0) || 'R'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-slate-900 dark:text-white">{user?.name || 'Rahul Sharma'}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary-100 dark:bg-primary-950 text-primary-700 dark:text-primary-300">
                  Primary Account Holder
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Age: {user?.age || 34} · Gender: {user?.gender || 'Male'} · Blood Group: <strong className="text-rose-600">{user?.blood_group || 'B+'}</strong>
              </div>
            </div>
          </div>

          <button
            onClick={() => switchProfile(null)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              !activeProfile
                ? 'bg-primary-600 text-white shadow'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            {!activeProfile ? '✓ Active Profile' : 'Switch to Profile'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div><span className="text-slate-400">Health Score:</span> <strong className="text-emerald-500">{user?.health_score || 86}/100</strong></div>
          <div><span className="text-slate-400">Active Mode:</span> <strong className="capitalize">{user?.current_mode || 'Standard'}</strong></div>
          <div><span className="text-slate-400">Known Conditions:</span> {user?.conditions?.join(', ') || 'None'}</div>
          <div><span className="text-slate-400">Allergies:</span> {user?.allergies?.join(', ') || 'None'}</div>
        </div>
      </div>

      {/* Family Members Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {familyMembers.map((member) => {
          const isActive = activeProfile?.id === member.id;
          return (
            <div
              key={member.id}
              className={`p-6 rounded-3xl bg-white dark:bg-slate-900 border shadow-sm flex flex-col justify-between space-y-4 transition-all ${
                isActive ? 'border-primary-500 ring-2 ring-primary-500/20' : 'border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <img src={member.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100'} alt={member.name} className="w-12 h-12 rounded-2xl object-cover" />
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">{member.name}</h3>
                      <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wide capitalize">
                        {member.relation} · Age {member.age}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteMember(member.id)}
                    className="p-1 text-slate-400 hover:text-rose-600"
                    title="Remove member"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1">
                  <div><span className="text-slate-400">Blood Group:</span> <strong className="text-rose-600">{member.blood_group}</strong></div>
                  <div><span className="text-slate-400">Conditions:</span> {member.conditions?.length ? member.conditions.join(', ') : 'None'}</div>
                  {member.relation === 'elderly' && (
                    <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 pt-1">
                      <ShieldAlert className="w-3 h-3 text-emerald-500" />
                      <span>Caregiver SOS notification active</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => switchProfile(isActive ? null : member)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 ${
                    isActive
                      ? 'bg-primary-600 text-white shadow'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span>{isActive ? '✓ Currently Viewing' : `View ${member.name}'s Dashboard`}</span>
                  {!isActive && <ChevronRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD FAMILY MEMBER MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Add Family Member</h3>
              <button onClick={() => setAddModalOpen(false)} className="p-1.5 rounded-xl text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  placeholder="e.g. Ramesh Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Relationship</label>
                  <select
                    value={newMember.relation}
                    onChange={(e) => setNewMember({ ...newMember, relation: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  >
                    <option value="spouse">Spouse</option>
                    <option value="child">Child</option>
                    <option value="parent">Parent</option>
                    <option value="elderly">Elderly Senior (Caregiver mode)</option>
                    <option value="sibling">Sibling</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Age (Years)</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    required
                    value={newMember.age}
                    onChange={(e) => setNewMember({ ...newMember, age: parseInt(e.target.value) || 30 })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Gender</label>
                  <select
                    value={newMember.gender}
                    onChange={(e) => setNewMember({ ...newMember, gender: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Blood Group</label>
                  <select
                    value={newMember.blood_group}
                    onChange={(e) => setNewMember({ ...newMember, blood_group: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  >
                    <option value="A+">A+</option>
                    <option value="B+">B+</option>
                    <option value="O+">O+</option>
                    <option value="AB+">AB+</option>
                    <option value="A-">A-</option>
                    <option value="B-">B-</option>
                    <option value="O-">O-</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Medical Conditions (comma separated)</label>
                <input
                  type="text"
                  value={newMember.conditions}
                  onChange={(e) => setNewMember({ ...newMember, conditions: e.target.value })}
                  placeholder="e.g. Type 2 Diabetes, Arthritis"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold shadow-md shadow-purple-600/30"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Pill, Plus, Clock, AlertTriangle, CheckCircle2, ShoppingBag,
  Store, Search, Trash2, Calendar, ShieldCheck, X, Check,
  Sparkles, Truck, ArrowRight, Heart
} from 'lucide-react';

export default function MedicinesPage() {
  const { authFetch, activeProfile, user } = useAuth();
  const { addToast, requestBrowserPermission } = useNotification();

  const [activeTab, setActiveTab] = useState('schedule'); // 'schedule' | 'pharmacy' | 'orders'
  const [medicines, setMedicines] = useState([]);
  const [adherenceRate, setAdherenceRate] = useState(95);
  const [loading, setLoading] = useState(true);

  // Add Medicine Modal State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newMed, setNewMed] = useState({
    name: '',
    dosage: '',
    frequency: 'Once daily',
    timings: '08:00 AM',
    food_relation: 'after_food',
    duration_days: 30,
    stock_remaining: 30,
    low_stock_threshold: 5,
    prescription_url: ''
  });

  // Pharmacy Store State
  const [pharmacies, setPharmacies] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [searchCatalog, setSearchCatalog] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('A-402, Green Glen Heights, Bengaluru 560103');

  useEffect(() => {
    fetchMedicines();
    fetchPharmacyData();
  }, [activeProfile]);

  const fetchMedicines = async () => {
    try {
      setLoading(true);
      const famQuery = activeProfile ? `?family_member_id=${activeProfile.id}` : '';
      const res = await authFetch(`/api/medicines${famQuery}`);
      const data = await res.json();
      if (data.success) {
        setMedicines(data.medicines || []);
        setAdherenceRate(data.adherenceRate || 95);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchPharmacyData = async () => {
    try {
      const [pRes, mRes, oRes] = await Promise.all([
        authFetch('/api/pharmacy/partners'),
        authFetch('/api/pharmacy/medicines'),
        authFetch('/api/pharmacy/orders')
      ]);
      const pData = await pRes.json();
      const mData = await mRes.json();
      const oData = await oRes.json();

      if (pData.success) setPharmacies(pData.pharmacies || []);
      if (mData.success) setCatalog(mData.medicines || []);
      if (oData.success) setOrders(oData.orders || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddMedicine = async (e) => {
    e.preventDefault();
    try {
      const timingsArray = newMed.timings.split(',').map(t => t.trim()).filter(Boolean);
      const res = await authFetch('/api/medicines', {
        method: 'POST',
        body: JSON.stringify({
          ...newMed,
          timings: timingsArray,
          family_member_id: activeProfile?.id
        })
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Medicine Added! 💊', message: data.message, type: 'success' });
        setAddModalOpen(false);
        setNewMed({
          name: '',
          dosage: '',
          frequency: 'Once daily',
          timings: '08:00 AM',
          food_relation: 'after_food',
          duration_days: 30,
          stock_remaining: 30,
          low_stock_threshold: 5,
          prescription_url: ''
        });
        fetchMedicines();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogDose = async (medId, time, status) => {
    try {
      const res = await authFetch(`/api/medicines/${medId}/log`, {
        method: 'POST',
        body: JSON.stringify({
          scheduled_time: time,
          status,
          family_member_id: activeProfile?.id
        })
      });
      const data = await res.json();
      if (data.success) {
        addToast({
          title: status === 'taken' ? 'Dose Taken! ✅' : 'Dose Marked Missed',
          message: data.message,
          type: status === 'taken' ? 'success' : 'warning'
        });
        fetchMedicines();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMed = async (id) => {
    if (!window.confirm('Remove this medicine from your schedule?')) return;
    try {
      await authFetch(`/api/medicines/${id}`, { method: 'DELETE' });
      addToast({ title: 'Removed', message: 'Medicine removed from schedule.', type: 'info' });
      fetchMedicines();
    } catch (e) {}
  };

  const addToCart = (item) => {
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      setCart(cart.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
    addToast({ title: 'Added to Cart 🛒', message: `${item.name} added.`, type: 'success' });
  };

  const handleCheckout = async () => {
    if (!cart.length) return;
    try {
      const res = await authFetch('/api/pharmacy/orders', {
        method: 'POST',
        body: JSON.stringify({
          pharmacy_id: 1,
          items: cart,
          delivery_address: deliveryAddress
        })
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Order Confirmed! 🚀', message: data.message, type: 'success' });
        setCart([]);
        setCartOpen(false);
        setActiveTab('orders');
        fetchPharmacyData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredCatalog = catalog.filter(m =>
    m.name.toLowerCase().includes(searchCatalog.toLowerCase()) ||
    m.category?.toLowerCase().includes(searchCatalog.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header with Adherence Metric & Tab Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
            <Pill className="w-6 h-6 text-primary-600" />
            <span>Medicine & Pharmacy Hub</span>
          </h1>
          <p className="text-xs text-slate-500">
            Smart dose schedules, refill alerts, and instant 45-min home pharmacy delivery.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Tab Switcher */}
          <div className="flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('schedule')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'schedule' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
            >
              My Meds ({medicines.length})
            </button>
            <button
              onClick={() => setActiveTab('pharmacy')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'pharmacy' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
            >
              Order Pharmacy
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'orders' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
            >
              Orders ({orders.length})
            </button>
          </div>

          {activeTab === 'schedule' && (
            <button
              onClick={() => setAddModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-600/30 transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Medicine</span>
            </button>
          )}

          {activeTab === 'pharmacy' && (
            <button
              onClick={() => setCartOpen(true)}
              className="relative px-3.5 py-2 rounded-xl bg-secondary-600 hover:bg-secondary-700 text-white font-bold text-xs shadow-md flex items-center gap-1.5"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Cart ({cart.reduce((acc, c) => acc + c.quantity, 0)})</span>
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: MEDICINE SCHEDULE & ADHERENCE */}
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          {/* Adherence Rate Banner Strip */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-primary-600 text-white flex flex-wrap items-center justify-between gap-4 shadow-lg shadow-primary-600/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-black text-lg">
                {adherenceRate}%
              </div>
              <div>
                <div className="font-bold text-sm">30-Day Medication Adherence Rate</div>
                <p className="text-xs text-emerald-100">Outstanding compliance! Timely doses protect cardiac and glycemic control.</p>
              </div>
            </div>

            <button
              onClick={requestBrowserPermission}
              className="px-3.5 py-1.5 rounded-xl bg-white text-emerald-800 font-bold text-xs hover:bg-slate-100 shadow transition-all"
            >
              Enable Browser Sound Reminders
            </button>
          </div>

          {/* Medicines Grid */}
          {medicines.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
              <Pill className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
              <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300">No Active Medications Scheduled</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Add your daily prescriptions, vitamins, or supplements to get timely dose notifications.
              </p>
              <button
                onClick={() => setAddModalOpen(true)}
                className="px-4 py-2 bg-primary-600 text-white font-bold text-xs rounded-xl hover:bg-primary-700"
              >
                + Add First Medicine
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {medicines.map((med) => {
                const timings = med.timings || ['08:00 AM'];
                return (
                  <div
                    key={med.id}
                    className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-base text-slate-900 dark:text-white leading-tight">{med.name}</h3>
                          <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">{med.dosage} · {med.frequency}</span>
                        </div>
                        <button
                          onClick={() => handleDeleteMed(med.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded"
                          title="Delete Medicine"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Timings */}
                      <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs space-y-1">
                        <div className="text-slate-500 font-semibold flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-primary-500" />
                          <span>Timings: {timings.join(', ')}</span>
                        </div>
                        <div className="text-slate-500 capitalize">
                          Food Relation: <strong>{med.food_relation?.replace('_', ' ')}</strong>
                        </div>
                      </div>

                      {/* Stock Status */}
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Stock Remaining:</span>
                        <span className={`font-bold ${med.is_low_stock ? 'text-rose-600 animate-pulse' : 'text-slate-800 dark:text-white'}`}>
                          {med.stock_remaining} doses {med.is_low_stock && '(Low!)'}
                        </span>
                      </div>

                      {med.is_low_stock && (
                        <button
                          onClick={() => setActiveTab('pharmacy')}
                          className="w-full py-2 bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 rounded-xl font-bold text-xs border border-rose-200 dark:border-rose-900 text-center hover:bg-rose-100"
                        >
                          ⚠️ 1-Click Refill from Pharmacy
                        </button>
                      )}
                    </div>

                    {/* Check Action Buttons */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                      <button
                        onClick={() => handleLogDose(med.id, timings[0], 'taken')}
                        className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow transition-colors flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Taken</span>
                      </button>

                      <button
                        onClick={() => handleLogDose(med.id, timings[0], 'missed')}
                        className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 font-semibold text-xs transition-colors"
                      >
                        Missed
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PHARMACY STORE & SEARCH */}
      {activeTab === 'pharmacy' && (
        <div className="space-y-6">
          {/* Partner Pharmacies Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {pharmacies.map((p) => (
              <div key={p.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                <img src={p.logo_url} alt={p.name} className="w-10 h-10 rounded-xl object-cover" />
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white">{p.name}</div>
                  <div className="text-[10px] text-emerald-600 font-semibold">{p.discount_percentage}% OFF · {p.delivery_time_est}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Search catalog */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchCatalog}
              onChange={(e) => setSearchCatalog(e.target.value)}
              placeholder="Search generic medicines, vitamins, testing strips, or brands..."
              className="w-full pl-10 pr-4 py-3 rounded-2xl text-xs sm:text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-primary-500 shadow-sm"
            />
          </div>

          {/* Catalog Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredCatalog.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <img src={item.image_url} alt={item.name} className="w-full h-32 rounded-2xl object-cover" />
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 capitalize">
                    {item.category}
                  </span>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">{item.name}</h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2">{item.description}</p>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-sm font-black text-slate-900 dark:text-white">₹{item.discounted_price}</span>
                    <span className="text-[10px] text-slate-400 line-through ml-1.5">₹{item.price}</span>
                  </div>
                  <button
                    onClick={() => addToCart(item)}
                    className="px-3 py-1.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow transition-all hover:scale-105"
                  >
                    + Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: USER ORDERS TRACKER */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              No orders placed yet. Browse the pharmacy catalog to purchase medicines.
            </div>
          ) : (
            orders.map((o) => (
              <div
                key={o.id}
                className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck className="w-5 h-5 text-primary-600" />
                    <div>
                      <div className="font-bold text-sm text-slate-900 dark:text-white">Order #{o.id} · {o.pharmacy_name || 'Apollo Pharmacy'}</div>
                      <div className="text-[11px] text-slate-400">Placed: {o.created_at?.substring(0, 10)}</div>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    {o.status}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1">
                  <div className="text-slate-600 dark:text-slate-300 font-semibold">Items:</div>
                  <div className="text-slate-500">
                    {o.items?.map((item, idx) => (
                      <span key={idx} className="mr-2">
                        {item.name} (x{item.quantity || 1}) ·
                      </span>
                    ))}
                  </div>
                  <div className="text-[11px] text-slate-400 pt-1">Delivery to: {o.delivery_address}</div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-500">Total Paid (with 15% discount):</span>
                  <span className="font-bold text-base text-slate-900 dark:text-white">₹{o.final_amount}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ADD MEDICINE MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Pill className="w-5 h-5 text-primary-600" />
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Add Medicine Schedule</h3>
              </div>
              <button
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMedicine} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Medicine Name *</label>
                <input
                  type="text"
                  required
                  value={newMed.name}
                  onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                  placeholder="e.g. Telmisartan or Metformin"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Dosage *</label>
                  <input
                    type="text"
                    required
                    value={newMed.dosage}
                    onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })}
                    placeholder="e.g. 40mg or 1 tablet"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Frequency</label>
                  <select
                    value={newMed.frequency}
                    onChange={(e) => setNewMed({ ...newMed, frequency: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  >
                    <option value="Once daily">Once daily</option>
                    <option value="Twice daily">Twice daily</option>
                    <option value="Three times daily">Three times daily</option>
                    <option value="Once weekly">Once weekly</option>
                    <option value="As needed (SOS)">As needed (SOS)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Timing (e.g. 08:30 AM, 08:30 PM)</label>
                  <input
                    type="text"
                    required
                    value={newMed.timings}
                    onChange={(e) => setNewMed({ ...newMed, timings: e.target.value })}
                    placeholder="08:00 AM"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Food Relation</label>
                  <select
                    value={newMed.food_relation}
                    onChange={(e) => setNewMed({ ...newMed, food_relation: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  >
                    <option value="after_food">After Food</option>
                    <option value="before_food">Before Food</option>
                    <option value="with_food">With Food</option>
                    <option value="empty_stomach">Empty Stomach</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Total Stock (Tablets)</label>
                  <input
                    type="number"
                    min="1"
                    value={newMed.stock_remaining}
                    onChange={(e) => setNewMed({ ...newMed, stock_remaining: parseInt(e.target.value) || 30 })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Low Stock Alert Level</label>
                  <input
                    type="number"
                    min="1"
                    value={newMed.low_stock_threshold}
                    onChange={(e) => setNewMed({ ...newMed, low_stock_threshold: parseInt(e.target.value) || 5 })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  />
                </div>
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
                  className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold shadow-md shadow-primary-600/30"
                >
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SHOPPING CART MODAL */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Pharmacy Cart</h3>
              <button onClick={() => setCartOpen(false)} className="p-1.5 rounded-xl text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500">Your cart is empty.</div>
            ) : (
              <div className="space-y-3 text-xs">
                {cart.map((c) => (
                  <div key={c.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <div>
                      <div className="font-bold text-slate-800 dark:text-white">{c.name}</div>
                      <div className="text-[10px] text-slate-500">₹{c.discounted_price} x {c.quantity}</div>
                    </div>
                    <span className="font-bold">₹{c.discounted_price * c.quantity}</span>
                  </div>
                ))}

                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">Delivery Address:</label>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-semibold text-[11px] flex items-center justify-between">
                  <span>Wellora 15% Member Discount Applied</span>
                  <span>-₹{Math.round(cart.reduce((acc, c) => acc + c.discounted_price * c.quantity, 0) * 0.15)}</span>
                </div>

                <div className="flex items-center justify-between text-sm font-bold pt-2">
                  <span>Total Payable:</span>
                  <span>₹{Math.round(cart.reduce((acc, c) => acc + c.discounted_price * c.quantity, 0) * 0.85)}</span>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-600/30 flex items-center justify-center gap-2"
                >
                  <span>Place 45-Min Express Order</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

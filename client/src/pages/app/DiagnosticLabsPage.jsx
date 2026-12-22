import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  TestTube2, Calendar, Clock, Home, CheckCircle2,
  FileText, Sparkles, Plus, X, Search, ShieldCheck, ArrowRight
} from 'lucide-react';

export default function DiagnosticLabsPage() {
  const { authFetch, activeProfile } = useAuth();
  const { addToast } = useNotification();

  const [tests, setTests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    date: new Date(Date.now() + 86400000).toISOString().substring(0, 10),
    time_slot: '07:30 AM - 08:30 AM',
    address: 'A-402, Green Glen Heights, Bengaluru'
  });

  useEffect(() => {
    fetchLabsData();
  }, [activeProfile]);

  const fetchLabsData = async () => {
    try {
      setLoading(true);
      const [tRes, bRes] = await Promise.all([
        authFetch('/api/labs/tests'),
        authFetch('/api/labs/bookings')
      ]);
      const tData = await tRes.json();
      const bData = await bRes.json();

      if (tData.success) setTests(tData.tests || []);
      if (bData.success) setBookings(bData.bookings || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/labs/bookings', {
        method: 'POST',
        body: JSON.stringify({
          test_id: selectedTest.id,
          booking_date: bookingForm.date,
          time_slot: bookingForm.time_slot,
          address: bookingForm.address,
          family_member_id: activeProfile?.id
        })
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Lab Booked! 🧪', message: data.message, type: 'success' });
        setBookModalOpen(false);
        fetchLabsData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
          <TestTube2 className="w-6 h-6 text-primary-600" />
          <span>Diagnostic Labs & Home Sample Collection</span>
        </h1>
        <p className="text-xs text-slate-500">
          Book certified pathology packages with free home collection. Reports sync directly to your Health Vault.
        </p>
      </div>

      {/* ACTIVE LAB BOOKINGS TRACKER */}
      {bookings.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Active Diagnostic Bookings
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">{b.test_title}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    b.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700' : 'bg-primary-100 dark:bg-primary-950 text-primary-700'
                  }`}>
                    {b.status}
                  </span>
                </div>

                <div className="text-xs text-slate-500 space-y-1">
                  <div>Date: {b.booking_date} ({b.time_slot})</div>
                  <div>Address: {b.address}</div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">₹{b.discounted_price}</span>
                  <Link
                    to="/app/records"
                    className="text-xs font-bold text-primary-600 hover:underline flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View in Health Vault</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TEST PACKAGES CATALOG */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          Available Diagnostic Test Packages
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map((test) => (
            <div
              key={test.id}
              className={`p-6 rounded-3xl bg-white dark:bg-slate-900 border shadow-sm flex flex-col justify-between space-y-4 ${
                test.is_popular ? 'border-primary-500 ring-2 ring-primary-500/20' : 'border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 uppercase">
                    {test.category}
                  </span>
                  {test.is_popular ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide bg-primary-600 text-white">
                      Top Choice
                    </span>
                  ) : null}
                </div>

                <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">{test.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{test.description}</p>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1">
                  <div className="text-slate-600 dark:text-slate-300">Biomarkers Included: <strong>{test.test_count} Tests</strong></div>
                  <div className="text-slate-600 dark:text-slate-300">Sample: <strong>{test.sample_type}</strong> (Free Home Collection)</div>
                  <div className="text-[11px] text-amber-600 dark:text-amber-400 pt-0.5">{test.preparation_info}</div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-base font-black text-slate-900 dark:text-white">₹{test.discounted_price}</span>
                  <span className="text-xs text-slate-400 line-through ml-2">₹{test.price}</span>
                </div>

                <button
                  onClick={() => { setSelectedTest(test); setBookModalOpen(true); }}
                  className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-600/20"
                >
                  Book Home Pickup
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BOOKING MODAL */}
      {bookModalOpen && selectedTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Book Home Sample Collection</h3>
                <p className="text-xs text-primary-600">{selectedTest.title}</p>
              </div>
              <button onClick={() => setBookModalOpen(false)} className="p-1.5 rounded-xl text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Collection Date *</label>
                <input
                  type="date"
                  required
                  value={bookingForm.date}
                  onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Morning Time Slot *</label>
                <select
                  value={bookingForm.time_slot}
                  onChange={(e) => setBookingForm({ ...bookingForm, time_slot: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                >
                  <option value="06:30 AM - 07:30 AM">06:30 AM - 07:30 AM (Fasting)</option>
                  <option value="07:30 AM - 08:30 AM">07:30 AM - 08:30 AM (Fasting)</option>
                  <option value="08:30 AM - 09:30 AM">08:30 AM - 09:30 AM (Fasting)</option>
                  <option value="10:00 AM - 11:30 AM">10:00 AM - 11:30 AM (Post-Prandial)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Residential Address *</label>
                <input
                  type="text"
                  required
                  value={bookingForm.address}
                  onChange={(e) => setBookingForm({ ...bookingForm, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-[11px] text-slate-500 space-y-1">
                <div>✓ Phlebotomist arrives with sealed barcoded vacutainers.</div>
                <div>✓ Digital report will automatically synchronize into your Health Vault within 24 hours.</div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-500">Package Amount:</span>
                <span className="font-bold text-base text-slate-900 dark:text-white">₹{selectedTest.discounted_price}</span>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-600/30"
              >
                Confirm Booking (+40 Pts)
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

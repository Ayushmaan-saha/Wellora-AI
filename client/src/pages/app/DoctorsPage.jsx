import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Stethoscope, Calendar, Clock, Star, MapPin, Video,
  MessageSquare, User, Check, Plus, X, Search, BookOpen,
  PhoneCall, Mic, MicOff, VideoOff, FileText, Send, Sparkles
} from 'lucide-react';

export default function DoctorsPage() {
  const { authFetch, activeProfile } = useAuth();
  const { addToast } = useNotification();

  const [activeTab, setActiveTab] = useState('directory'); // 'directory' | 'appointments' | 'articles' | 'video_room'
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [articles, setArticles] = useState([]);
  const [searchDoc, setSearchDoc] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [loading, setLoading] = useState(true);

  // Booking Modal
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    date: new Date(Date.now() + 86400000).toISOString().substring(0, 10),
    time_slot: '10:00 AM',
    type: 'video',
    symptoms_reason: ''
  });

  // Video Consultation Room State
  const [activeCallDoctor, setActiveCallDoctor] = useState(null);
  const [videoMuted, setVideoMuted] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [telehealthChat, setTelehealthChat] = useState([
    { sender: 'doctor', message: 'Hello! I am Dr. Ananya Mehta. I am reviewing your blood pressure logs from the past week.' }
  ]);
  const [chatInput, setChatInput] = useState('');

  const specialties = ['All', 'Cardiologist', 'General Physician', 'Dermatologist', 'Orthopedic', 'Psychiatrist'];

  useEffect(() => {
    fetchDoctors();
    fetchAppointments();
    fetchArticles();
  }, [activeProfile, selectedSpecialty, searchDoc]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const specQuery = selectedSpecialty !== 'All' ? `?specialty=${selectedSpecialty}` : '';
      const searchParam = searchDoc ? `${specQuery ? '&' : '?'}search=${encodeURIComponent(searchDoc)}` : '';
      const res = await authFetch(`/api/doctors${specQuery}${searchParam}`);
      const data = await res.json();
      if (data.success) setDoctors(data.doctors || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      const res = await authFetch('/api/doctors/appointments');
      const data = await res.json();
      if (data.success) setAppointments(data.appointments || []);
    } catch (e) {}
  };

  const fetchArticles = async () => {
    try {
      const res = await authFetch('/api/doctors/articles');
      const data = await res.json();
      if (data.success) setArticles(data.articles || []);
    } catch (e) {}
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/doctors/appointments', {
        method: 'POST',
        body: JSON.stringify({
          doctor_id: selectedDoctor.id,
          appointment_date: bookingForm.date,
          time_slot: bookingForm.time_slot,
          type: bookingForm.type,
          symptoms_reason: bookingForm.symptoms_reason,
          family_member_id: activeProfile?.id
        })
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Appointment Booked! 🩺', message: data.message, type: 'success' });
        setBookModalOpen(false);
        fetchAppointments();
        setActiveTab('appointments');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelApt = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      const res = await authFetch(`/api/doctors/appointments/${id}/cancel`, { method: 'PATCH' });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Cancelled', message: data.message, type: 'info' });
        fetchAppointments();
      }
    } catch (e) {}
  };

  const handleSendTelehealthChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const newMsg = { sender: 'user', message: chatInput };
    setTelehealthChat([...telehealthChat, newMsg]);
    setChatInput('');

    setTimeout(() => {
      setTelehealthChat(prev => [
        ...prev,
        { sender: 'doctor', message: 'I see. Your systolic trend is normalizing well. Let us maintain Telmisartan 40mg and continue 10k daily steps.' }
      ]);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
            <Stethoscope className="w-6 h-6 text-primary-600" />
            <span>Doctors & Telehealth Consultations</span>
          </h1>
          <p className="text-xs text-slate-500">
            Book appointments with board-certified physicians, join video telehealth rooms, and read verified medical articles.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('directory')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'directory' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
          >
            Find Doctor
          </button>
          <button
            onClick={() => setActiveTab('appointments')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'appointments' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
          >
            My Appointments ({appointments.length})
          </button>
          <button
            onClick={() => setActiveTab('articles')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'articles' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
          >
            Doctor Articles
          </button>
        </div>
      </div>

      {/* TAB 1: DOCTORS DIRECTORY */}
      {activeTab === 'directory' && (
        <div className="space-y-6">
          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {specialties.map((spec) => (
                <button
                  key={spec}
                  onClick={() => setSelectedSpecialty(spec)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedSpecialty === spec
                      ? 'bg-primary-600 text-white shadow'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchDoc}
                onChange={(e) => setSearchDoc(e.target.value)}
                placeholder="Search doctors, hospitals..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>

          {/* Doctors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doc) => (
              <div
                key={doc.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-primary-400 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-4">
                    <img src={doc.image_url} alt={doc.name} className="w-16 h-16 rounded-2xl object-cover shadow" />
                    <div>
                      <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span>{doc.rating}</span>
                        <span className="text-slate-400 font-normal">({doc.review_count})</span>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{doc.name}</h3>
                      <div className="text-xs font-semibold text-primary-600 dark:text-primary-400">{doc.specialty}</div>
                      <div className="text-[11px] text-slate-400">{doc.qualification} · {doc.experience_years} yrs exp</div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                    {doc.bio}
                  </p>

                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-[11px] space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span>{doc.hospital_name}, {doc.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span>Available: {doc.available_days?.join(', ')}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Consultation Fee</span>
                    <span className="font-bold text-base text-slate-900 dark:text-white">₹{doc.consultation_fee}</span>
                  </div>

                  <button
                    onClick={() => { setSelectedDoctor(doc); setBookModalOpen(true); }}
                    className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-600/20 transition-all hover:scale-105"
                  >
                    Book Appointment
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: MY APPOINTMENTS */}
      {activeTab === 'appointments' && (
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
              No appointments booked. Select a doctor to schedule your consultation.
            </div>
          ) : (
            appointments.map((apt) => (
              <div
                key={apt.id}
                className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img src={apt.doctor_image} alt={apt.doctor_name} className="w-14 h-14 rounded-2xl object-cover" />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">{apt.doctor_name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        apt.status === 'upcoming' ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {apt.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">{apt.specialty} · {apt.hospital_name}</div>
                    <div className="text-xs font-semibold text-primary-600 flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{apt.appointment_date} at {apt.time_slot} ({apt.type.toUpperCase()})</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  {apt.type === 'video' && apt.status === 'upcoming' && (
                    <button
                      onClick={() => {
                        setActiveCallDoctor(apt);
                        setActiveTab('video_room');
                      }}
                      className="px-4 py-2 bg-secondary-600 hover:bg-secondary-700 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
                    >
                      <Video className="w-4 h-4" />
                      <span>Enter Video Room</span>
                    </button>
                  )}

                  {apt.status === 'upcoming' && (
                    <button
                      onClick={() => handleCancelApt(apt.id)}
                      className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 text-xs font-semibold hover:bg-rose-50 hover:text-rose-600"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: DOCTOR HEALTH ARTICLES */}
      {activeTab === 'articles' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {articles.map((art) => (
            <div
              key={art.id}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-primary-50 dark:bg-primary-950 text-primary-600 uppercase">
                  {art.category}
                </span>
                <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">{art.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{art.snippet}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src={art.doctor_image} alt={art.doctor_name} className="w-7 h-7 rounded-full object-cover" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{art.doctor_name}</span>
                </div>
                <span className="text-[10px] text-slate-400">{art.read_time}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: SIMULATED VIDEO CONSULTATION ROOM */}
      {activeTab === 'video_room' && (
        <div className="p-6 rounded-3xl bg-slate-950 text-white shadow-2xl border border-slate-800 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold">Telehealth Video Consultation Room</h2>
              <p className="text-xs text-slate-400">Dr. Ananya Mehta (Cardiologist) · Session Active</p>
            </div>
            <button
              onClick={() => setActiveTab('appointments')}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 text-xs font-semibold hover:bg-slate-700"
            >
              Exit Call
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Video Streams */}
            <div className="lg:col-span-2 space-y-4">
              <div className="relative aspect-video rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center">
                <img
                  src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800"
                  alt="Doctor Stream"
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute top-4 left-4 px-3 py-1 rounded-xl bg-black/60 backdrop-blur text-xs font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Dr. Ananya Mehta (Consultant)</span>
                </div>

                {/* Patient Small Picture in Picture */}
                <div className="absolute bottom-4 right-4 w-32 h-24 rounded-xl bg-slate-800 border-2 border-slate-700 overflow-hidden flex items-center justify-center text-xs">
                  {videoMuted ? (
                    <VideoOff className="w-6 h-6 text-slate-500" />
                  ) : (
                    <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200" alt="Self" className="w-full h-full object-cover" />
                  )}
                </div>
              </div>

              {/* Call Controls */}
              <div className="flex items-center justify-center gap-4 py-2">
                <button
                  onClick={() => setAudioMuted(!audioMuted)}
                  className={`p-3.5 rounded-2xl ${audioMuted ? 'bg-rose-600' : 'bg-slate-800 hover:bg-slate-700'}`}
                >
                  {audioMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => setVideoMuted(!videoMuted)}
                  className={`p-3.5 rounded-2xl ${videoMuted ? 'bg-rose-600' : 'bg-slate-800 hover:bg-slate-700'}`}
                >
                  {videoMuted ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                </button>
                <button
                  onClick={() => setActiveTab('appointments')}
                  className="px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 font-bold text-xs"
                >
                  End Consultation
                </button>
              </div>
            </div>

            {/* In-Call Consultation Chat & Prescription Notes */}
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-4">
              <div className="font-bold text-xs uppercase tracking-wider text-primary-400">Clinical Consultation Notes</div>
              <div className="flex-1 space-y-3 overflow-y-auto max-h-64 text-xs">
                {telehealthChat.map((m, i) => (
                  <div key={i} className={`p-3 rounded-xl ${m.sender === 'doctor' ? 'bg-slate-800 text-slate-200' : 'bg-primary-600 text-white'}`}>
                    <strong className="block text-[10px] opacity-75">{m.sender === 'doctor' ? 'Dr. Mehta' : 'You'}</strong>
                    <div>{m.message}</div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendTelehealthChat} className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type note to doctor..."
                  className="flex-1 px-3 py-2 rounded-xl text-xs bg-slate-800 border border-slate-700 text-white focus:outline-none"
                />
                <button type="submit" className="p-2 rounded-xl bg-primary-600 text-white">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* BOOK APPOINTMENT MODAL */}
      {bookModalOpen && selectedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Book Appointment</h3>
                <p className="text-xs text-primary-600">{selectedDoctor.name} · {selectedDoctor.specialty}</p>
              </div>
              <button onClick={() => setBookModalOpen(false)} className="p-1.5 rounded-xl text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBookSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Consultation Date *</label>
                <input
                  type="date"
                  required
                  value={bookingForm.date}
                  onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Available Time Slot *</label>
                <select
                  value={bookingForm.time_slot}
                  onChange={(e) => setBookingForm({ ...bookingForm, time_slot: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                >
                  {selectedDoctor.available_slots?.map((s, i) => (
                    <option key={i} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Consultation Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBookingForm({ ...bookingForm, type: 'video' })}
                    className={`py-2 rounded-xl font-bold ${bookingForm.type === 'video' ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}
                  >
                    Video Telehealth
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingForm({ ...bookingForm, type: 'in_person' })}
                    className={`py-2 rounded-xl font-bold ${bookingForm.type === 'in_person' ? 'bg-primary-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}
                  >
                    In-Clinic Visit
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Reason for Consultation / Symptoms</label>
                <textarea
                  rows="2"
                  value={bookingForm.symptoms_reason}
                  onChange={(e) => setBookingForm({ ...bookingForm, symptoms_reason: e.target.value })}
                  placeholder="e.g. Follow-up on blood pressure stabilization and lipid profile review"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                ></textarea>
              </div>

              <div className="flex items-center justify-between text-xs pt-2">
                <span className="text-slate-500">Consultation Fee:</span>
                <span className="font-bold text-base text-slate-900 dark:text-white">₹{selectedDoctor.consultation_fee}</span>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md"
              >
                Confirm & Book (+25 Pts)
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

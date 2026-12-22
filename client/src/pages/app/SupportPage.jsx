import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  HelpCircle, MessageSquare, ThumbsUp, Send, Plus,
  CheckCircle2, Clock, AlertTriangle, ShieldCheck, X, ChevronDown
} from 'lucide-react';

export default function SupportPage() {
  const { authFetch, user } = useAuth();
  const { addToast } = useNotification();

  const [activeTab, setActiveTab] = useState('tickets'); // 'tickets' | 'feedback' | 'faq'
  const [tickets, setTickets] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Ticket Modal State
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [newTicket, setNewTicket] = useState({
    subject: '',
    category: 'General',
    priority: 'medium',
    message: ''
  });

  // Feature Request Modal State
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [newFeedback, setNewFeedback] = useState({
    title: '',
    description: '',
    category: 'AI & Tracking'
  });

  useEffect(() => {
    fetchSupportData();
  }, []);

  const fetchSupportData = async () => {
    try {
      setLoading(true);
      const [tRes, fRes] = await Promise.all([
        authFetch('/api/support/tickets'),
        authFetch('/api/support/feedback')
      ]);
      const tData = await tRes.json();
      const fData = await fRes.json();

      if (tData.success) setTickets(tData.tickets || []);
      if (fData.success) setFeedbacks(fData.feedbacks || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/support/tickets', {
        method: 'POST',
        body: JSON.stringify(newTicket)
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Ticket Created! 🎫', message: data.message, type: 'success' });
        setTicketModalOpen(false);
        setNewTicket({ subject: '', category: 'General', priority: 'medium', message: '' });
        fetchSupportData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateFeedback = async (e) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/support/feedback', {
        method: 'POST',
        body: JSON.stringify(newFeedback)
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Feature Request Added! 💡', message: data.message, type: 'success' });
        setFeedbackModalOpen(false);
        setNewFeedback({ title: '', description: '', category: 'AI & Tracking' });
        fetchSupportData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpvote = async (id) => {
    try {
      const res = await authFetch(`/api/support/feedback/${id}/upvote`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Upvoted! 👍', message: 'Thanks for supporting community feature requests.', type: 'info' });
        fetchSupportData();
      }
    } catch (e) {}
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
            <HelpCircle className="w-6 h-6 text-primary-600" />
            <span>Customer Support & Community Feature Voting</span>
          </h1>
          <p className="text-xs text-slate-500">
            Submit medical record support tickets, live-chat with specialists, and vote on upcoming Wellora features.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('tickets')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'tickets' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
          >
            My Tickets ({tickets.length})
          </button>
          <button
            onClick={() => setActiveTab('feedback')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'feedback' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
          >
            Feature Voting Board
          </button>
          <button
            onClick={() => setActiveTab('faq')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'faq' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
          >
            Help FAQ
          </button>
        </div>
      </div>

      {/* TAB 1: SUPPORT TICKETS */}
      {activeTab === 'tickets' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Active Support Inquiries
            </h2>
            <button
              onClick={() => setTicketModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Ticket</span>
            </button>
          </div>

          {tickets.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              No support tickets found. Click "Create New Ticket" if you need technical or medical record assistance.
            </div>
          ) : (
            tickets.map((t) => (
              <div
                key={t.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-primary-600 uppercase tracking-wide">
                      Ticket #{t.id} · {t.category} · Priority: {t.priority}
                    </span>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white mt-0.5">{t.subject}</h3>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    t.status === 'open' ? 'bg-amber-100 dark:bg-amber-950 text-amber-700' : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700'
                  }`}>
                    {t.status}
                  </span>
                </div>

                {/* Conversation Thread */}
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {t.messages?.map((m, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-2xl text-xs space-y-0.5 ${
                        m.sender === 'agent' ? 'bg-primary-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200' : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="font-bold text-[10px] text-primary-600">
                        {m.sender === 'agent' ? 'Wellora Care Agent' : 'You'} · {m.timestamp}
                      </div>
                      <p>{m.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: FEATURE REQUESTS VOTING BOARD */}
      {activeTab === 'feedback' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Community Feature Request Board</h2>
              <p className="text-xs text-slate-500">Upvote features you want prioritized in upcoming Wellora releases.</p>
            </div>
            <button
              onClick={() => setFeedbackModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Suggest Feature</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {feedbacks.map((f) => (
              <div
                key={f.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600">
                      {f.category}
                    </span>
                    <span className="text-[10px] font-bold uppercase text-primary-600 bg-primary-50 dark:bg-primary-950 px-2 py-0.5 rounded-full">
                      {f.status?.replace('_', ' ')}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{f.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-400">By {f.user_name || 'Member'}</span>
                  <button
                    onClick={() => handleUpvote(f.id)}
                    className="px-3 py-1.5 rounded-xl bg-primary-50 dark:bg-primary-950 hover:bg-primary-100 text-primary-700 dark:text-primary-300 font-bold text-xs flex items-center gap-1.5 transition-transform hover:scale-105"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{f.upvotes || 1} Upvotes</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: FAQ */}
      {activeTab === 'faq' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Help & Troubleshooting Guides</h2>
          <div className="space-y-3 text-xs text-slate-600 dark:text-slate-400">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
              <strong className="block text-slate-800 dark:text-slate-200">How do I export my health summary to share with my doctor?</strong>
              <p>Navigate to the "Health Summary Report" tab on the sidebar. You can generate a clean 1-page PDF Passport with your blood pressure trends, active medications, and emergency facts.</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
              <strong className="block text-slate-800 dark:text-slate-200">What happens when my medicine stock runs low?</strong>
              <p>Wellora automatically calculates remaining doses from your daily checklist. When stock reaches 5 or fewer days, you will receive an automatic refill warning and can order home delivery with 1 click.</p>
            </div>
          </div>
        </div>
      )}

      {/* NEW TICKET MODAL */}
      {ticketModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in zoom-in-95">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Create Support Ticket</h3>

            <form onSubmit={handleCreateTicket} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={newTicket.subject}
                  onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
                  placeholder="e.g. Question about diagnostic lab home collection"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={newTicket.category}
                    onChange={(e) => setNewTicket({ ...newTicket, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    <option value="Appointments">Appointments</option>
                    <option value="Medical Records">Medical Records</option>
                    <option value="Pharmacy Orders">Pharmacy Orders</option>
                    <option value="Technical">Technical</option>
                    <option value="Billing">Billing</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Priority</label>
                  <select
                    value={newTicket.priority}
                    onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Message Description *</label>
                <textarea
                  required
                  rows="3"
                  value={newTicket.message}
                  onChange={(e) => setNewTicket({ ...newTicket, message: e.target.value })}
                  placeholder="Describe your issue or question in detail..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setTicketModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold">
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold shadow-md">
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW FEATURE REQUEST MODAL */}
      {feedbackModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in zoom-in-95">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Suggest New Feature</h3>

            <form onSubmit={handleCreateFeedback} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Feature Title *</label>
                <input
                  type="text"
                  required
                  value={newFeedback.title}
                  onChange={(e) => setNewFeedback({ ...newFeedback, title: e.target.value })}
                  placeholder="e.g. Voice AI reminder on WhatsApp"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                <select
                  value={newFeedback.category}
                  onChange={(e) => setNewFeedback({ ...newFeedback, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <option value="AI & Tracking">AI & Tracking</option>
                  <option value="Medicines & Reminders">Medicines & Reminders</option>
                  <option value="Family Health">Family Health</option>
                  <option value="Telehealth & Doctors">Telehealth & Doctors</option>
                  <option value="Wearables">Wearables</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Why is this feature helpful? *</label>
                <textarea
                  required
                  rows="3"
                  value={newFeedback.description}
                  onChange={(e) => setNewFeedback({ ...newFeedback, description: e.target.value })}
                  placeholder="Explain how this feature improves patient health and convenience..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setFeedbackModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold">
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold shadow-md">
                  Submit to Voting Board
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

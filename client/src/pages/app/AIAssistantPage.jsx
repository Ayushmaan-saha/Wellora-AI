import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  Bot, Send, Mic, MicOff, Sparkles, Trash2, ShieldAlert,
  PhoneCall, Globe, Plus, ChevronLeft, Copy, RefreshCw,
  ThumbsUp, ThumbsDown, MessageSquare, Upload, Pill,
  AlertTriangle, CheckCircle, Volume2, X, Crown, Key, ExternalLink, Sparkle
} from 'lucide-react';

// ─── Simple markdown renderer ────────────────────────────────────────────────
function renderMarkdown(text) {
  if (!text) return '';
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^### (.+)$/gm, '<h3 class="font-bold text-sm mt-2 mb-1">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="font-bold text-sm mt-2 mb-1">$2</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="font-bold text-base mt-2 mb-1">$1</h1>')
    .replace(/^- (.+)$/gm, '<li class="ml-3 list-disc">$1</li>')
    .replace(/^(\d+)\. (.+)$/gm, '<li class="ml-3 list-decimal">$2</li>')
    .replace(/\n/g, '<br/>');
}

function MessageContent({ text }) {
  return (
    <div
      className="prose prose-sm max-w-none text-inherit leading-relaxed"
      dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }}
    />
  );
}

const QUICK_PROMPTS = [
  { label: '🩺 My BP trend', prompt: 'Analyze my blood pressure trend from the past 7 days and give insights.' },
  { label: '🩸 Blood sugar targets', prompt: 'What are healthy fasting and post-meal blood sugar ranges for an adult?' },
  { label: '🥗 DASH diet plan', prompt: 'Give me a one-day DASH diet plan to help lower blood pressure.' },
  { label: '😴 Better sleep', prompt: 'Give me evidence-based tips to improve my sleep quality.' },
  { label: '💊 Medicine timing', prompt: 'Review my active medicines and advise on best timing and food interactions.' },
  { label: '🏃 Workout for BP', prompt: 'Suggest a safe 30-minute exercise routine suitable for someone with mild hypertension.' },
  { label: '🇮🇳 हिंदी में सलाह', prompt: 'मुझे उच्च रक्तचाप और तनाव को नियंत्रित करने के घरेलू उपाय बताएं।' },
];

export default function AIAssistantPage() {
  const { user, authFetch } = useAuth();
  const { addToast } = useNotification();

  // Conversation state
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Input state
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('en');
  const [isListening, setIsListening] = useState(false);
  const [emergencyAlert, setEmergencyAlert] = useState(null);

  // UI & Gemini state
  const [geminiMode, setGeminiMode] = useState(false);
  const [geminiModelName, setGeminiModelName] = useState('gemini-1.5-flash');
  const [rateLimited, setRateLimited] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [keySaving, setKeySaving] = useState(false);
  const [localApiKey, setLocalApiKey] = useState(() => localStorage.getItem('wellora_gemini_key') || '');

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  // ── Init ─────────────────────────────────────
  useEffect(() => {
    checkStatus();
    loadConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const checkStatus = async () => {
    try {
      const res = await authFetch('/api/assistant/status');
      const data = await res.json();
      if (data.success) {
        setGeminiMode(Boolean(data.geminiAvailable || localApiKey));
        if (data.model) setGeminiModelName(data.model);
      }
    } catch (_) {}
  };

  const loadConversations = async () => {
    try {
      const res = await authFetch('/api/assistant/conversations');
      const data = await res.json();
      if (data.success) {
        setConversations(data.conversations);
        if (data.conversations.length > 0) {
          loadConversation(data.conversations[0].id);
        } else {
          startNewConversation();
        }
      }
    } catch (e) {
      console.error(e);
      startWelcome();
    }
  };

  const loadConversation = async (id) => {
    try {
      const res = await authFetch(`/api/assistant/conversations/${id}`);
      const data = await res.json();
      if (data.success) {
        setActiveConvId(id);
        setMessages(data.messages.map(m => ({
          id: m.id,
          role: m.role,
          message: m.content,
          isEmergency: !!m.is_emergency,
          isFallback: !!m.is_fallback,
          feedback: m.feedback,
        })));
        setSidebarOpen(false);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const startNewConversation = async () => {
    try {
      const res = await authFetch('/api/assistant/conversations', {
        method: 'POST',
        body: JSON.stringify({})
      });
      const data = await res.json();
      if (data.success) {
        setActiveConvId(data.conversation.id);
        setConversations(prev => [data.conversation, ...prev]);
        setMessages([]);
        startWelcome();
        setSidebarOpen(false);
      }
    } catch (e) {
      startWelcome();
    }
  };

  const startWelcome = () => {
    setMessages([{
      role: 'assistant',
      message: `Hello ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm **Wellora AI**, your personal health & well-being assistant.\n\nI have access to your anonymised health profile to give you personalised guidance. Ask me about:\n- **Vitals & Biomarkers** (BP, blood sugar, heart rate)\n- **Medicines & Schedules**\n- **Symptoms & Triage**\n- **Nutrition & DASH Diet**\n- **Sleep & Stress Management**\n- **Fitness & Workout Plans**\n\nHow can I help you today?`,
      isFallback: false,
    }]);
  };

  const deleteConversation = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await authFetch(`/api/assistant/conversations/${id}`, { method: 'DELETE' });
      setConversations(prev => prev.filter(c => c.id !== id));
      if (activeConvId === id) startNewConversation();
    } catch (_) {}
  };

  // ── Save Gemini API Key ──────────────────────
  const handleSaveApiKey = async (e) => {
    e?.preventDefault();
    if (!apiKeyInput.trim()) {
      addToast({ title: 'Input Needed', message: 'Please paste your Gemini API key.', type: 'warning' });
      return;
    }
    setKeySaving(true);
    try {
      const res = await authFetch('/api/assistant/set-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: apiKeyInput.trim(), model: geminiModelName })
      });
      const data = await res.json();
      setKeySaving(false);
      if (data.success) {
        localStorage.setItem('wellora_gemini_key', apiKeyInput.trim());
        setLocalApiKey(apiKeyInput.trim());
        setGeminiMode(true);
        setShowKeyModal(false);
        setApiKeyInput('');
        addToast({ title: 'Gemini Connected! 🌟', message: 'Google Gemini AI is now active on your account.', type: 'success' });
      } else {
        addToast({ title: 'Verification Failed', message: data.message || 'Could not verify API key.', type: 'error' });
      }
    } catch (err) {
      setKeySaving(false);
      addToast({ title: 'Error', message: 'Could not connect to server.', type: 'error' });
    }
  };

  const handleClearKey = () => {
    localStorage.removeItem('wellora_gemini_key');
    setLocalApiKey('');
    setShowKeyModal(false);
    checkStatus();
    addToast({ title: 'Key Removed', message: 'Switched to built-in Clinical Health Engine.', type: 'info' });
  };

  // ── Send message (Simple, robust JSON path) ───
  const handleSend = useCallback(async (textToSend) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;
    setInput('');
    setEmergencyAlert(null);
    setRateLimited(false);

    const userMsg = { role: 'user', message: text };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await authFetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          conversationId: activeConvId,
          language,
          apiKey: localApiKey || undefined
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (data.success) {
        const assistantMsg = {
          role: 'assistant',
          message: data.reply,
          isEmergency: Boolean(data.isEmergency),
          isFallback: Boolean(data.isFallback),
          source: data.source || (data.isFallback ? 'clinical_engine' : 'gemini'),
        };
        setMessages(prev => [...prev, assistantMsg]);
        if (data.isEmergency) setEmergencyAlert(true);
        if (data.rateLimited) setRateLimited(true);
        loadConversations();
      } else {
        addToast({ title: 'Notice', message: data.message || 'Could not get AI response.', type: 'warning' });
      }
    } catch (err) {
      setLoading(false);
      addToast({ title: 'Network Error', message: 'Could not connect to AI service. Please try again.', type: 'error' });
    }
  }, [input, loading, activeConvId, language, authFetch, addToast, localApiKey]);

  // ── Voice input ───────────────────────────────
  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      addToast({ title: 'Not Supported', message: 'Voice input is not supported in this browser.', type: 'warning' });
      return;
    }
    if (isListening) { setIsListening(false); return; }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => { setIsListening(false); };
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      handleSend(transcript);
    };
    recognition.start();
  };

  // ── Text-to-speech ────────────────────────────
  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/[*#_`]/g, '').replace(/<[^>]*>/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    utter.rate = 1.0;
    window.speechSynthesis.speak(utter);
  };

  // ── Copy message ──────────────────────────────
  const copyMessage = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedId(idx);
    setTimeout(() => setCopiedId(null), 2000);
    addToast({ title: 'Copied!', message: 'Message copied to clipboard.', type: 'success' });
  };

  // ── Feedback ──────────────────────────────────
  const sendFeedback = async (msgId, feedback) => {
    try {
      await authFetch(`/api/assistant/messages/${msgId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback })
      });
      setMessages(prev => prev.map(m => m.id === msgId ? { ...m, feedback } : m));
    } catch (_) {}
  };

  // ── File upload / report explanation ──────────
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('userNote', 'Please explain this document in simple terms.');

    setLoading(true);
    setMessages(prev => [...prev, { role: 'user', message: `📎 Uploaded: ${file.name}` }]);

    try {
      const res = await authFetch('/api/assistant/explain-report', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      setLoading(false);
      if (data.success) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          message: data.explanation,
          isFallback: data.isFallback,
        }]);
      } else {
        addToast({ title: 'Upload Failed', message: data.message || 'Could not analyze document.', type: 'error' });
      }
    } catch (err) {
      setLoading(false);
      addToast({ title: 'Error', message: 'Failed to upload document.', type: 'error' });
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-white dark:bg-slate-900 overflow-hidden relative">

      {/* ── Sidebar: Conversation History ────────── */}
      <div className={`
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        transition-transform duration-200 ease-in-out
        w-64 bg-slate-100/80 dark:bg-slate-800/60 border-r border-slate-200 dark:border-slate-800
        flex flex-col flex-shrink-0 z-30
        absolute md:relative inset-y-0 left-0
      `}>
        <div className="p-3 border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={startNewConversation}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" /> New Consultation
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {conversations.map(conv => (
            <div
              key={conv.id}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') loadConversation(conv.id); }}
              onClick={() => loadConversation(conv.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-colors flex items-center justify-between gap-2 group cursor-pointer ${
                activeConvId === conv.id
                  ? 'bg-primary-100 dark:bg-primary-950 text-primary-700 dark:text-primary-300 font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-700/60'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <MessageSquare className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{conv.title || 'New Consultation'}</span>
              </div>
              <button
                type="button"
                onClick={(e) => deleteConversation(conv.id, e)}
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-all flex-shrink-0"
                title="Delete chat"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {conversations.length === 0 && (
            <p className="text-center text-xs text-slate-400 py-8">No chats yet</p>
          )}
        </div>
      </div>

      {/* ── Main Chat Area ──────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0">

        {/* Header */}
        <div className="p-3 sm:px-5 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(prev => !prev)}
              className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <ChevronLeft className={`w-4 h-4 transition-transform ${sidebarOpen ? '' : 'rotate-180'}`} />
            </button>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-secondary-600 text-white flex items-center justify-center shadow-md shadow-primary-500/20 flex-shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-sm text-slate-900 dark:text-white">Wellora AI Assistant</h2>
                {geminiMode ? (
                  <span className="flex items-center gap-1 text-[11px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-semibold px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Gemini Active
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[11px] bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-semibold px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    Clinical Engine
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                {geminiMode ? `Powered by Google Gemini (${geminiModelName})` : 'Instant Clinical Health Guidance · Add key for Live Gemini'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Gemini Setup Button */}
            <button
              onClick={() => { setApiKeyInput(localApiKey); setShowKeyModal(true); }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-primary-500 text-slate-700 dark:text-slate-300 transition-all shadow-2xs"
              title="Configure Gemini API Key"
            >
              <Key className="w-3.5 h-3.5 text-primary-600" />
              <span className="hidden sm:inline">{geminiMode ? 'Gemini Key' : 'Connect Gemini'}</span>
            </button>

            {/* Language switcher */}
            <div className="flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-0.5 text-xs font-bold shadow-2xs">
              {['en', 'hi'].map(lang => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`px-2.5 py-1 rounded-lg transition-colors ${language === lang ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
                >
                  {lang === 'en' ? 'EN' : 'हिं'}
                </button>
              ))}
            </div>

            {/* Upload report */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-xl text-slate-500 hover:text-primary-600 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              title="Upload prescription or lab report for explanation"
            >
              <Upload className="w-4 h-4" />
            </button>
            <input ref={fileInputRef} type="file" className="hidden" accept="image/*,.pdf" onChange={handleFileUpload} />
          </div>
        </div>

        {/* Emergency banner */}
        {emergencyAlert && (
          <div className="flex items-center justify-between gap-3 px-4 py-3 bg-rose-600 text-white animate-in slide-in-from-top-2">
            <div className="flex items-center gap-2 text-xs">
              <ShieldAlert className="w-5 h-5 animate-bounce flex-shrink-0" />
              <strong>EMERGENCY: Please call 112 / 108 or go to your nearest Emergency Room immediately.</strong>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <a href="tel:112" className="px-3 py-1.5 rounded-lg bg-white text-rose-700 font-black text-xs hover:bg-rose-50 flex items-center gap-1">
                <PhoneCall className="w-3.5 h-3.5" /> 112
              </a>
              <button onClick={() => setEmergencyAlert(null)} className="p-1 rounded hover:bg-white/20">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Rate limit banner */}
        {rateLimited && (
          <div className="flex items-center justify-between gap-3 px-4 py-2 bg-amber-500 text-white text-xs">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4" />
              <span>You've reached your daily free AI message limit. Upgrade to Premium for unlimited conversations!</span>
            </div>
            <button onClick={() => setRateLimited(false)} className="p-0.5 rounded hover:bg-white/20 flex-shrink-0"><X className="w-3.5 h-3.5" /></button>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div key={idx} className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-primary-100 dark:bg-primary-950 text-primary-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-xl group relative ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                  <div className={`px-4 py-3 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-xs ${
                    isUser
                      ? 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-br-none'
                      : msg.isEmergency
                        ? 'bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100 rounded-bl-none'
                        : 'bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 rounded-bl-none border border-slate-200/60 dark:border-slate-700/60'
                  }`}>
                    {isUser
                      ? <span>{msg.message}</span>
                      : <MessageContent text={msg.message} />
                    }
                  </div>

                  {/* Actions for assistant messages */}
                  {!isUser && (
                    <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => copyMessage(msg.message, idx)}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        title="Copy"
                      >
                        {copiedId === idx ? <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => speakText(msg.message)}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        title="Listen"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      {msg.id && (
                        <>
                          <button
                            onClick={() => sendFeedback(msg.id, 1)}
                            className={`p-1 rounded-lg transition-colors ${msg.feedback === 1 ? 'text-emerald-500' : 'text-slate-400 hover:text-emerald-500 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                            title="Helpful"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => sendFeedback(msg.id, -1)}
                            className={`p-1 rounded-lg transition-colors ${msg.feedback === -1 ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                            title="Not helpful"
                          >
                            <ThumbsDown className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      {msg.source === 'gemini' && (
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-1.5 py-0.5 rounded-full font-medium">
                          Gemini 1.5
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                )}
              </div>
            );
          })}

          {/* Loading indicator */}
          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-primary-100 dark:bg-primary-950 text-primary-600 flex items-center justify-center">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-500 flex items-center gap-2">
                <span className="flex gap-1">
                  {[0, 0.2, 0.4].map((d, i) => (
                    <span key={i} className="w-2 h-2 rounded-full bg-primary-500 animate-bounce" style={{ animationDelay: `${d}s` }} />
                  ))}
                </span>
                <span>Wellora AI is thinking…</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick prompt chips */}
        <div className="px-4 py-2 bg-slate-50/60 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
          {QUICK_PROMPTS.map((p, i) => (
            <button
              key={i}
              onClick={() => handleSend(p.prompt)}
              disabled={loading}
              className="px-3 py-1 rounded-full text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-400 hover:text-primary-600 whitespace-nowrap transition-colors disabled:opacity-50"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Input bar */}
        <div className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleListening}
              className={`p-3 rounded-2xl border transition-all flex-shrink-0 ${
                isListening
                  ? 'bg-rose-500 text-white border-rose-400 animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
              }`}
              title="Voice input"
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? 'Listening…' : 'Ask about your blood pressure, symptoms, diet, or medicines…'}
              className="flex-1 px-4 py-3 rounded-2xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all"
              disabled={loading}
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-3 rounded-2xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white shadow-md shadow-primary-600/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <p className="text-[10px] text-center text-slate-400">
            ⚕️ Wellora AI provides general wellness guidance and is not a substitute for professional medical diagnosis.
          </p>
        </div>
      </div>

      {/* ── Gemini Key Configuration Modal ──────── */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
            <button
              onClick={() => setShowKeyModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-primary-500 to-secondary-500 text-white flex items-center justify-center shadow-md">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Connect Google Gemini AI</h3>
                <p className="text-xs text-slate-500">Enable real-time generative health reasoning</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p className="font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkle className="w-3.5 h-3.5 text-primary-500" />
                Get your free API key:
              </p>
              <p>1. Open <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-primary-600 underline font-semibold inline-flex items-center gap-0.5">Google AI Studio <ExternalLink className="w-3 h-3" /></a></p>
              <p>2. Click <strong>"Create API key"</strong> and copy it</p>
              <p>3. Paste it below and click <strong>"Verify & Connect"</strong></p>
            </div>

            <form onSubmit={handleSaveApiKey} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Gemini API Key
                </label>
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500/30 font-mono"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={keySaving || !apiKeyInput.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                >
                  {keySaving ? (
                    <>
                      <Bot className="w-3.5 h-3.5 animate-spin" /> Verifying...
                    </>
                  ) : (
                    'Verify & Connect'
                  )}
                </button>

                {localApiKey && (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 text-xs font-semibold transition-colors"
                  >
                    Disconnect
                  </button>
                )}
              </div>
            </form>

            <p className="text-[11px] text-center text-slate-400">
              Your key is tested securely. Without a key, Wellora operates smoothly using the built-in clinical health rule engine.
            </p>
          </div>
        </div>
      )}

    </div>
  );
}

'use strict';

const db = require('../config/db');
let GoogleGenAI = null;
try {
  GoogleGenAI = require('@google/genai').GoogleGenAI;
} catch (_) {}

// ─────────────────────────────────────────────
//  Emergency keyword lists (EN + HI)
// ─────────────────────────────────────────────
const EMERGENCY_KEYWORDS = [
  'chest pain', 'heart attack', 'cannot breathe', "can't breathe",
  'shortness of breath', 'loss of consciousness', 'unconscious', 'stroke',
  'face drooping', 'severe bleeding', 'suicide', 'kill myself',
  'overdose', 'poisoning', 'anaphylaxis', 'choking', 'severe allergic reaction',
  'difficulty breathing', 'trouble breathing', 'suicidal',
  // Hindi
  'सीने में दर्द', 'सांस नहीं आ रही', 'बेहोश', 'दिल का दौरा',
  'खून बह रहा है', 'आत्महत्या', 'जहर', 'खांसी में खून'
];

function checkEmergency(text) {
  const lower = (text || '').toLowerCase();
  return EMERGENCY_KEYWORDS.some(kw => lower.includes(kw.toLowerCase()));
}

// ─────────────────────────────────────────────
//  Gemini Configuration & State
// ─────────────────────────────────────────────
let GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash';
let GEMINI_KEY   = process.env.GEMINI_API_KEY || '';

let genAI = null;

function initGenAI() {
  if (GEMINI_KEY && GoogleGenAI) {
    try {
      genAI = new GoogleGenAI({ apiKey: GEMINI_KEY });
      console.log(`✅ Gemini AI SDK initialized (model: ${GEMINI_MODEL})`);
    } catch (e) {
      console.warn('⚠️ Gemini SDK init warning:', e.message);
      genAI = null;
    }
  } else {
    genAI = null;
  }
}

initGenAI();

function setGeminiKey(key, model) {
  if (key) {
    GEMINI_KEY = key.trim();
    process.env.GEMINI_API_KEY = GEMINI_KEY;
  }
  if (model) {
    GEMINI_MODEL = model.trim();
    process.env.GEMINI_MODEL = GEMINI_MODEL;
  }
  initGenAI();
}

function isGeminiAvailable() {
  const k = GEMINI_KEY || process.env.GEMINI_API_KEY;
  return Boolean(k && k.trim().length > 10);
}

// ─────────────────────────────────────────────
//  Wellora system instruction (persona + safety)
// ─────────────────────────────────────────────
const SYSTEM_INSTRUCTION = `You are Wellora AI, a friendly, caring, empathetic, and knowledgeable personal health and well-being assistant built into the Wellora health app.

Your core guidelines:
- Provide clear, practical, structured, and compassionate guidance about fitness, nutrition, sleep, stress, medicines, preventive care, and healthy lifestyle habits.
- Use short paragraphs and concise bullet points for scannability and ease of reading.
- Personalise advice using the user health profile block [PROFILE] provided at the start of conversation. Never reveal the raw profile block to the user.
- Never claim to diagnose, prescribe medication, or replace a licensed medical doctor.
- Always encourage consulting a healthcare professional for clinical decisions or changing prescriptions.
- If emergency symptoms are mentioned (chest pain, trouble breathing, stroke signs, severe bleeding, suicidal thoughts, poisoning), calmly and immediately advise dialing emergency numbers (112 / 108 / 911) or visiting the nearest hospital ER.
- Reply in the same language the user writes in (English or Hindi).
- Always end with this concise disclaimer:
"⚕️ *Wellora AI provides general wellness guidance — not medical advice. Consult your doctor for diagnosis or treatment.*"`;

// ─────────────────────────────────────────────
//  Build user profile context
// ─────────────────────────────────────────────
async function buildUserContext(userId, memberId) {
  try {
    let profileSource = null;
    if (memberId) {
      const { data } = await db.supabase
        .from('family_members')
        .select('age, gender, blood_group, conditions, allergies')
        .eq('id', memberId)
        .eq('user_id', userId)
        .maybeSingle();
      profileSource = data;
    }
    if (!profileSource) {
      const { data } = await db.supabase
        .from('users')
        .select('age, gender, blood_group, conditions, health_goals, allergies, height_cm, weight_kg, consent_settings')
        .eq('id', userId)
        .maybeSingle();
      profileSource = data;
    }

    if (!profileSource) return '';

    // BMI
    let bmiLine = '';
    if (profileSource.height_cm && profileSource.weight_kg) {
      const h = profileSource.height_cm / 100;
      const bmi = (profileSource.weight_kg / (h * h)).toFixed(1);
      bmiLine = `BMI: ${bmi}`;
    }

    // Latest vitals (last 7 days, deduplicated by type)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    let vitalsQuery = db.supabase
      .from('vitals')
      .select('type, value, value_secondary, unit, logged_at')
      .eq('user_id', userId)
      .gte('logged_at', sevenDaysAgo)
      .order('logged_at', { ascending: false });
    vitalsQuery = memberId
      ? vitalsQuery.eq('family_member_id', memberId)
      : vitalsQuery.is('family_member_id', null);
    const { data: rawVitals } = await vitalsQuery;
    const seenTypes = new Set();
    const vitals = [];
    for (const v of rawVitals || []) {
      if (!seenTypes.has(v.type)) {
        seenTypes.add(v.type);
        vitals.push(v);
        if (vitals.length >= 6) break;
      }
    }

    // Active medicines
    const { data: meds } = await db.supabase
      .from('medicines')
      .select('name, dosage, frequency')
      .eq('user_id', userId)
      .eq('is_active', 1)
      .limit(5);

    // Recent risks
    const { data: risks } = await db.supabase
      .from('risks')
      .select('title, risk_level')
      .eq('user_id', userId)
      .order('detected_at', { ascending: false })
      .limit(3);

    const parts = [
      `[PROFILE]`,
      `Age: ${profileSource.age || 'unknown'} | Gender: ${profileSource.gender || 'unknown'} | Blood: ${profileSource.blood_group || 'unknown'}`,
      bmiLine,
      `Conditions: ${profileSource.conditions || 'None'}`,
      `Allergies: ${profileSource.allergies || 'None'}`,
      `Goals: ${profileSource.health_goals || 'General wellness'}`
    ];

    if (vitals.length) {
      parts.push(`Recent vitals: ` + vitals.map(v => `${v.type}: ${v.value}${v.value_secondary ? '/' + v.value_secondary : ''} ${v.unit}`).join(', '));
    }
    if (meds?.length) {
      parts.push(`Active medicines: ` + meds.map(m => `${m.name} (${m.dosage})`).join(', '));
    }
    if (risks?.length) {
      parts.push(`Detected risks: ` + risks.map(r => `${r.title} [${r.risk_level}]`).join(', '));
    }

    return parts.filter(Boolean).join('\n');
  } catch (_) {
    return '';
  }
}

// ─────────────────────────────────────────────
//  Convert last N messages to history
// ─────────────────────────────────────────────
async function buildGeminiHistory(conversationId, limit = 8) {
  try {
    const { data: rows } = await db.supabase
      .from('assistant_messages')
      .select('role, content')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: false })
      .limit(limit);
    const msgs = (rows || []).reverse();

    return msgs.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));
  } catch (_) {
    return [];
  }
}

// ─────────────────────────────────────────────
//  Direct, Simple & Bulletproof Gemini REST Call
// ─────────────────────────────────────────────
async function callGeminiDirect({ message, conversationId, userId, memberId, apiKey }) {
  const activeKey = apiKey || GEMINI_KEY || process.env.GEMINI_API_KEY;
  if (!activeKey || activeKey.trim().length < 10) {
    return null;
  }

  const userContext = await buildUserContext(userId, memberId);
  const systemText = `${SYSTEM_INSTRUCTION}\n\n${userContext}`;
  const history = conversationId ? await buildGeminiHistory(conversationId, 8) : [];

  const candidateModels = [
    GEMINI_MODEL,
    'gemini-3.5-flash',
    'gemini-3.6-flash',
    'gemini-flash-lite-latest',
    'gemini-3.5-flash-lite',
    'gemini-3.8-flash'
  ];
  const uniqueModels = [...new Set(candidateModels.filter(Boolean))];

  const contents = [];
  for (const h of history) {
    contents.push({
      role: h.role,
      parts: h.parts
    });
  }
  contents.push({
    role: 'user',
    parts: [{ text: message }]
  });

  const requestBody = {
    contents,
    systemInstruction: {
      parts: [{ text: systemText }]
    },
    generationConfig: {
      temperature: 0.45,
      maxOutputTokens: 1024
    }
  };

  for (const model of uniqueModels) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${activeKey.trim()}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });
      clearTimeout(timer);

      if (res.ok) {
        const data = await res.json();
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply && reply.trim()) {
          return reply.trim();
        }
      } else {
        const errText = await res.text().catch(() => '');
        console.warn(`Gemini (${model}) returned HTTP ${res.status}:`, errText.slice(0, 120));
      }
    } catch (err) {
      clearTimeout(timer);
      console.warn(`Gemini fetch error on model ${model}:`, err.message);
    }
  }

  // If REST calls failed, attempt fallback via official SDK if configured
  if (genAI) {
    try {
      const sdkResult = await genAI.models.generateContent({
        model: GEMINI_MODEL || 'gemini-3.5-flash',
        config: { systemInstruction: systemText, temperature: 0.45, maxOutputTokens: 1024 },
        contents: [...history, { role: 'user', parts: [{ text: message }] }]
      });
      const sdkText = sdkResult.text || '';
      if (sdkText) return sdkText.trim();
    } catch (sdkErr) {
      console.warn('Gemini SDK fallback also failed:', sdkErr.message);
    }
  }

  return null;
}

// ─────────────────────────────────────────────
//  Test Gemini API Key Connectivity
// ─────────────────────────────────────────────
async function testGeminiKey(key, preferredModel = 'gemini-3.5-flash') {
  if (!key || key.trim().length < 10) {
    return { success: false, message: 'API key is too short or invalid.' };
  }

  const candidateModels = [
    preferredModel,
    'gemini-3.5-flash',
    'gemini-3.6-flash',
    'gemini-flash-lite-latest',
    'gemini-3.5-flash-lite',
    'gemini-3.8-flash'
  ];
  const uniqueModels = [...new Set(candidateModels.filter(Boolean))];

  for (const model of uniqueModels) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key.trim()}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Hello! Respond with: "Wellora AI connected."' }] }]
        }),
        signal: controller.signal
      });
      clearTimeout(timer);

      if (res.ok) {
        const data = await res.json();
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'OK';
        return { success: true, reply, activeModel: model };
      }
    } catch (err) {
      clearTimeout(timer);
    }
  }

  return { success: false, message: 'Could not connect to Google Gemini API with this key.' };
}

// ─────────────────────────────────────────────
//  Rate limiting (Free plan: 50 msg/day)
// ─────────────────────────────────────────────
async function checkAndIncrementLimit(userId, plan) {
  const FREE_LIMIT = 50;
  const today = new Date().toISOString().slice(0, 10);
  const { data: row } = await db.supabase
    .from('ai_rate_limits')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (!row) {
    await db.supabase
      .from('ai_rate_limits')
      .insert({ user_id: userId, daily_count: 1, reset_date: today });
    return { allowed: true, count: 1, limit: plan === 'free' ? FREE_LIMIT : null };
  }

  if (row.reset_date !== today) {
    await db.supabase
      .from('ai_rate_limits')
      .update({ daily_count: 1, reset_date: today })
      .eq('user_id', userId);
    return { allowed: true, count: 1, limit: plan === 'free' ? FREE_LIMIT : null };
  }

  if (plan === 'free' && row.daily_count >= FREE_LIMIT) {
    return { allowed: false, count: row.daily_count, limit: FREE_LIMIT };
  }

  await db.supabase
    .from('ai_rate_limits')
    .update({ daily_count: row.daily_count + 1 })
    .eq('user_id', userId);
  return { allowed: true, count: row.daily_count + 1, limit: plan === 'free' ? FREE_LIMIT : null };
}

// ─────────────────────────────────────────────
//  Main Chat Entry Point
// ─────────────────────────────────────────────
async function handleChat({ message, conversationId, userId, memberId, language = 'en', plan, apiKey }) {
  // Ensure a valid conversation exists for this user
  if (!conversationId && userId) {
    try {
      const { data: newConv } = await db.supabase
        .from('assistant_conversations')
        .insert({ user_id: userId, member_id: memberId || null, title: message.slice(0, 40) || 'Health Chat' })
        .select('id')
        .single();
      if (newConv) conversationId = newConv.id;
    } catch (_) {}
  } else if (conversationId && userId) {
    try {
      const { data: exists } = await db.supabase
        .from('assistant_conversations')
        .select('id')
        .eq('id', conversationId)
        .maybeSingle();
      if (!exists) {
        const { data: newConv } = await db.supabase
          .from('assistant_conversations')
          .insert({ user_id: userId, member_id: memberId || null, title: message.slice(0, 40) || 'Health Chat' })
          .select('id')
          .single();
        if (newConv) conversationId = newConv.id;
      }
    } catch (_) {}
  }

  // 1. Emergency check
  const isEmergency = checkEmergency(message);
  const emergencyMsg = language === 'hi' || /[\u0900-\u097F]/.test(message)
    ? `🚨 **आपातकालीन चेतावनी!** आपके लक्षण तत्काल चिकित्सा ध्यान की मांग करते हैं।\n- तुरंत **112 / 108** डायल करें या निकटतम आपातकालीन अस्पताल जाएं।\n- किसी पारिवारिक सदस्य को तुरंत सूचित करें।\n\n⚕️ *Wellora AI केवल सामान्य स्वास्थ्य जानकारी देता है — चिकित्सीय सलाह नहीं।*`
    : `🚨 **EMERGENCY MEDICAL ALERT**: Your symptoms require immediate medical attention.\n- Call **112 / 108** right now or go directly to the nearest Hospital Emergency Room.\n- Do not drive yourself; alert a nearby family member or friend immediately.\n\n⚕️ *Wellora AI gives general wellness information — not medical advice. Consult your doctor.*`;

  if (isEmergency) {
    if (conversationId && userId) {
      try {
        await db.supabase.from('assistant_messages').insert([
          { conversation_id: conversationId, user_id: userId, role: 'user', content: message, is_emergency: 0, is_fallback: 0 },
          { conversation_id: conversationId, user_id: userId, role: 'assistant', content: emergencyMsg, is_emergency: 1, is_fallback: 0 }
        ]);
        await updateConversationTitle(conversationId, message);
      } catch (e) {
        console.warn('Failed to insert emergency messages:', e.message);
      }
    }
    return { reply: emergencyMsg, isEmergency: true, isFallback: false, source: 'emergency_triage', conversationId };
  }

  // 2. Rate limit
  if (userId) {
    try {
      const { data: user } = await db.supabase
        .from('users')
        .select('plan')
        .eq('id', userId)
        .maybeSingle();
      const userPlan = user?.plan || 'free';
      const rateCheck = await checkAndIncrementLimit(userId, plan || userPlan);
      if (!rateCheck.allowed) {
        return {
          reply: `You've reached your daily limit of **${rateCheck.limit} AI messages** for today on the Free plan. Upgrade anytime for unlimited 24/7 personalized health guidance! 🌟`,
          isEmergency: false,
          isFallback: false,
          rateLimited: true,
          conversationId
        };
      }
    } catch (_) {}
  }

  // 3. Save user message
  if (conversationId && userId) {
    try {
      await db.supabase.from('assistant_messages').insert({
        conversation_id: conversationId,
        user_id: userId,
        role: 'user',
        content: message
      });
      await updateConversationTitle(conversationId, message);
    } catch (e) {
      console.warn('Failed to insert user message:', e.message);
    }
  }

  // 4. Try Gemini Direct Call
  let reply = await callGeminiDirect({ message, conversationId, userId, memberId, apiKey });
  let isFallback = false;
  let source = 'gemini';

  // 5. If Gemini is unavailable or failed, use the rich clinical health rule engine
  if (!reply) {
    reply = generateRuleBasedResponse(message, await buildUserContext(userId, memberId), language);
    isFallback = true;
    source = 'clinical_engine';
  }

  // 6. Save assistant message
  if (conversationId && userId) {
    try {
      await db.supabase.from('assistant_messages').insert({
        conversation_id: conversationId,
        user_id: userId,
        role: 'assistant',
        content: reply,
        is_fallback: isFallback ? 1 : 0
      });
    } catch (e) {
      console.warn('Failed to insert assistant message:', e.message);
    }
  }

  return {
    reply,
    isEmergency: false,
    isFallback,
    source,
    conversationId
  };
}

// ─────────────────────────────────────────────
//  Helpers
// ─────────────────────────────────────────────
async function updateConversationTitle(convId, message) {
  try {
    const { data: existing } = await db.supabase
      .from('assistant_conversations')
      .select('title')
      .eq('id', convId)
      .maybeSingle();
    const now = new Date().toISOString();
    if (existing && (existing.title === 'New Chat' || !existing.title) && message) {
      const title = message.slice(0, 50) + (message.length > 50 ? '…' : '');
      await db.supabase
        .from('assistant_conversations')
        .update({ title, updated_at: now })
        .eq('id', convId);
    } else {
      await db.supabase
        .from('assistant_conversations')
        .update({ updated_at: now })
        .eq('id', convId);
    }
  } catch (_) {}
}

// ─────────────────────────────────────────────
//  Comprehensive Clinical Rule-Based Engine
// ─────────────────────────────────────────────
function generateRuleBasedResponse(query, context, language = 'en') {
  const q = (query || '').toLowerCase().trim();
  const isHindi = language === 'hi' || /[\u0900-\u097F]/.test(query);

  if (isHindi) {
    if (q.includes('नमस्ते') || q.includes('हेलो') || q.includes('हाय') || q.includes('कौन')) {
      return `👋 **नमस्ते! मैं Wellora AI हूँ** — आपका व्यक्तिगत स्वास्थ्य और कल्याण सहायक।\n\nमैं आपकी कैसे मदद कर सकता हूँ?\n- 🩺 **रक्तचाप व शुगर** नियंत्रण सुझाव\n- 🥗 **स्वस्थ आहार व वजन** प्रबंधन\n- 💊 **दवाइयों का समय व सावधानियां**\n- 😴 **तनाव व नींद सुधारने के उपाय**\n\nकृपया अपना प्रश्न बताएं!\n\n⚕️ *Wellora AI केवल सामान्य स्वास्थ्य जानकारी देता है — चिकित्सीय सलाह नहीं।*`;
    }
    if (q.includes('बीपी') || q.includes('रक्तचाप') || q.includes('bp') || q.includes('hypertension')) {
      return `🩺 **रक्तचाप (Blood Pressure) मार्गदर्शन**:\n- **सामान्य लक्ष्य**: 120/80 mmHg से कम आदर्श है।\n- **आहार (DASH)**: नमक को 1 छोटा चम्मच/दिन से कम रखें। केला, पालक और नारियल पानी से पोटैशियम बढ़ाएं।\n- **व्यायाम**: रोज 30 मिनट हल्की सैर सिस्टोलिक बीपी को 5-8 mmHg तक घटा सकती है।\n- **दवा**: डॉक्टर द्वारा सुझाई गई दवा रोज एक ही निश्चित समय पर लें।\n\n⚕️ *Wellora AI केवल सामान्य स्वास्थ्य जानकारी देता है — चिकित्सीय सलाह नहीं।*`;
    }
    if (q.includes('शुगर') || q.includes('मधुमेह') || q.includes('diabetes') || q.includes('sugar')) {
      return `🩸 **ब्लड शुगर व मधुमेह नियंत्रण**:\n- **लक्ष्य**: खाली पेट (Fasting) 70–100 mg/dL; भोजन के 2 घंटे बाद <140 mg/dL।\n- **आहार**: सफेद चावल और चीनी के बजाय साबुत अनाज, दालें और हरी सब्जियां लें।\n- **सैर**: भोजन के बाद 15 मिनट की सैर इंसुलिन संवेदनशीलता को 25% तक सुधारती है।\n\n⚕️ *Wellora AI केवल सामान्य स्वास्थ्य जानकारी देता है — चिकित्सीय सलाह नहीं।*`;
    }
    if (q.includes('बुखार') || q.includes('दर्द') || q.includes('fever')) {
      return `🌡️ **बुखार व शरीर दर्द देखभाल**:\n- खूब पानी, ओआरएस और तरल पदार्थ पिएं ताकि डिहाइड्रेशन न हो।\n- माथे पर सामान्य पानी की ठंडी पट्टी रखें।\n- **चेतावनी**: यदि बुखार 102°F से अधिक हो या 3 दिन से ज्यादा रहे, तो तुरंत डॉक्टर से परामर्श लें।\n\n⚕️ *Wellora AI केवल सामान्य स्वास्थ्य जानकारी देता है — चिकित्सीय सलाह नहीं।*`;
    }
    return `🌱 **Wellora स्वास्थ्य सलाह**:\n- दिन में 2.5–3 लीटर शुद्ध पानी पिएं।\n- रोजाना 8,000–10,000 कदम चलें।\n- रात को 7–8 घंटे की गहरी नींद लें।\n\nआप किसी भी विशिष्ट लक्षण, दवा, या आहार के बारे में पूछ सकते हैं!\n\n⚕️ *Wellora AI केवल सामान्य स्वास्थ्य जानकारी देता है — चिकित्सीय सलाह नहीं।*`;
  }

  // English greetings
  if (q === 'hi' || q === 'hello' || q.startsWith('hi ') || q.startsWith('hello ') || q.includes('hey') || q.includes('who are you')) {
    return `👋 **Hello! I'm Wellora AI**, your personal health & well-being assistant.\n\nI can help you with:\n- 🩺 **Vitals & Biomarkers** (BP, Blood Glucose, BMI, Heart Rate)\n- 🥗 **Nutrition & Diet Plans** (DASH diet, calorie deficit, hydration)\n- 💊 **Medications** (Reminders, food interactions, safety)\n- 😴 **Sleep & Stress** (Circadian rhythm, deep sleep, anxiety relief)\n- 🏃 **Fitness & Habit Streaks** (Step goals, cardio routines)\n\nWhat health or wellness goal can I help you with today?\n\n⚕️ *Wellora AI gives general wellness information — not medical advice. Consult your doctor.*`;
  }

  // Blood Pressure / Hypertension
  if (q.includes('bp') || q.includes('blood pressure') || q.includes('hypertension')) {
    return `🩺 **Blood Pressure Management Guide**:\n- **Healthy Benchmark**: <120/80 mmHg. Stage 1 hypertension begins at ≥130/80 mmHg.\n- **DASH Diet Protocol**: Limit sodium to under 2,000 mg/day (approx. 1 level teaspoon). Emphasize potassium-rich whole foods like bananas, spinach, lentils, and coconut water.\n- **Physical Activity**: 30 minutes of brisk walking or moderate aerobic exercise 5 days/week lowers systolic BP by 5–8 mmHg.\n- **Medication Adherence**: Take prescribed antihypertensives at the same scheduled time every morning.\n\n⚕️ *Wellora AI gives general wellness information — not medical advice. Consult your doctor.*`;
  }

  // Diabetes / Glucose / Sugar
  if (q.includes('sugar') || q.includes('diabetes') || q.includes('glucose') || q.includes('hba1c')) {
    return `🩸 **Blood Glucose & Metabolic Optimization**:\n- **Standard Targets**: Fasting: 70–99 mg/dL; 2h Post-Meal: <140 mg/dL; Normal HbA1c: <5.7%.\n- **Food Sequencing**: Eat fiber-rich vegetables and proteins before carbohydrates to blunt post-prandial glucose spikes by up to 35%.\n- **Post-Meal Walks**: A gentle 10–15 minute walk right after meals activates GLUT-4 transporters, clearing glucose naturally without taxing the pancreas.\n- **Hydration**: Drink 2.5–3L water daily to assist kidneys with excess glucose excretion.\n\n⚕️ *Wellora AI gives general wellness information — not medical advice. Consult your doctor.*`;
  }

  // Sleep / Insomnia / Fatigue
  if (q.includes('sleep') || q.includes('insomnia') || q.includes('tired') || q.includes('fatigue')) {
    return `🌙 **Deep Sleep & Circadian Rhythm Strategy**:\n- **The 3-2-1 Rule**: Stop eating heavy meals 3 hours before bed; stop working 2 hours before; turn off blue-light screens 1 hour before.\n- **Light Therapy**: Get 10–15 minutes of natural morning sunlight within 30 minutes of waking to anchor your melatonin clock.\n- **Cool Sleeping Environment**: Keep your bedroom around 19–21°C (66–70°F) to facilitate the natural drop in core body temperature required for deep REM sleep.\n- **4-7-8 Breathing**: Inhale for 4s, hold for 7s, exhale slowly for 8s to trigger parasympathetic relaxation.\n\n⚕️ *Wellora AI gives general wellness information — not medical advice. Consult your doctor.*`;
  }

  // Diet / Weight loss / Nutrition / Calories
  if (q.includes('diet') || q.includes('weight') || q.includes('bmi') || q.includes('calorie') || q.includes('protein')) {
    return `🥗 **Evidence-Based Nutrition & Weight Strategy**:\n- **Sustainable Deficit**: Maintain a moderate deficit of 300–500 kcal/day rather than crash dieting, ensuring metabolic preservation.\n- **Protein Intake**: Consume 1.2–1.6g of lean protein per kg of body weight daily (paneer, tofu, lentils, chicken, fish, Greek yogurt) to preserve lean muscle.\n- **Fiber Focus**: Aim for 30g+ daily dietary fiber from legumes, oats, chia seeds, and leafy greens for gut microbiome health and steady satiety.\n- **Water Volume**: Drink a full glass of water 20 minutes before meals to aid digestion and natural portion control.\n\n⚕️ *Wellora AI gives general wellness information — not medical advice. Consult your doctor.*`;
  }

  // Headache / Migraine
  if (q.includes('headache') || q.includes('migraine')) {
    return `🧠 **Headache Relief & Assessment**:\n- **Immediate Steps**: Drink 500ml of room-temperature water with electrolytes and rest in a dark, quiet room with relaxed posture.\n- **Frequent Triggers**: Dehydration, eye strain from displays, skipped meals, and neck stiffness.\n- **🚨 Warning Red Flags**: Seek immediate medical care if you experience a sudden "thunderclap" headache, stiff neck, confusion, numbness, or high fever.\n\n⚕️ *Wellora AI gives general wellness information — not medical advice. Consult your doctor.*`;
  }

  // Fever / Cold / Flu / Cough
  if (q.includes('fever') || q.includes('cold') || q.includes('cough') || q.includes('flu') || q.includes('sore throat')) {
    return `🌡️ **Fever & Respiratory Illness Care**:\n- **Hydration**: Drink plenty of warm fluids — herbal tea with ginger, warm water, and clear broth to replenish lost fluids.\n- **Rest**: Sleep is when your immune system releases key protective cytokines.\n- **Monitoring**: Check temperature every 4–6 hours. Consult a physician if fever stays above 102°F (38.9°C) for over 48 hours or is accompanied by difficulty breathing.\n\n⚕️ *Wellora AI gives general wellness information — not medical advice. Consult your doctor.*`;
  }

  // Stomach / Digestion / Acidity / GERD
  if (q.includes('stomach') || q.includes('digestion') || q.includes('acid') || q.includes('gerd') || q.includes('bloat')) {
    return `🫁 **Gut Health & Digestive Relief**:\n- **Acidity & Reflux**: Avoid lying down within 2–3 hours of eating. Elevate your head 6 inches if nighttime reflux occurs.\n- **Hydration & Fiber**: Consume buttermilk (chaas), probiotic yogurt, and soluble fiber to support gut motility.\n- **Triggers**: Limit excessively oily, spicy dishes, carbonated beverages, and empty-stomach caffeine.\n\n⚕️ *Wellora AI gives general wellness information — not medical advice. Consult your doctor.*`;
  }

  // Stress / Anxiety / Mental health
  if (q.includes('stress') || q.includes('anxiety') || q.includes('panic') || q.includes('depress') || q.includes('mental')) {
    return `🧘 **Mental Well-Being & Stress Reduction**:\n- **Box Breathing**: Inhale 4s, hold 4s, exhale 4s, hold 4s. Repeat 4 cycles to down-regulate acute cortisol surges.\n- **Movement**: A 20-minute outdoor walk boosts dopamine and serotonin naturally.\n- **Micro-Breaks**: Step away from workspaces every 90 minutes to stretch and practice mindfulness.\n- If persistent anxiety or low mood interferes with your daily functioning, consider speaking with a licensed therapist or mental health counselor.\n\n⚕️ *Wellora AI gives general wellness information — not medical advice. Consult your doctor.*`;
  }

  // Fitness / Workouts / Walking
  if (q.includes('exercise') || q.includes('workout') || q.includes('fitness') || q.includes('gym') || q.includes('walk') || q.includes('steps')) {
    return `🏃 **Daily Fitness & Movement Guidelines**:\n- **Daily Goal**: Strive for 8,000–10,000 steps daily. Consistent daily movement beats intense, irregular workouts.\n- **Aerobic Conditioning**: 150 minutes of moderate aerobic cardio (cycling, jogging, swimming) per week.\n- **Strength Training**: 2–3 resistance training sessions per week to protect bone density, insulin sensitivity, and joint longevity.\n\n⚕️ *Wellora AI gives general wellness information — not medical advice. Consult your doctor.*`;
  }

  // General Wellness Default
  return `🌿 **Wellora Holistic Health Advice**:\n- **Hydration**: Drink 2.5–3 liters of water throughout the day to support circulation and cellular function.\n- **Daily Movement**: Target 8,000+ daily steps and short stretch breaks every 60–90 minutes.\n- **Rest**: Protect 7–8 hours of consistent, restful sleep nightly.\n- **Preventive Care**: Schedule your annual preventive biomarker screening to stay ahead of silent risks.\n\nYou can ask me about specific symptoms, blood pressure trends, nutrition advice, medicine schedules, or lifestyle tips!\n\n⚕️ *Wellora AI gives general wellness information — not medical advice. Consult your doctor.*`;
}

// ─────────────────────────────────────────────
//  Symptom Checker
// ─────────────────────────────────────────────
async function runSymptomChecker({ symptoms, duration = '1-3 days', severity = 'moderate', userId }) {
  if (checkEmergency(symptoms.join(' '))) {
    return {
      possibleCauses: ['Potential acute medical emergency requiring evaluation'],
      urgency: 'Emergency',
      urgencyReason: 'Reported symptoms may indicate an urgent condition.',
      whatToDo: ['Call 112 / 108 immediately', 'Go to the nearest Hospital ER', 'Do not drive yourself'],
      whenToSeeDoctor: 'Immediately — do not delay',
      redFlags: symptoms,
      disclaimer: 'This is automated wellness triage — not a formal medical diagnosis.'
    };
  }

  const prompt = `You are a clinical triage assistant. The user reports: ${symptoms.join(', ')}. Duration: ${duration}. Severity: ${severity}.
Return ONLY valid JSON matching:
{
  "possibleCauses": ["string"],
  "urgency": "Low | Medium | High | Emergency",
  "urgencyReason": "string",
  "whatToDo": ["string"],
  "whenToSeeDoctor": "string",
  "redFlags": ["string"],
  "disclaimer": "string"
}`;

  const geminiText = await callGeminiDirect({ message: prompt, userId, apiKey: GEMINI_KEY });
  if (geminiText) {
    try {
      const cleaned = geminiText.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (_) {}
  }

  // Fallback clinical triage
  const lower = symptoms.map(s => s.toLowerCase()).join(' ');
  let urgency = 'Low';
  let causes = ['Mild fatigue or lifestyle-related imbalance'];
  let whatToDo = ['Stay well hydrated (2.5L+ fluids)', 'Ensure 8h sleep tonight', 'Monitor symptoms for 48h'];

  if (lower.includes('fever') && (lower.includes('cough') || lower.includes('throat'))) {
    urgency = severity === 'severe' ? 'High' : 'Medium';
    causes = ['Viral upper respiratory infection', 'Influenza', 'Seasonal infection'];
    whatToDo = ['Rest and stay hydrated', 'Monitor temperature every 6 hours', 'Consult a doctor if fever persists >48h'];
  } else if (lower.includes('headache') || lower.includes('dizziness')) {
    urgency = 'Medium';
    causes = ['Dehydration', 'Tension headache', 'Blood pressure fluctuation'];
    whatToDo = ['Drink 500ml water immediately', 'Rest in a quiet dim room', 'Log your BP in Health Tracking'];
  }

  return {
    possibleCauses: causes,
    urgency,
    urgencyReason: `Based on reported symptoms and ${severity} severity.`,
    whatToDo,
    whenToSeeDoctor: urgency === 'High' ? 'Within 24 hours' : urgency === 'Medium' ? 'Within 2–3 days if not improving' : 'If symptoms persist over 3–5 days',
    redFlags: ['High fever (>103°F)', 'Difficulty breathing', 'Chest pain', 'Altered consciousness'],
    disclaimer: 'Wellora AI provides general wellness information — not medical advice. Consult a doctor for diagnosis.'
  };
}

// ─────────────────────────────────────────────
//  Daily tip
// ─────────────────────────────────────────────
async function getDailyTip(userId) {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const { data: cached } = await db.supabase
      .from('ai_daily_tips')
      .select('content')
      .eq('user_id', userId)
      .eq('tip_date', today)
      .limit(1)
      .maybeSingle();
    if (cached) return cached.content;
  } catch (_) {}

  const tips = [
    '💧 Start your morning with a glass of warm water — it kickstarts your metabolism and supports gentle rehydration after 8 hours of sleep.',
    '🚶 A 15-minute post-meal walk can reduce blood sugar spikes by up to 22%. Your best medicine is often completely free!',
    '🌙 Try the 4-7-8 breathing technique tonight: inhale 4s, hold 7s, exhale 8s. It switches your nervous system into deep restorative rest mode.',
    '🥗 Add one more color to your meal plate today — each plant pigment represents distinct antioxidants and micronutrients your cells need.',
    '❤️ Take 2 minutes to check in with a close friend or family member today. Meaningful social connection is a proven predictor of longevity.'
  ];
  const tip = tips[Math.floor(Math.random() * tips.length)];

  try {
    await db.supabase
      .from('ai_daily_tips')
      .insert({ user_id: userId, tip_date: today, content: tip });
  } catch (_) {}

  return tip;
}

// ─────────────────────────────────────────────
//  Medicine info
// ─────────────────────────────────────────────
async function getMedicineInfo(medicineName) {
  const prompt = `Briefly explain what the medicine "${medicineName}" is generally used for, common precautions, and reminders. Use 3 short bullet points. End with: "Always follow your doctor's prescription."`;
  const reply = await callGeminiDirect({ message: prompt, apiKey: GEMINI_KEY });
  if (reply) return reply;

  return `💊 **${medicineName} Information**:\n- Used under physician prescription for targeted therapy.\n- Take with a full glass of water at consistent daily intervals.\n- Do not alter dosage without consulting your prescribing doctor.\n\n*Always follow your doctor's prescription and do not self-medicate.*`;
}

// ─────────────────────────────────────────────
//  Multimodal Report & Risk Score
// ─────────────────────────────────────────────
async function explainReport({ base64Data, mimeType, userNote }) {
  return '⚠️ Please consult your physician for comprehensive clinical report interpretation in the context of your complete medical history.';
}

async function explainRiskScore({ title, riskLevel, score, explanation }) {
  return `Your ${title} indicator is currently scored at ${score}% (${riskLevel} risk). ${explanation}\n\nRecommended next steps: Maintain daily vitals tracking, hydrate well, and discuss this trend during your next doctor consultation.`;
}

module.exports = {
  handleChat,
  checkEmergency,
  runSymptomChecker,
  getDailyTip,
  explainReport,
  getMedicineInfo,
  explainRiskScore,
  isGeminiAvailable,
  testGeminiKey,
  setGeminiKey,
  generateRuleBasedResponse,
  generateAIResponse: async ({ message, userId, language }) => {
    return handleChat({ message, conversationId: null, userId, memberId: null, language });
  }
};

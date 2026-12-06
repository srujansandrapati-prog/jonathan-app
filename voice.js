/* ============================================================
   JONATHAN — v2.7 BILINGUAL VOICE BRAIN + TELUGU TTS FIX + CONVERSATIONAL AI:
   1) DUAL-LANGUAGE SUPPORT (English & తెలుగు) WITH SEPARATE
      CONTENT LANGUAGE & APP MENU LANGUAGE CHOICES
   2) TWO SMOOTH VOICE PERSONAS (Manly Divine & Female Lovely)
      IN BOTH ENGLISH (en-IN) AND TELUGU (te-IN)
   3) LAYER 1: ZERO-MB MINI-AI (English + Telugu + Tenglish + Fuzzy)
   4) LAYER 2: OPTIONAL ON-DEVICE NEURAL BRAIN (Transformers.js v4)
   5) AUTOMATIC VOICE & TEXT TASK EXECUTION (Slots, Prayers, Diary, Timers)
   ============================================================ */
(function () {
  window.JonathanModules = window.JonathanModules || {};

  const PROFILE_KEY = 'jonathan_profile_v1';
  const AI_PREF_KEY = 'jonathan_neural_ai_pref_v1';
  const CHECKS_KEY = 'jonathan_slot_checks_v1';
  const PRAYERS_KEY = 'jonathan_prayers_v1';
  const ACTIVE_TIMER_KEY = 'jonathan_active_timer_v1';
  const FOCUS_CD_KEY = 'jonathan_focus_countdown_v1';

  const DEFAULT_GREETING_EN =
    'Good morning {name}. God loves you so much. Get up and praise Him for another day.';
  const DEFAULT_GREETING_TE =
    'శుభోదయం {name}. దేవుడు నిన్ను ఎంతో ప్రేమిస్తున్నాడు. లేచి మరో కొత్త రోజు కోసం ఆయనను స్తుతించు.';

  const VOICE_PERSONAS = {
    manly_divine: {
      id: 'manly_divine',
      icon: '🎙️',
      title: 'Manly, Divine & Smooth',
      titleTe: 'గంభీరమైన మధుర పురుష స్వరం',
      desc: 'Deep, calm & reassuring voice',
      descTe: 'ప్రశాంతమైన, ధైర్యాన్నిచ్చే స్వరం',
      rate: 0.87,
      pitch: 0.84
    },
    female_lovely: {
      id: 'female_lovely',
      icon: '🌸',
      title: 'Female, Smooth & Lovely',
      titleTe: 'మృదువైన మధుర స్త్రీ స్వరం',
      desc: 'Warm, gentle & uplifting voice',
      descTe: 'ఆప్యాయమైన, మధురమైన స్వరం',
      rate: 0.92,
      pitch: 1.07
    }
  };

  const VOICE_STYLES = `
    .mic-fab {
      position: fixed;
      right: 16px;
      bottom: calc(var(--nav-height) + 16px + env(safe-area-inset-bottom));
      z-index: 45;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1e3a8a, #2563eb);
      color: #ffffff;
      font-size: 1.45rem;
      display: grid;
      place-items: center;
      box-shadow: 0 8px 22px rgba(30, 58, 138, 0.38);
      border: 2px solid rgba(255, 255, 255, 0.85);
      transition: transform 0.16s ease, bottom 0.2s ease, box-shadow 0.2s ease;
    }

    .mic-fab:active { transform: scale(0.93); }

    body.has-audio-dock .mic-fab {
      bottom: calc(var(--nav-height) + 104px + env(safe-area-inset-bottom));
    }

    @media (min-width: 768px) {
      .mic-fab { right: 24px; bottom: 24px; }
      body.has-audio-dock .mic-fab { bottom: 118px; }
    }

    /* Language Choice Pills */
    .lang-choice-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-top: 4px;
    }

    .lang-choice-btn {
      padding: 10px 10px;
      border-radius: 11px;
      border: 1.5px solid var(--border);
      background: var(--surface-soft);
      color: var(--text);
      font-size: 0.85rem;
      font-weight: 700;
      text-align: center;
      transition: border-color 0.15s ease, background 0.15s ease;
    }

    .lang-choice-btn.selected {
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--primary);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
    }

    .lang-choice-sub {
      display: block;
      font-size: 0.7rem;
      font-weight: 500;
      color: var(--text-muted);
      margin-top: 2px;
    }

    /* Two Voice Persona Cards */
    .voice-persona-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 6px;
    }

    .voice-persona-card {
      text-align: left;
      padding: 12px 11px;
      border-radius: 12px;
      border: 1.5px solid var(--border);
      background: var(--surface-soft);
      color: var(--text);
      display: flex;
      flex-direction: column;
      gap: 4px;
      transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
    }

    .voice-persona-card.selected {
      border-color: var(--accent);
      background: var(--accent-soft);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
    }

    .voice-persona-icon { font-size: 1.35rem; line-height: 1; }
    .voice-persona-title { font-size: 0.84rem; font-weight: 700; color: var(--primary); line-height: 1.25; }
    .voice-persona-desc { font-size: 0.72rem; color: var(--text-muted); line-height: 1.3; }
    .voice-match-hint { font-size: 0.74rem; color: var(--text-muted); margin-top: 6px; }

    .voice-advanced-box {
      margin-top: 10px;
      border: 1px dashed var(--border);
      border-radius: 10px;
      padding: 9px 11px;
      background: var(--surface-soft);
    }

    .voice-advanced-box summary { font-size: 0.8rem; font-weight: 600; color: var(--primary); cursor: pointer; }
    .voice-advanced-inner { margin-top: 10px; display: flex; flex-direction: column; gap: 10px; }

    .ai-progress-track {
      width: 100%;
      height: 10px;
      background: var(--surface-soft);
      border-radius: 999px;
      overflow: hidden;
      margin-top: 10px;
    }

    .ai-progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--accent), #22c55e);
      border-radius: 999px;
      transition: width 0.2s ease;
    }

    .ai-status-line { font-size: 0.8rem; color: var(--text-muted); margin-top: 6px; }

    /* First-Time Welcome Overlay */
    .welcome-overlay {
      position: fixed;
      inset: 0;
      z-index: 1600;
      background: linear-gradient(155deg, #172554 0%, #1e3a8a 52%, #2563eb 100%);
      color: #ffffff;
      display: none;
      flex-direction: column;
      overflow-y: auto;
      padding: calc(20px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom));
    }

    .welcome-overlay.open { display: flex; }

    .welcome-card {
      width: 100%;
      max-width: 460px;
      margin: auto;
      background: #ffffff;
      color: var(--text);
      border-radius: 20px;
      padding: 22px 18px;
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.35);
    }

    .welcome-emblem {
      width: 54px;
      height: 54px;
      border-radius: 15px;
      background: linear-gradient(135deg, #1e3a8a, #2563eb);
      color: #ffffff;
      font-size: 1.6rem;
      font-weight: 700;
      display: grid;
      place-items: center;
      margin: 0 auto 10px;
      box-shadow: 0 6px 16px rgba(37, 99, 235, 0.28);
    }

    .welcome-title { font-size: 1.3rem; font-weight: 700; color: var(--primary); text-align: center; margin-bottom: 4px; }
    .welcome-sub { font-size: 0.85rem; color: var(--text-muted); text-align: center; margin-bottom: 16px; }
    .welcome-skip-btn { display: block; width: 100%; text-align: center; margin-top: 10px; padding: 8px; font-size: 0.84rem; font-weight: 600; color: var(--text-muted); }

    /* Interactive Voice Sheet */
    .talk-overlay {
      position: fixed;
      inset: 0;
      z-index: 1400;
      background: rgba(15, 23, 42, 0.58);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      display: none;
      align-items: flex-end;
      justify-content: center;
    }

    .talk-overlay.open { display: flex; }

    .talk-sheet {
      width: 100%;
      max-width: 540px;
      max-height: 88vh;
      background: #ffffff;
      color: var(--text);
      border-radius: 22px 22px 0 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 -10px 36px rgba(15, 23, 42, 0.28);
      padding-bottom: env(safe-area-inset-bottom);
    }

    @media (min-width: 768px) {
      .talk-overlay { align-items: center; padding: 20px; }
      .talk-sheet { border-radius: 20px; max-height: 82vh; }
    }

    .talk-header {
      background: linear-gradient(135deg, #172554, #1e3a8a);
      color: #ffffff;
      padding: 13px 15px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-shrink: 0;
    }

    .talk-header-left { display: flex; align-items: center; gap: 10px; min-width: 0; }

    .talk-avatar {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.16);
      display: grid;
      place-items: center;
      font-weight: 700;
      font-size: 0.98rem;
      flex-shrink: 0;
    }

    .talk-title { font-size: 0.96rem; font-weight: 700; line-height: 1.2; }
    .talk-status { font-size: 0.72rem; color: #bfdbfe; }

    .talk-header-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }

    .talk-lang-toggle {
      padding: 5px 9px;
      border-radius: 999px;
      background: rgba(250, 204, 21, 0.2);
      border: 1px solid rgba(250, 204, 21, 0.55);
      color: #fef08a;
      font-size: 0.74rem;
      font-weight: 700;
    }

    .talk-close-btn {
      padding: 6px 10px;
      border-radius: 9px;
      background: rgba(255, 255, 255, 0.15);
      color: #ffffff;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .talk-feed {
      flex: 1;
      overflow-y: auto;
      padding: 14px 14px 10px;
      background: var(--bg);
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-height: 180px;
    }

    .talk-bubble {
      max-width: 88%;
      padding: 10px 13px;
      border-radius: 14px;
      font-size: 0.9rem;
      line-height: 1.55;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .talk-bubble.jonathan {
      align-self: flex-start;
      background: #ffffff;
      color: var(--text);
      border: 1px solid var(--border);
      border-bottom-left-radius: 4px;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.05);
    }

    .talk-bubble.user {
      align-self: flex-end;
      background: var(--accent);
      color: #ffffff;
      border-bottom-right-radius: 4px;
    }

    .talk-bubble-title { font-weight: 700; color: var(--primary); margin-bottom: 4px; font-family: Georgia, "Noto Sans Telugu", serif; }
    .talk-bubble-ref { font-size: 0.78rem; font-weight: 700; color: var(--accent); margin-top: 6px; }

    .talk-bubble-badge {
      display: inline-block;
      font-size: 0.7rem;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--success-bg);
      color: var(--success);
      margin-bottom: 5px;
    }

    .talk-interim {
      align-self: flex-end;
      font-size: 0.84rem;
      font-style: italic;
      color: var(--text-muted);
      padding: 6px 10px;
      border-radius: 10px;
      background: var(--accent-soft);
    }

    .talk-chips-row {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      padding: 8px 14px 4px;
      background: #ffffff;
      border-top: 1px solid var(--border);
      flex-shrink: 0;
    }

    .talk-chip {
      padding: 6px 11px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--primary);
      border: 1px solid #bfdbfe;
      font-size: 0.78rem;
      font-weight: 600;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .talk-chip.highlight { background: #fef9c3; border-color: #facc15; color: #854d0e; }
    .talk-chip.danger { background: var(--danger-bg); border-color: #fca5a5; color: var(--danger); }

    .talk-controls {
      background: #ffffff;
      padding: 10px 14px 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }

    .talk-mic-row { display: flex; align-items: center; justify-content: center; gap: 14px; width: 100%; }

    .talk-mic-btn {
      width: 68px;
      height: 68px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1e3a8a, #2563eb);
      color: #ffffff;
      font-size: 1.65rem;
      display: grid;
      place-items: center;
      box-shadow: 0 6px 18px rgba(37, 99, 235, 0.35);
      transition: transform 0.15s ease, background 0.2s ease;
    }

    .talk-mic-btn.listening { background: linear-gradient(135deg, #dc2626, #ef4444); animation: micPulse 1.15s infinite; }
    .talk-mic-btn.speaking { background: linear-gradient(135deg, #15803d, #22c55e); }

    @keyframes micPulse {
      0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.55); }
      70% { box-shadow: 0 0 0 18px rgba(239, 68, 68, 0); }
      100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
    }

    .talk-mini-action { padding: 8px 12px; border-radius: 10px; background: var(--surface-soft); color: var(--primary); font-size: 0.8rem; font-weight: 600; }
    .talk-mini-action.danger { background: var(--danger-bg); color: var(--danger); }
    .talk-text-form { display: flex; gap: 8px; width: 100%; }

    .talk-text-input {
      flex: 1;
      padding: 9px 12px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--surface-soft);
      font-size: 0.88rem;
    }

    .talk-text-input:focus { outline: none; border-color: var(--accent); background: #ffffff; }
    .voice-range-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  `;

  function injectStyles() {
    if (document.getElementById('jonathan-voice-styles')) return;
    const style = document.createElement('style');
    style.id = 'jonathan-voice-styles';
    style.textContent = VOICE_STYLES;
    document.head.appendChild(style);
  }

  /* ============================================================
     1. LANGUAGE HELPERS, LOCAL PROFILE & BILINGUAL VOICE ENGINE
     ============================================================ */
  function getContentLang() {
    return window.JonathanLang?.getContentLang ? window.JonathanLang.getContentLang() : 'en';
  }

  function getUiLang() {
    return window.JonathanLang?.getUiLang ? window.JonathanLang.getUiLang() : 'en';
  }

  function isTeluguContent() {
    return getContentLang() === 'te';
  }

  function hasTeluguScript(text) {
    return /[\u0C00-\u0C7F]/.test(String(text || ''));
  }

  function readProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const persona = parsed.voicePersona === 'female_lovely' ? 'female_lovely' : 'manly_divine';
      const pDef = VOICE_PERSONAS[persona];
      return {
        name: typeof parsed.name === 'string' ? parsed.name : '',
        voicePersona: persona,
        voiceURI: typeof parsed.voiceURI === 'string' ? parsed.voiceURI : '',
        recognitionLang: parsed.recognitionLang || (isTeluguContent() ? 'te-IN' : 'en-IN'),
        rate: Number(parsed.rate) || pDef.rate,
        pitch: Number(parsed.pitch) || pDef.pitch,
        morningGreeting:
          typeof parsed.morningGreeting === 'string' && parsed.morningGreeting.trim()
            ? parsed.morningGreeting
            : DEFAULT_GREETING_EN,
        morningGreetingTe:
          typeof parsed.morningGreetingTe === 'string' && parsed.morningGreetingTe.trim()
            ? parsed.morningGreetingTe
            : DEFAULT_GREETING_TE,
        onboarded: Boolean(parsed.onboarded)
      };
    } catch (_) {
      return {
        name: '',
        voicePersona: 'manly_divine',
        voiceURI: '',
        recognitionLang: isTeluguContent() ? 'te-IN' : 'en-IN',
        rate: VOICE_PERSONAS.manly_divine.rate,
        pitch: VOICE_PERSONAS.manly_divine.pitch,
        morningGreeting: DEFAULT_GREETING_EN,
        morningGreetingTe: DEFAULT_GREETING_TE,
        onboarded: false
      };
    }
  }

  function writeProfile(next) {
    profile = { ...profile, ...next };
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch (_) {}
  }

  let profile = readProfile();
  let latestCtx = null;
  let cachedVoices = [];
  let speakSessionToken = 0;
  let isCurrentlySpeaking = false;

  function loadVoicesList() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    try {
      const list = window.speechSynthesis.getVoices() || [];
      if (list.length > 0) cachedVoices = list;
    } catch (_) {}
    return cachedVoices;
  }

  const MALE_VOICE_RX = [
    /google.*(uk|us|india|telugu|australian).*male/i,
    /te[-_]in[-_]x[-_](tem|teb|ted|tef)/i,
    /en[-_](us|gb|in|au)[-_]x[-_](iom|tpd|iol|gbd|gbb|rjs|ene|end|aub|aud)\b/i,
    /\b(mohan|daniel|guy|andrew|brian|christopher|arthur|george|matthew|aaron|rishi|oliver|ryan|thomas|alex|david|mark|james|liam|eric|roger|steffan|male)\b/i
  ];

  const FEMALE_VOICE_RX = [
    /google.*(uk|us|india|telugu|australian).*female/i,
    /te[-_]in[-_]x[-_](tea|tec|teg|tel)/i,
    /en[-_](us|gb|in|au)[-_]x[-_](sfg|iob|tpc|iog|gba|gbg|gbc|ena|enc|aua|auc)\b/i,
    /\b(shruti|chitra|samantha|ava|aria|jenny|emma|sonia|libby|karen|moira|tessa|veena|neerja|allison|victoria|kate|serena|susan|zira|hazel|heather|claire|michelle|ana|natasha|female)\b/i
  ];

  function matchesAny(text, regexList) {
    return regexList.some((rx) => rx.test(text));
  }

  function isVoiceForLang(voice, langCode) {
    const l = String(voice?.lang || '').replace('_', '-').toLowerCase();
    const n = String(voice?.name || '').toLowerCase();
    if (langCode === 'te') {
      return l === 'te' || l.startsWith('te-') || /telugu/i.test(n);
    }
    return l === 'en' || l.startsWith('en-');
  }

  function pickVoiceForPersona(personaId, preferredURI, langCode = getContentLang()) {
    const voices = loadVoicesList();
    if (!voices.length) return null;

    // Only use preferredURI if it matches the requested language
    if (preferredURI) {
      const exact = voices.find((v) => v.voiceURI === preferredURI);
      if (exact && isVoiceForLang(exact, langCode)) return exact;
    }

    const langPool = voices.filter((v) => isVoiceForLang(v, langCode));
    const pool = langPool.length ? langPool : voices;
    const isFemale = personaId === 'female_lovely';
    const targetRx = isFemale ? FEMALE_VOICE_RX : MALE_VOICE_RX;
    const oppositeRx = isFemale ? MALE_VOICE_RX : FEMALE_VOICE_RX;

    for (const rx of targetRx) {
      const hit = pool.find((v) => {
        const desc = `${v.name} ${v.voiceURI} ${v.lang}`;
        return rx.test(desc) && !matchesAny(desc, oppositeRx);
      });
      if (hit) return hit;
    }

    const neutral = pool.find((v) => !matchesAny(`${v.name} ${v.voiceURI}`, oppositeRx));
    return neutral || pool[0] || voices[0];
  }

  function describeMatchedVoice(personaId, preferredURI, langCode = getContentLang()) {
    const voices = loadVoicesList();
    const hasLangVoice = voices.some((v) => isVoiceForLang(v, langCode));
    const v = pickVoiceForPersona(personaId, preferredURI, langCode);
    const pDef = VOICE_PERSONAS[personaId] || VOICE_PERSONAS.manly_divine;
    if (langCode === 'te' && (!hasLangVoice || nativeTeluguBlocked)) {
      return '✨ Phonetic Telugu voice active (works right away!). For native Telugu accent: Android Settings → Text-to-speech → Install Telugu.';
    }
    if (!v) return `${pDef.title} (using device default tone)`;
    return `Matched voice: ${v.name} (${v.lang || langCode})`;
  }

  function getSortedVoiceOptions(langCode = getContentLang()) {
    const voices = loadVoicesList();
    const primary = voices.filter((v) => isVoiceForLang(v, langCode));
    const secondary = voices.filter((v) => !isVoiceForLang(v, langCode) && (isVoiceForLang(v, 'en') || isVoiceForLang(v, 'te')));
    const rest = voices.filter((v) => !primary.includes(v) && !secondary.includes(v));
    return [...primary, ...secondary, ...rest];
  }

  function buildVoiceOptionsHtml(selectedURI, escapeHtml, langCode = getContentLang()) {
    const sorted = getSortedVoiceOptions(langCode);
    const autoOpt = `<option value="" ${!selectedURI ? 'selected' : ''}>✨ Auto-Match Selected Persona</option>`;
    const opts = sorted
      .slice(0, 48)
      .map((v) => {
        const label = `${v.name} (${v.lang || 'default'})`;
        return `<option value="${escapeHtml(v.voiceURI)}" ${selectedURI === v.voiceURI ? 'selected' : ''}>${escapeHtml(label)}</option>`;
      })
      .join('');
    return autoOpt + opts;
  }

  function refreshAnyOpenVoiceSelects() {
    if (!latestCtx) return;
    const cLang = getContentLang();
    document.querySelectorAll('[data-voice-select]').forEach((sel) => {
      const curVal = sel.value || sel.dataset.selectedUri || profile.voiceURI || '';
      const targetLang = sel.dataset.contentLang || cLang;
      sel.innerHTML = buildVoiceOptionsHtml(curVal, latestCtx.escapeHtml, targetLang);
      sel.value = curVal;
    });
    document.querySelectorAll('[data-voice-match-hint]').forEach((el) => {
      const persona = el.dataset.personaId || profile.voicePersona;
      const uri = el.dataset.voiceUri || '';
      const targetLang = el.dataset.contentLang || cLang;
      el.textContent = describeMatchedVoice(persona, uri, targetLang);
    });
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    loadVoicesList();
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      loadVoicesList();
      refreshAnyOpenVoiceSelects();
    });
  }

  function getDisplayName() {
    const trimmed = (profile.name || '').trim();
    return trimmed || (isTeluguContent() ? 'మిత్రమా' : 'friend');
  }

  function formatMorningGreeting(customName, customTemplate, langOverride) {
    const lang = langOverride || getContentLang();
    const fallbackName = lang === 'te' ? 'మిత్రమా' : 'friend';
    const name = (customName !== undefined ? customName : profile.name || '').trim() || fallbackName;
    const defaultTpl = lang === 'te' ? DEFAULT_GREETING_TE : DEFAULT_GREETING_EN;
    const savedTpl = lang === 'te' ? profile.morningGreetingTe : profile.morningGreeting;
    const tpl =
      (customTemplate !== undefined ? customTemplate : savedTpl || '').trim() || defaultTpl;
    return /\{name\}/i.test(tpl) ? tpl.replace(/\{name\}/gi, name) : tpl;
  }

  function splitForSpeech(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    if (clean.length <= 180) return [clean];
    const sentences = clean.match(/[^.!?।]+[.!?।]+|[^.!?।]+$/g) || [clean];
    const chunks = [];
    let buf = '';
    for (const rawS of sentences) {
      const s = rawS.trim();
      if (!s) continue;
      if ((buf + ' ' + s).trim().length > 185 && buf) {
        chunks.push(buf.trim());
        buf = s;
      } else {
        buf = (buf + ' ' + s).trim();
      }
    }
    if (buf) chunks.push(buf.trim());
    return chunks;
  }

  let speakDelayTimer = null;
  let speakWatchdogTimer = null;
  let activeUtteranceRef = null;
  let nativeTeluguBlocked = false;

  function hasNativeTeluguVoice() {
    const voices = loadVoicesList();
    return voices.some((v) => isVoiceForLang(v, 'te'));
  }

  function toPhoneticTelugu(rawText, explicitPhonetic) {
    if (explicitPhonetic && String(explicitPhonetic).trim()) {
      return String(explicitPhonetic).trim();
    }
    if (window.JonathanChat?.teluguToPhonetic) {
      return window.JonathanChat.teluguToPhonetic(rawText);
    }
    return String(rawText || '');
  }

  function stopSpeaking() {
    speakSessionToken += 1;
    isCurrentlySpeaking = false;
    activeUtteranceRef = null;
    if (speakDelayTimer) {
      clearTimeout(speakDelayTimer);
      speakDelayTimer = null;
    }
    if (speakWatchdogTimer) {
      clearTimeout(speakWatchdogTimer);
      speakWatchdogTimer = null;
    }
    try {
      if (window.Capacitor?.Plugins?.TextToSpeech?.stop) {
        window.Capacitor.Plugins.TextToSpeech.stop().catch(() => {});
      }
    } catch (_) {}
    try {
      if ('speechSynthesis' in window) {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      }
    } catch (_) {}
    syncTalkControlsUI();
  }

  function speakWarm(text, opts = {}) {
    const hadPriorSpeech =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      (window.speechSynthesis.speaking || window.speechSynthesis.pending);

    stopSpeaking();
    const myToken = speakSessionToken;

    // Automatically infer Telugu vs English if not explicitly passed
    const detectedTe = opts.lang
      ? /^te/i.test(opts.lang)
      : hasTeluguScript(text) || isTeluguContent();

    const personaId = opts.voicePersona || profile.voicePersona || 'manly_divine';
    const pDef = VOICE_PERSONAS[personaId] || VOICE_PERSONAS.manly_divine;
    const rate = Number(opts.rate ?? profile.rate ?? pDef.rate) || pDef.rate;
    const pitch = Number(opts.pitch ?? profile.pitch ?? pDef.pitch) || pDef.pitch;
    const voiceURI = opts.voiceURI !== undefined ? opts.voiceURI : profile.voiceURI;

    // Native Capacitor TextToSpeech path (Phase 3 Android)
    if (window.Capacitor?.Plugins?.TextToSpeech?.speak) {
      const nativeChunks = splitForSpeech(text);
      if (!nativeChunks.length) {
        if (typeof opts.onEnd === 'function') opts.onEnd();
        return;
      }
      isCurrentlySpeaking = true;
      syncTalkControlsUI();
      if (typeof opts.onStart === 'function') opts.onStart();
      window.Capacitor.Plugins.TextToSpeech.speak({
        text: nativeChunks.join(' '),
        lang: opts.lang || (detectedTe ? 'te-IN' : 'en-IN'),
        rate,
        pitch
      })
        .then(() => {
          if (myToken !== speakSessionToken) return;
          isCurrentlySpeaking = false;
          syncTalkControlsUI();
          if (typeof opts.onEnd === 'function') opts.onEnd();
        })
        .catch(() => {
          if (myToken !== speakSessionToken) return;
          isCurrentlySpeaking = false;
          syncTalkControlsUI();
          if (typeof opts.onError === 'function') opts.onError();
        });
      return;
    }

    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      if (typeof opts.onError === 'function') opts.onError();
      return;
    }

    // Decide whether to speak Native Telugu (te-IN) or automatic Phonetic Telugu via en-IN
    const nativeTeAvailable = hasNativeTeluguVoice() && !nativeTeluguBlocked && !opts.forcePhonetic;
    const usePhoneticFallback = detectedTe && !nativeTeAvailable;

    const effectiveLangCode = usePhoneticFallback ? 'en' : (detectedTe ? 'te' : 'en');
    const effectiveBcpLang = usePhoneticFallback ? 'en-IN' : (opts.lang || (detectedTe ? 'te-IN' : 'en-IN'));
    const effectiveText = usePhoneticFallback ? toPhoneticTelugu(text, opts.phoneticTe) : text;

    const chunks = splitForSpeech(effectiveText);
    if (!chunks.length) {
      if (typeof opts.onEnd === 'function') opts.onEnd();
      return;
    }

    const chosenVoice = pickVoiceForPersona(personaId, voiceURI, effectiveLangCode);
    isCurrentlySpeaking = true;
    syncTalkControlsUI();
    if (typeof opts.onStart === 'function') opts.onStart();

    let idx = 0;

    function triggerPhoneticFallback() {
      if (myToken !== speakSessionToken) return;
      nativeTeluguBlocked = true;
      speakWarm(text, { ...opts, forcePhonetic: true });
    }

    function speakNextChunk() {
      if (myToken !== speakSessionToken) return;
      if (idx >= chunks.length) {
        isCurrentlySpeaking = false;
        activeUtteranceRef = null;
        syncTalkControlsUI();
        if (typeof opts.onEnd === 'function') opts.onEnd();
        return;
      }

      try {
        if (window.speechSynthesis.paused) {
          try { window.speechSynthesis.resume(); } catch (_) {}
        }

        const utter = new SpeechSynthesisUtterance(chunks[idx]);
        activeUtteranceRef = utter; // Prevent Chrome GC from silently killing utterance

        if (chosenVoice && isVoiceForLang(chosenVoice, effectiveLangCode)) {
          utter.voice = chosenVoice;
          utter.lang = chosenVoice.lang || effectiveBcpLang;
        } else {
          utter.lang = effectiveBcpLang;
        }
        utter.rate = usePhoneticFallback ? Math.min(rate, 0.88) : rate;
        utter.pitch = pitch;

        let started = false;
        if (speakWatchdogTimer) clearTimeout(speakWatchdogTimer);

        // Watchdog: if Android silently ignores a native Telugu utterance, auto-switch to Phonetic Telugu
        if (detectedTe && !usePhoneticFallback && idx === 0) {
          speakWatchdogTimer = setTimeout(() => {
            if (myToken !== speakSessionToken || started) return;
            if (!window.speechSynthesis.speaking) {
              triggerPhoneticFallback();
            }
          }, 1500);
        }

        utter.onstart = () => {
          started = true;
          if (speakWatchdogTimer) {
            clearTimeout(speakWatchdogTimer);
            speakWatchdogTimer = null;
          }
        };

        utter.onend = () => {
          if (speakWatchdogTimer) {
            clearTimeout(speakWatchdogTimer);
            speakWatchdogTimer = null;
          }
          if (myToken !== speakSessionToken) return;
          idx += 1;
          speakNextChunk();
        };

        utter.onerror = () => {
          if (speakWatchdogTimer) {
            clearTimeout(speakWatchdogTimer);
            speakWatchdogTimer = null;
          }
          if (myToken !== speakSessionToken) return;
          if (detectedTe && !usePhoneticFallback) {
            triggerPhoneticFallback();
            return;
          }
          isCurrentlySpeaking = false;
          activeUtteranceRef = null;
          syncTalkControlsUI();
          if (typeof opts.onError === 'function') opts.onError();
        };

        window.speechSynthesis.speak(utter);
      } catch (_) {
        isCurrentlySpeaking = false;
        activeUtteranceRef = null;
        syncTalkControlsUI();
        if (typeof opts.onError === 'function') opts.onError();
      }
    }

    // Android Chrome fix: wait briefly after cancel() so the next speak() is never dropped silently
    if (hadPriorSpeech) {
      speakDelayTimer = setTimeout(() => {
        speakDelayTimer = null;
        speakNextChunk();
      }, 85);
    } else {
      speakNextChunk();
    }
  }

  /* ============================================================
     2. LAYER 1: ZERO-MB BILINGUAL MINI-AI (EN + తెలుగు + TENGLISH)
     ============================================================ */
  const INTENT_TRAINING = {
    mood_lazy: [
      'i am feeling lazy', 'feeling so lazy today', 'no mood to study',
      'dont feel like studying or working', 'procrastinating and wasting time',
      'just scrolling my phone all day', 'feeling sluggish and unmotivated',
      'zero motivation right now', 'cant get off the bed',
      'బద్ధకంగా ఉంది', 'చదవాలనిపించడం లేదు', 'పని చేయాలనిపించడం లేదు', 'టైమ్ వేస్ట్ చేస్తున్నాను',
      'baddhakamga undi', 'lazy ga undi', 'chadavalani ledu', 'mood ledu', 'time waste chestunna'
    ],
    mood_anxious: [
      'i feel anxious', 'feeling very anxious and tensed', 'i am stressed about my exams',
      'my mind is overthinking everything', 'i am worried and nervous', 'feeling restless and scared',
      'too much pressure and tension', 'panicking about the future', 'not feeling peaceful inside',
      'భయంగా ఉంది', 'ఆందోళనగా ఉంది', 'టెన్షన్ గా ఉంది', 'కంగారుగా ఉంది', 'మనసు ప్రశాంతంగా లేదు',
      'bhayamga undi', 'tension ga undi', 'andolanaga undi', 'kangaruga undi', 'overthinking chestunna'
    ],
    mood_lonely: [
      'i feel lonely', 'feeling very alone today', 'nobody understands me',
      'no one to talk to right now', 'feeling isolated and empty inside', 'i miss my friends and family',
      'ఒంటరిగా అనిపిస్తోంది', 'ఒంటరితనం', 'ఎవరూ లేరు', 'మాట్లాడటానికి ఎవరూ లేరు',
      'ontariga undi', 'ontariga anipistondi', 'alone ga undi', 'evaru leru'
    ],
    mood_tired: [
      'i am so tired', 'feeling exhausted and drained', 'my head feels heavy and sleepy',
      'completely burned out today', 'zero energy body is aching', 'feeling weary and fatigued',
      'అలసిపోయాను', 'నీరసంగా ఉంది', 'నిద్ర వస్తోంది', 'తల భారంగా ఉంది', 'శక్తి లేదు',
      'alasipoyanu', 'neerasamga undi', 'nidra vastondi', 'tired ga undi'
    ],
    mood_discouraged: [
      'i am discouraged', 'feeling sad and low today', 'i feel like quitting everything',
      'nothing is working out for me', 'i failed and feel hopeless', 'feeling down depressed and upset',
      'tough day feeling frustrated', 'i want to give up', 'heart is heavy and crying',
      'నిరుత్సాహంగా ఉంది', 'బాధగా ఉంది', 'మనసు బాలేదు', 'వదిలేయాలనిపిస్తోంది', 'ఏమీ కుదరడం లేదు',
      'badhaga undi', 'nirutsahamga undi', 'manasu baledu', 'sad ga undi', 'give up cheyalani undi'
    ],
    mood_grateful: [
      'i am feeling grateful', 'so thankful and blessed today', 'praise god had a wonderful day',
      'feeling very happy and joyful', 'everything went really well today', 'god is so good to me',
      'సంతోషంగా ఉంది', 'దేవునికి వందనాలు', 'కృతజ్ఞతగా ఉంది', 'చాలా బాగుంది ఈరోజు',
      'santhoshamga undi', 'happy ga undi', 'devuniki vandanalu', 'chala bagundi'
    ],
    mood_strength: [
      'i need strength and courage', 'motivate me for my exam preparation',
      'help me stay strong and focused', 'give me discipline to study hard', 'need confidence and boldness',
      'ధైర్యం కావాలి', 'బలం కావాలి', 'మోటివేషన్ కావాలి', 'పరీక్షలకు బలం కావాలి',
      'dhairyam kavali', 'balam kavali', 'motivation kavali'
    ],
    mood_guidance: [
      'i am confused', 'i dont know what to do next', 'need wisdom and guidance from god',
      'feeling lost help me make a decision', 'show me the right direction and path',
      'ఏం చేయాలో అర్థం కావడం లేదు', 'కన్ఫ్యూజ్ గా ఉంది', 'దారి చూపించు', 'జ్ఞానం కావాలి',
      'em cheyalo artham kavatledu', 'confuse ga undi', 'dari chupinchu'
    ],
    bored_story: [
      'i am bored', 'getting so bored right now', 'nothing to do feeling bored',
      'entertain me i am bored', 'timepass i am bored',
      'బోర్ కొడుతోంది', 'చాలా బోర్ గా ఉంది', 'ఏమీ తోచడం లేదు', 'బోరింగ్ గా ఉంది',
      'bore koduthondi', 'bore kottindi', 'boring ga undi', 'emi tochatledu', 'timepass avvatledu'
    ],
    tell_story: [
      'tell me a bible story', 'read an inspiring story aloud', 'give me another story',
      'i want to hear a story',
      'కథ చెప్పు', 'బైబిల్ కథ చెప్పు', 'మరో కథ చెప్పు', 'ఒక కథ చదువు',
      'katha cheppu', 'bible katha cheppu', 'maro katha cheppu'
    ],
    give_verse: [
      'give me a bible verse', 'read scripture for me', 'share the word of god', 'daily verse of encouragement',
      'వాక్యం చెప్పు', 'బైబిల్ వాక్యం చెప్పు', 'దేవుని వాక్యం చదువు', 'మరో వాక్యం చెప్పు',
      'vakyam cheppu', 'bible vakyam cheppu', 'maro vakyam cheppu'
    ],
    morning_greeting: [
      'good morning jonathan', 'wake me up with morning greeting', 'start my morning right',
      'శుభోదయం', 'శుభోదయం జోనాథన్', 'గుడ్ మార్నింగ్', 'shubhodayam'
    ],
    check_schedule: [
      'what is next on my schedule', 'read today timetable and routine',
      'what should i do right now', 'what slots do i have left today',
      'తర్వాత ఏముంది', 'ఈరోజు షెడ్యూల్ ఏంటి', 'ఇప్పుడు ఏం చేయాలి', 'నా టైమ్ టేబుల్ చెప్పు',
      'tarvata emundi', 'schedule cheppu', 'timetable cheppu', 'ippudu em cheyali'
    ],
    music_play: [
      'play my music', 'start playing worship songs', 'play a song from library', 'resume background music',
      'పాట పెట్టు', 'మ్యూజిక్ ప్లే చేయి', 'పాటలు పెట్టు', 'pata pettu', 'song pettu', 'music pettu'
    ],
    music_stop: [
      'stop the music', 'pause the song', 'turn off background audio',
      'పాట ఆపు', 'మ్యూజిక్ ఆపు', 'pata aapu', 'song aapu', 'music aapu'
    ],
    music_next: [
      'play next song', 'skip to the next track', 'change the song',
      'తర్వాతి పాట', 'మరో పాట పెట్టు', 'next pata', 'maro pata'
    ]
  };

  const NLU_STOPWORDS = new Set([
    'i', 'me', 'my', 'am', 'im', 'is', 'are', 'was', 'be', 'the', 'a', 'an', 'to', 'of',
    'in', 'on', 'at', 'for', 'and', 'or', 'so', 'very', 'really', 'just', 'that', 'this',
    'it', 'with', 'about', 'right', 'now', 'today', 'please', 'can', 'you', 'hey', 'hi',
    'hello', 'jonathan', 'like', 'some', 'any', 'do', 'does', 'నాకు', 'నేను', 'చాలా', 'ఉంది', 'గా', 'జోనాథన్'
  ]);

  const SOUND_ALIKE_LEXICON = [
    'anxious', 'anxiety', 'bored', 'boring', 'lazy', 'tired', 'lonely', 'stressed',
    'tensed', 'tension', 'worried', 'scared', 'afraid', 'nervous', 'restless',
    'exhausted', 'sleepy', 'drained', 'discouraged', 'hopeless', 'frustrated',
    'grateful', 'thankful', 'blessed', 'confused', 'wisdom', 'guidance', 'courage',
    'strength', 'motivation', 'procrastinating', 'schedule', 'timetable', 'prayer',
    'diary', 'journal', 'story', 'verse', 'scripture', 'countdown', 'pomodoro', 'focus',
    'baddhakamga', 'bhayamga', 'ontariga', 'alasipoyanu', 'badhaga', 'santhoshamga', 'dhairyam', 'koduthondi'
  ];

  function levenshtein(a, b) {
    if (a === b) return 0;
    const al = a.length;
    const bl = b.length;
    if (!al) return bl;
    if (!bl) return al;
    if (Math.abs(al - bl) > 2) return 3;
    const dp = new Array(bl + 1);
    for (let j = 0; j <= bl; j++) dp[j] = j;
    for (let i = 1; i <= al; i++) {
      let prev = dp[0];
      dp[0] = i;
      for (let j = 1; j <= bl; j++) {
        const tmp = dp[j];
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
        prev = tmp;
      }
    }
    return dp[bl];
  }

  function applyPhoneticCorrections(text) {
    let s = String(text || '').toLowerCase();

    if (/\b(feel|feeling|felt|am|i'm|im|getting|so|very|too|bit)\b/.test(s)) {
      s = s
        .replace(/\b(access|actions|action|anchors|anchor|anxes|angus|inches|ashes|axes|angst)\b/g, 'anxious')
        .replace(/\b(board|broad|bald|borde|boar|bold)\b/g, 'bored')
        .replace(/\b(tier|tyre|tire|tied)\b/g, 'tired')
        .replace(/\b(lasie|lazi|daisy|hazy|crazy)\b/g, 'lazy')
        .replace(/\b(tense|tents|tens|densed)\b/g, 'tensed')
        .replace(/\b(loanly)\b/g, 'lonely');
    }

    if (/^(access|actions|anxes|angus)$/i.test(s.trim())) s = 'anxious';
    if (/^(board|broad)$/i.test(s.trim())) s = 'bored';
    if (/^(lasie|lazi)$/i.test(s.trim())) s = 'lazy';

    // Preserve BOTH English alphanumeric AND Telugu Unicode characters (\u0C00-\u0C7F)
    const words = s.replace(/[^a-z0-9\u0C00-\u0C7F\s']/g, ' ').split(/\s+/).filter(Boolean);
    const fixed = words.map((w) => {
      if (hasTeluguScript(w)) return w;
      const cleanW = w.replace(/'/g, '');
      if (cleanW.length < 4 || SOUND_ALIKE_LEXICON.includes(cleanW)) return cleanW;
      let bestWord = cleanW;
      let bestDist = 3;
      const maxAllowed = cleanW.length >= 7 ? 2 : 1;
      for (const target of SOUND_ALIKE_LEXICON) {
        if (target[0] !== cleanW[0] && cleanW.length < 6) continue;
        const d = levenshtein(cleanW, target);
        if (d <= maxAllowed && d < bestDist) {
          bestDist = d;
          bestWord = target;
        }
      }
      return bestWord;
    });

    return fixed.join(' ');
  }

  function stemWord(w) {
    if (hasTeluguScript(w)) return w;
    if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3);
    if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2);
    if (w.length > 4 && w.endsWith('es')) return w.slice(0, -2);
    if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
    return w;
  }

  function extractFeatures(text) {
    const corrected = applyPhoneticCorrections(text);
    const rawTokens = corrected.split(/\s+/).filter((t) => t.length >= 2);
    const filtered = rawTokens.filter((t) => !NLU_STOPWORDS.has(t));
    const base = filtered.length ? filtered : rawTokens;
    const feats = [];
    for (let i = 0; i < base.length; i++) {
      feats.push(base[i]);
      const st = stemWord(base[i]);
      if (st !== base[i]) feats.push(st);
      if (i + 1 < base.length) feats.push(`${base[i]}_${base[i + 1]}`);
    }
    return feats;
  }

  const miniAiModel = (function buildMiniAi() {
    const docs = [];
    const df = new Map();

    Object.entries(INTENT_TRAINING).forEach(([intent, examples]) => {
      for (const ex of examples) {
        const feats = extractFeatures(ex);
        const tf = new Map();
        for (const f of feats) tf.set(f, (tf.get(f) || 0) + 1);
        new Set(feats).forEach((f) => df.set(f, (df.get(f) || 0) + 1));
        docs.push({ intent, tf });
      }
    });

    const N = docs.length || 1;
    const idf = new Map();
    df.forEach((count, term) => {
      idf.set(term, Math.log((N + 1) / (count + 1)) + 1);
    });

    const vectors = docs.map((d) => {
      const vec = new Map();
      let normSq = 0;
      d.tf.forEach((cnt, term) => {
        const w = cnt * (idf.get(term) || 1);
        vec.set(term, w);
        normSq += w * w;
      });
      return { intent: d.intent, vec, norm: Math.sqrt(normSq) || 1 };
    });

    function scoreText(text) {
      const feats = extractFeatures(text);
      if (!feats.length) return { intent: null, score: 0 };

      const qVec = new Map();
      let qNormSq = 0;
      for (const f of feats) qVec.set(f, (qVec.get(f) || 0) + 1);
      qVec.forEach((cnt, term) => {
        const w = cnt * (idf.get(term) || 1.15);
        qVec.set(term, w);
        qNormSq += w * w;
      });
      const qNorm = Math.sqrt(qNormSq) || 1;

      const intentBest = new Map();
      for (const doc of vectors) {
        let dot = 0;
        qVec.forEach((qw, term) => {
          const dw = doc.vec.get(term);
          if (dw) dot += qw * dw;
        });
        if (dot > 0) {
          const sim = dot / (qNorm * doc.norm);
          const prev = intentBest.get(doc.intent) || 0;
          if (sim > prev) intentBest.set(doc.intent, sim);
        }
      }

      let bestIntent = null;
      let bestScore = 0;
      intentBest.forEach((sc, intent) => {
        if (sc > bestScore) { bestScore = sc; bestIntent = intent; }
      });
      return { intent: bestIntent, score: bestScore };
    }

    function classifyCandidates(candidates) {
      let best = { intent: null, score: 0, matchedText: '' };
      for (const raw of candidates) {
        const res = scoreText(raw);
        if (res.score > best.score) best = { intent: res.intent, score: res.score, matchedText: raw };
      }
      return best;
    }

    // Export English prototypes for optional Layer 2 English neural worker
    const prototypes = [];
    Object.entries(INTENT_TRAINING).forEach(([intent, examples]) => {
      examples.filter((ex) => !hasTeluguScript(ex)).slice(0, 6).forEach((text) => prototypes.push({ intent, text }));
    });

    return { classifyCandidates, prototypes };
  })();

  /* ============================================================
     3. LAYER 2: OPTIONAL ON-DEVICE NEURAL BRAIN (Web Worker)
     ============================================================ */
  function readAiPref() {
    try {
      const raw = localStorage.getItem(AI_PREF_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return { enabled: Boolean(parsed.enabled), downloaded: Boolean(parsed.downloaded) };
    } catch (_) {
      return { enabled: false, downloaded: false };
    }
  }

  function writeAiPref(next) {
    aiPref = { ...aiPref, ...next };
    try { localStorage.setItem(AI_PREF_KEY, JSON.stringify(aiPref)); } catch (_) {}
  }

  let aiPref = readAiPref();

  const neuralState = {
    worker: null,
    status: 'idle',
    progress: 0,
    statusMsg: 'Instant Mini-AI active (0 MB, English + తెలుగు + Tenglish). Download Neural Brain for deep English phrasing.',
    reqSeq: 0,
    pending: new Map()
  };

  function syncNeuralCardUI() {
    const badge = document.getElementById('ai-brain-badge');
    const bar = document.getElementById('ai-brain-progress-fill');
    const barWrap = document.getElementById('ai-brain-progress-wrap');
    const msg = document.getElementById('ai-brain-status-msg');
    const dlBtn = document.getElementById('btn-ai-download');
    const clearBtn = document.getElementById('btn-ai-clear');

    if (badge) {
      if (neuralState.status === 'ready') badge.textContent = '🧠 Neural Ready';
      else if (neuralState.status === 'loading') badge.textContent = `Loading ${neuralState.progress}%`;
      else badge.textContent = 'Mini-AI (0 MB)';
    }
    if (barWrap) barWrap.style.display = neuralState.status === 'loading' ? 'block' : 'none';
    if (bar) bar.style.width = `${neuralState.progress}%`;
    if (msg) msg.textContent = neuralState.statusMsg;
    if (dlBtn) {
      dlBtn.disabled = neuralState.status === 'loading';
      if (neuralState.status === 'ready') dlBtn.textContent = '✅ Neural Brain Active (Offline)';
      else if (neuralState.status === 'loading') dlBtn.textContent = `Downloading... ${neuralState.progress}%`;
      else dlBtn.textContent = aiPref.downloaded ? '⚡ Load Cached Neural Brain' : '⬇️ Download Smart Brain (~23 MB)';
    }
    if (clearBtn) {
      clearBtn.style.display = aiPref.downloaded || neuralState.status === 'ready' ? 'inline-flex' : 'none';
    }
  }

  function ensureNeuralWorker() {
    if (neuralState.worker) return neuralState.worker;
    if (typeof Worker === 'undefined') return null;

    try {
      const w = new Worker('./ai-worker.js?v=2.5', { type: 'module' });
      w.addEventListener('message', (event) => {
        const msg = event.data || {};
        if (msg.type === 'status' || msg.type === 'progress') {
          neuralState.status = 'loading';
          neuralState.progress = Number(msg.progress) || neuralState.progress;
          neuralState.statusMsg = msg.file ? `Loading ${msg.file} (${neuralState.progress}%)...` : (msg.message || 'Loading Smart Brain...');
          syncNeuralCardUI();
        } else if (msg.type === 'ready') {
          neuralState.status = 'ready';
          neuralState.progress = 100;
          neuralState.statusMsg = 'Smart Neural Brain ready! Works 100% offline.';
          writeAiPref({ enabled: true, downloaded: true });
          syncNeuralCardUI();
          if (latestCtx) latestCtx.showToast('🧠 Smart Neural Brain is ready offline!');
        } else if (msg.type === 'result') {
          const resolver = neuralState.pending.get(msg.requestId);
          if (resolver) {
            neuralState.pending.delete(msg.requestId);
            resolver(msg);
          }
        } else if (msg.type === 'cleared') {
          neuralState.status = 'idle';
          neuralState.progress = 0;
          neuralState.statusMsg = 'Neural cache cleared. Instant Mini-AI (0 MB) remains active.';
          writeAiPref({ enabled: false, downloaded: false });
          syncNeuralCardUI();
          if (latestCtx) latestCtx.showToast('AI model cache cleared.');
        } else if (msg.type === 'error') {
          neuralState.status = 'error';
          neuralState.statusMsg = `Neural Brain unavailable: ${msg.message}. Instant Mini-AI still works.`;
          syncNeuralCardUI();
          neuralState.pending.forEach((res) => res({ intent: null, score: 0 }));
          neuralState.pending.clear();
        }
      });
      w.addEventListener('error', () => {
        neuralState.status = 'error';
        neuralState.statusMsg = 'Could not start AI worker. Instant Mini-AI still works.';
        syncNeuralCardUI();
      });
      neuralState.worker = w;
      return w;
    } catch (_) {
      return null;
    }
  }

  function initNeuralBrain() {
    const w = ensureNeuralWorker();
    if (!w) {
      if (latestCtx) latestCtx.showToast('Web Workers not supported in this browser.');
      return;
    }
    if (neuralState.status === 'loading' || neuralState.status === 'ready') return;
    neuralState.status = 'loading';
    neuralState.progress = 3;
    neuralState.statusMsg = aiPref.downloaded ? 'Waking up cached Neural Brain...' : 'Downloading quantized neural model (~23 MB once)...';
    syncNeuralCardUI();
    w.postMessage({ type: 'init', prototypes: miniAiModel.prototypes });
  }

  function classifyWithNeuralBrain(candidates) {
    if (neuralState.status !== 'ready' || !neuralState.worker) {
      return Promise.resolve({ intent: null, score: 0 });
    }
    return new Promise((resolve) => {
      const requestId = ++neuralState.reqSeq;
      const timer = setTimeout(() => {
        if (neuralState.pending.has(requestId)) {
          neuralState.pending.delete(requestId);
          resolve({ intent: null, score: 0 });
        }
      }, 3500);
      neuralState.pending.set(requestId, (res) => {
        clearTimeout(timer);
        resolve(res || { intent: null, score: 0 });
      });
      neuralState.worker.postMessage({ type: 'classify', requestId, candidates });
    });
  }

  function clearNeuralBrainCache() {
    const w = ensureNeuralWorker();
    if (w) w.postMessage({ type: 'clear' });
    else {
      writeAiPref({ enabled: false, downloaded: false });
      neuralState.status = 'idle';
      syncNeuralCardUI();
    }
  }

  /* ============================================================
     4. PERSONA CARDS & DUAL-LANGUAGE WELCOME SCREEN
     ============================================================ */
  function renderPersonaCardsHtml(selectedId, langCode = getContentLang()) {
    const te = langCode === 'te';
    return `
      <div class="voice-persona-grid">
        ${Object.values(VOICE_PERSONAS)
          .map(
            (p) => `
              <button
                type="button"
                class="voice-persona-card ${selectedId === p.id ? 'selected' : ''}"
                data-pick-voice-persona="${p.id}"
              >
                <span class="voice-persona-icon">${p.icon}</span>
                <span class="voice-persona-title">${te ? p.titleTe : p.title}</span>
                <span class="voice-persona-desc">${te ? p.descTe : p.desc}</span>
              </button>
            `
          )
          .join('')}
      </div>
    `;
  }

  let welcomeEl = null;

  function closeWelcomeOverlay() {
    stopSpeaking();
    if (welcomeEl) {
      welcomeEl.classList.remove('open');
      welcomeEl.innerHTML = '';
    }
    document.body.style.overflow = '';
  }

  function openWelcomeOverlay(ctx) {
    injectStyles();
    latestCtx = ctx || latestCtx;
    if (!welcomeEl || !document.body.contains(welcomeEl)) {
      welcomeEl = document.createElement('div');
      welcomeEl.id = 'jonathan-welcome-overlay';
      welcomeEl.className = 'welcome-overlay';
      document.body.appendChild(welcomeEl);
    }

    let chosenContentLang = getContentLang();
    let chosenUiLang = getUiLang();
    let chosenPersona = profile.voicePersona || 'manly_divine';
    const esc = ctx.escapeHtml;

    const currentGreeting = chosenContentLang === 'te' ? profile.morningGreetingTe : profile.morningGreeting;

    welcomeEl.innerHTML = `
      <form id="welcome-setup-form" class="welcome-card">
        <div class="welcome-emblem">J</div>
        <h1 class="welcome-title">Welcome to Jonathan</h1>
        <p class="welcome-sub">
          Your personal, offline daily companion. Everything stays privately on your phone.
        </p>

        <div class="form-group">
          <label class="form-label" for="welcome-name-input">What should Jonathan call you? *</label>
          <input id="welcome-name-input" class="form-input" type="text" required placeholder="Enter your name..." value="${esc(profile.name)}" />
        </div>

        <div class="form-group">
          <label class="form-label">Jonathan's Voice, Alarm, Verses &amp; Stories</label>
          <div class="lang-choice-row">
            <button type="button" class="lang-choice-btn ${chosenContentLang === 'en' ? 'selected' : ''}" data-welcome-clang="en">
              English
              <span class="lang-choice-sub">Voice, KJV &amp; Stories</span>
            </button>
            <button type="button" class="lang-choice-btn ${chosenContentLang === 'te' ? 'selected' : ''}" data-welcome-clang="te">
              తెలుగు (Telugu)
              <span class="lang-choice-sub">స్వరం, వాక్యాలు &amp; కథలు</span>
            </button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">App Menus &amp; Buttons</label>
          <div class="lang-choice-row">
            <button type="button" class="lang-choice-btn ${chosenUiLang === 'en' ? 'selected' : ''}" data-welcome-uilang="en">
              English
              <span class="lang-choice-sub">Recommended default</span>
            </button>
            <button type="button" class="lang-choice-btn ${chosenUiLang === 'te' ? 'selected' : ''}" data-welcome-uilang="te">
              తెలుగు
              <span class="lang-choice-sub">తెలుగు మెనూలు</span>
            </button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Choose Jonathan's Voice Style</label>
          <div id="welcome-persona-wrap">${renderPersonaCardsHtml(chosenPersona, chosenContentLang)}</div>
          <div class="voice-match-hint" id="welcome-voice-hint" data-voice-match-hint data-persona-id="${esc(chosenPersona)}" data-content-lang="${esc(chosenContentLang)}" data-voice-uri="">
            ${esc(describeMatchedVoice(chosenPersona, '', chosenContentLang))}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="welcome-greeting-input">Morning Alarm Greeting</label>
          <textarea id="welcome-greeting-input" class="form-textarea" style="min-height:74px;">${esc(currentGreeting)}</textarea>
          <div class="muted" style="font-size:0.74rem;margin-top:4px;">Use <code>{name}</code> wherever you want Jonathan to say your name.</div>
        </div>

        <div class="btn-row" style="margin-top:8px;">
          <button type="button" id="btn-welcome-test-voice" class="btn btn-soft" style="flex:1;">🔊 Test Selected Voice</button>
        </div>

        <div class="btn-row" style="margin-top:10px;">
          <button type="submit" class="btn btn-primary" style="width:100%;padding:12px;">Start with Jonathan →</button>
        </div>

        <button type="button" id="btn-welcome-skip" class="welcome-skip-btn">Skip for now (set later in More)</button>
      </form>
    `;

    welcomeEl.classList.add('open');
    document.body.style.overflow = 'hidden';

    const nameInput = welcomeEl.querySelector('#welcome-name-input');
    const greetInput = welcomeEl.querySelector('#welcome-greeting-input');
    const hintEl = welcomeEl.querySelector('#welcome-voice-hint');
    const personaWrap = welcomeEl.querySelector('#welcome-persona-wrap');

    function bindWelcomePersonaCards() {
      welcomeEl.querySelectorAll('[data-pick-voice-persona]').forEach((card) => {
        card.addEventListener('click', () => {
          chosenPersona = card.dataset.pickVoicePersona;
          welcomeEl.querySelectorAll('[data-pick-voice-persona]').forEach((c) => {
            c.classList.toggle('selected', c.dataset.pickVoicePersona === chosenPersona);
          });
          if (hintEl) {
            hintEl.dataset.personaId = chosenPersona;
            hintEl.dataset.contentLang = chosenContentLang;
            hintEl.textContent = describeMatchedVoice(chosenPersona, '', chosenContentLang);
          }
          const pDef = VOICE_PERSONAS[chosenPersona];
          speakWarm(formatMorningGreeting(nameInput.value, greetInput.value, chosenContentLang), {
            lang: chosenContentLang === 'te' ? 'te-IN' : 'en-IN',
            voicePersona: chosenPersona, voiceURI: '', rate: pDef.rate, pitch: pDef.pitch
          });
        });
      });
    }

    bindWelcomePersonaCards();

    welcomeEl.querySelectorAll('[data-welcome-clang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenContentLang = btn.dataset.welcomeClang;
        welcomeEl.querySelectorAll('[data-welcome-clang]').forEach((b) => {
          b.classList.toggle('selected', b.dataset.welcomeClang === chosenContentLang);
        });
        greetInput.value = chosenContentLang === 'te' ? profile.morningGreetingTe : profile.morningGreeting;
        if (personaWrap) {
          personaWrap.innerHTML = renderPersonaCardsHtml(chosenPersona, chosenContentLang);
          bindWelcomePersonaCards();
        }
        if (hintEl) {
          hintEl.dataset.contentLang = chosenContentLang;
          hintEl.textContent = describeMatchedVoice(chosenPersona, '', chosenContentLang);
        }
      });
    });

    welcomeEl.querySelectorAll('[data-welcome-uilang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenUiLang = btn.dataset.welcomeUilang;
        welcomeEl.querySelectorAll('[data-welcome-uilang]').forEach((b) => {
          b.classList.toggle('selected', b.dataset.welcomeUilang === chosenUiLang);
        });
      });
    });

    welcomeEl.querySelector('#btn-welcome-test-voice').addEventListener('click', () => {
      const pDef = VOICE_PERSONAS[chosenPersona] || VOICE_PERSONAS.manly_divine;
      speakWarm(formatMorningGreeting(nameInput.value, greetInput.value, chosenContentLang), {
        lang: chosenContentLang === 'te' ? 'te-IN' : 'en-IN',
        voicePersona: chosenPersona, voiceURI: '', rate: pDef.rate, pitch: pDef.pitch
      });
    });

    welcomeEl.querySelector('#btn-welcome-skip').addEventListener('click', () => {
      writeProfile({ onboarded: true });
      closeWelcomeOverlay();
      ctx.rerender();
    });

    welcomeEl.querySelector('#welcome-setup-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const enteredName = (nameInput.value || '').trim();
      if (!enteredName) {
        ctx.showToast('Please enter your name.');
        nameInput.focus();
        return;
      }
      if (window.JonathanLang?.setLanguages) {
        window.JonathanLang.setLanguages({ contentLang: chosenContentLang, uiLang: chosenUiLang });
      }
      const pDef = VOICE_PERSONAS[chosenPersona] || VOICE_PERSONAS.manly_divine;
      const nextProf = {
        name: enteredName,
        voicePersona: chosenPersona,
        voiceURI: '',
        recognitionLang: chosenContentLang === 'te' ? 'te-IN' : 'en-IN',
        rate: pDef.rate,
        pitch: pDef.pitch,
        onboarded: true
      };
      if (chosenContentLang === 'te') {
        nextProf.morningGreetingTe = (greetInput.value || '').trim() || DEFAULT_GREETING_TE;
      } else {
        nextProf.morningGreeting = (greetInput.value || '').trim() || DEFAULT_GREETING_EN;
      }
      writeProfile(nextProf);
      closeWelcomeOverlay();
      await ctx.refreshData();
      ctx.rerender();
      ctx.showToast(chosenContentLang === 'te' ? `స్వాగతం, ${enteredName}!` : `Welcome, ${enteredName}!`);
      speakWarm(
        chosenContentLang === 'te'
          ? `స్వాగతం ${enteredName}. నేను మీ రోజువారీ సహచరుడు జోనాథన్. ఎప్పుడైనా మైక్ బటన్ నొక్కి నాతో మాట్లాడండి.`
          : `Welcome ${enteredName}. I am Jonathan, your daily companion. Tap the microphone anytime to talk naturally with me.`,
        { lang: chosenContentLang === 'te' ? 'te-IN' : 'en-IN' }
      );
    });
  }

  /* ============================================================
     5. NATURAL-LANGUAGE TASK PARSERS (SLOTS, PRAYERS, DIARY, TIMERS)
     ============================================================ */
  const ALL_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const DAY_WORD_MAP = {
    sunday: 'Sun', sun: 'Sun', monday: 'Mon', mon: 'Mon',
    tuesday: 'Tue', tue: 'Tue', tues: 'Tue', wednesday: 'Wed', wed: 'Wed',
    thursday: 'Thu', thu: 'Thu', thur: 'Thu', thurs: 'Thu',
    friday: 'Fri', fri: 'Fri', saturday: 'Sat', sat: 'Sat'
  };

  function toLocalDateStr(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function pad2(n) { return String(Math.max(0, Math.floor(n))).padStart(2, '0'); }

  function formatTime12hSimple(time24) {
    if (!time24 || !time24.includes(':')) return '';
    const [hStr, mStr] = time24.split(':');
    let h = Number(hStr);
    const period = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${mStr} ${period}`;
  }

  function formatDurationWords(totalSeconds) {
    const sec = Math.max(1, Math.round(totalSeconds));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return m > 0 ? `${h} hour${h > 1 ? 's' : ''} and ${m} minute${m > 1 ? 's' : ''}` : `${h} hour${h > 1 ? 's' : ''}`;
    if (m > 0) return `${m} minute${m > 1 ? 's' : ''}`;
    return `${s} second${s > 1 ? 's' : ''}`;
  }

  function convertTo24h(hourNum, minNum, meridiem) {
    let h = Number(hourNum);
    const m = Math.min(59, Math.max(0, Number(minNum) || 0));
    const mer = (meridiem || '').toLowerCase().replace(/\./g, '');
    if (mer === 'pm') { if (h < 12) h += 12; }
    else if (mer === 'am') { if (h === 12) h = 0; }
    h = Math.min(23, Math.max(0, h));
    return `${pad2(h)}:${pad2(m)}`;
  }

  function addMinutesToTime24(time24, minsToAdd) {
    const [h, m] = time24.split(':').map(Number);
    const total = (h * 60 + m + minsToAdd) % (24 * 60);
    return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
  }

  function extractDurationMinutes(text) {
    const hm = text.match(/\b(?:for\s+)?(\d+)\s*(?:hours?|hrs?)\s*(?:and\s+)?(\d+)\s*(?:minutes?|mins?)\b/i);
    if (hm) return Number(hm[1]) * 60 + Number(hm[2]);
    const hOnly = text.match(/\b(?:for\s+)?(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|గంట|గంటలు)\b/i);
    if (hOnly) return Math.round(Number(hOnly[1]) * 60);
    const mOnly = text.match(/\b(?:for\s+)?(\d+)\s*(?:minutes?|mins?|min|నిమిషాలు|నిమిషాల)\b/i);
    if (mOnly) return Number(mOnly[1]);
    return 0;
  }

  function parseSlotCommand(rawText) {
    const working = String(rawText || '').trim();
    const lower = working.toLowerCase();

    const flags = {
      alarm: /\b(with\s+(an?\s+)?alarm|alarm\s+challenge|wake\s*up\s+alarm|set\s+(an?\s+)?alarm)\b|అలారం/i.test(lower),
      diary: /\b(with\s+(a\s+)?diary|prayer\s+diary|bible\s+diary|diary\s+form)\b|డైరీ/i.test(lower),
      timer: /\b(with\s+(a\s+)?timer|session\s+timer|study\s+timer|stopwatch)\b|టైమర్/i.test(lower)
    };

    const alarmConfig = { challenge: 'math', difficulty: 'medium' };
    if (/\bverse\s+challenge\b|\btype\s+(a\s+)?verse\b/i.test(lower)) alarmConfig.challenge = 'verse';
    else if (/\bshake\s+(phone|challenge)\b/i.test(lower)) alarmConfig.challenge = 'shake';
    if (/\beasy\b/i.test(lower)) alarmConfig.difficulty = 'easy';
    else if (/\bhard\b/i.test(lower)) alarmConfig.difficulty = 'hard';

    let repeatDays = [...ALL_WEEKDAYS];
    if (/\bweekdays?\b/i.test(lower)) repeatDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    else if (/\bweekends?\b/i.test(lower)) repeatDays = ['Sat', 'Sun'];
    else if (/\b(every\s*day|daily|all\s+days)\b|రోజూ/i.test(lower)) repeatDays = [...ALL_WEEKDAYS];
    else if (/\btoday\s+only\b|\bfor\s+today\b/i.test(lower)) repeatDays = [ALL_WEEKDAYS[new Date().getDay()]];
    else {
      const foundDays = new Set();
      const dayRx = /\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)\b/gi;
      let dm;
      while ((dm = dayRx.exec(lower)) !== null) {
        const mapped = DAY_WORD_MAP[dm[1].toLowerCase()];
        if (mapped) foundDays.add(mapped);
      }
      if (foundDays.size > 0) repeatDays = ALL_WEEKDAYS.filter((d) => foundDays.has(d));
    }

    let startTime = '';
    let endTime = '';
    let matchedTimeSpan = '';

    const rangeRx = /\b(?:from|at)?\s*(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?\s*(?:to|until|till|-|–)\s*(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?\b/i;
    const rangeMatch = working.match(rangeRx);

    if (rangeMatch && (rangeMatch[3] || rangeMatch[6] || rangeMatch[2] || rangeMatch[5] || /\b(from|at)\b/i.test(rangeMatch[0]))) {
      let m1 = rangeMatch[3] || '';
      let m2 = rangeMatch[6] || '';
      if (!m1 && m2) {
        const h1 = Number(rangeMatch[1]);
        const h2 = Number(rangeMatch[4]);
        m1 = h1 <= h2 || h1 === 12 ? m2 : (m2.toLowerCase().startsWith('p') ? 'am' : 'pm');
      } else if (m1 && !m2) m2 = m1;
      startTime = convertTo24h(rangeMatch[1], rangeMatch[2], m1);
      endTime = convertTo24h(rangeMatch[4], rangeMatch[5], m2);
      matchedTimeSpan = rangeMatch[0];
    } else {
      const singleRx = /\b(?:at|from)?\s*(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)\b|\b(?:at|from)\s*(\d{1,2}):(\d{2})\b|(\d{1,2})(?::(\d{2}))?\s*గంటల/i;
      const singleMatch = working.match(singleRx);
      if (singleMatch) {
        if (singleMatch[1]) startTime = convertTo24h(singleMatch[1], singleMatch[2], singleMatch[3]);
        else if (singleMatch[4]) startTime = convertTo24h(singleMatch[4], singleMatch[5], '');
        else if (singleMatch[6]) {
          const mer = /సాయంత్రం|రాత్రి|pm/i.test(working) ? 'pm' : 'am';
          startTime = convertTo24h(singleMatch[6], singleMatch[7], mer);
        }
        matchedTimeSpan = singleMatch[0];
      }
    }

    const durMins = extractDurationMinutes(working);
    if (startTime && !endTime && durMins > 0 && durMins <= 600) {
      endTime = addMinutesToTime24(startTime, durMins);
    }

    if (!startTime) {
      const now = new Date();
      startTime = `${pad2((now.getHours() + 1) % 24)}:00`;
    }

    let nameStr = working;
    if (matchedTimeSpan) nameStr = nameStr.replace(matchedTimeSpan, ' ');
    nameStr = nameStr
      .replace(/^(?:please\s+)?(?:can\s+you\s+)?(?:remind\s+me\s+to|keep|create|add|make|schedule|set|put|new)\s+(?:a\s+|an\s+|me\s+a\s+|new\s+)?(?:new\s+)?(?:daily\s+)?(?:slot|task|routine|reminder|alarm|session)?\s*(?:called|named|for|of|titled|to)?\s*/i, '')
      .replace(/(?:కొత్త\s*)?(?:స్లాట్|అలారం|రిమైండర్)\s*(?:పెట్టు|చేర్చు|సెట్\s*చేయి)?/g, ' ')
      .replace(/(?:ఉదయం|సాయంత్రం|రాత్రి|గంటలకు|గంటల|రోజూ)/g, ' ')
      .replace(/\b(?:for\s+)?\d+(?:\.\d+)?\s*(?:hours?|hrs?)(?:\s*(?:and\s+)?\d+\s*(?:minutes?|mins?))?\b/gi, ' ')
      .replace(/\b(?:for\s+)?\d+\s*(?:minutes?|mins?|min)\b/gi, ' ')
      .replace(/\bwith\s+(?:an?\s+)?(?:alarm|timer|diary|stopwatch|math|verse|shake|easy|medium|hard)(?:\s+(?:challenge|form|and\s+(?:alarm|timer|diary)))*\b/gi, ' ')
      .replace(/\b(?:and\s+)?(?:alarm|timer|diary)\b\s*$/gi, ' ')
      .replace(/\bon\s+(?:weekdays?|weekends?|every\s*day|daily|all\s+days|today|sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)(?:[\s,]+(?:and\s+)?(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat))*\b/gi, ' ')
      .replace(/\b(?:every\s*day|daily|weekdays?|weekends?|today\s+only|for\s+today)\b/gi, ' ')
      .replace(/\b(?:at|from|to|with|for|on)\s*$/gi, ' ')
      .replace(/^[\s,.:-]+|[\s,.:-]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!nameStr || nameStr.length < 2) {
      nameStr = flags.alarm ? 'Wake Up' : flags.diary ? 'Pray & Bible' : flags.timer ? 'Study Session' : 'Daily Activity';
    } else {
      nameStr = nameStr.charAt(0).toUpperCase() + nameStr.slice(1);
    }

    if (/^wake\s*up\b/i.test(nameStr)) flags.alarm = true;
    return { name: nameStr, startTime, endTime, repeatDays, flags, alarmConfig };
  }

  function findBestMatchingSlot(queryText, slots) {
    if (!Array.isArray(slots) || !slots.length) return null;
    const q = String(queryText || '').toLowerCase().trim();
    if (!q) return null;

    const sortedByNameLen = [...slots].sort((a, b) => (b.name || '').length - (a.name || '').length);
    for (const s of sortedByNameLen) {
      const sName = (s.name || '').toLowerCase().trim();
      if (sName && (q.includes(sName) || sName.includes(q))) return s;
    }

    const stopWords = new Set(['the', 'my', 'slot', 'task', 'routine', 'mark', 'check', 'off', 'done', 'finished', 'completed', 'complete', 'delete', 'remove', 'start', 'timer', 'countdown', 'pomodoro', 'focus', 'mode', 'for', 'a', 'an', 'i', 'did', 'uncheck', 'undo', 'minutes', 'minute', 'min', 'mins', 'hour', 'hours']);
    const qWords = q.replace(/[^a-z0-9\u0C00-\u0C7F\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 2 && !stopWords.has(w));
    if (!qWords.length) return null;

    let best = null;
    let bestScore = 0;
    for (const s of slots) {
      const sName = (s.name || '').toLowerCase();
      let score = 0;
      for (const w of qWords) {
        if (sName.includes(w)) score += 1;
      }
      if (score > bestScore) { bestScore = score; best = s; }
    }
    return bestScore > 0 ? best : null;
  }

  function inferPrayerCategory(text) {
    const s = String(text || '').toLowerCase();
    if (/\b(mom|dad|mother|father|parents|brother|sister|family|home|cousin|grandma|grandpa)\b|కుటుంబం|అమ్మ|నాన్న/.test(s)) return 'Family';
    if (/\b(exam|gate|ese|ies|tspsc|study|studies|college|job|interview|result|rank|career|test)\b|పరీక్ష|చదువు|ఉద్యోగం/.test(s)) return 'Study / Exam';
    if (/\b(health|heal|healing|sick|fever|hospital|recovery|pain|strength|body)\b|ఆరోగ్యం|స్వస్థత/.test(s)) return 'Health';
    if (/\b(thank|grateful|gratitude|praise|blessing|blessed)\b|కృతజ్ఞత|వందనాలు/.test(s)) return 'Gratitude';
    return 'Personal';
  }

  function readChecksMap() {
    try {
      const raw = localStorage.getItem(CHECKS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) { return {}; }
  }

  function readPrayersList() {
    try {
      const raw = localStorage.getItem(PRAYERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) { return []; }
  }

  /* ============================================================
     6. FLOATING MIC BUTTON & BILINGUAL VOICE COMPANION SHEET
     ============================================================ */
  const talkState = {
    isOpen: false,
    isListening: false,
    isThinking: false,
    interimText: '',
    pendingAction: null,
    pendingPayload: null,
    messages: [],
    fabEl: null,
    overlayEl: null,
    recognition: null,
    pushedHistory: false
  };

  function getSpeechRecognitionCtor() {
    if (typeof window === 'undefined') return null;
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function ensureMicFab() {
    injectStyles();
    if (talkState.fabEl && document.body.contains(talkState.fabEl)) return talkState.fabEl;
    const fab = document.createElement('button');
    fab.id = 'jonathan-mic-fab';
    fab.type = 'button';
    fab.className = 'mic-fab';
    fab.title = 'Talk to Jonathan';
    fab.setAttribute('aria-label', 'Talk to Jonathan');
    fab.textContent = '🎙️';
    fab.addEventListener('click', () => {
      if (latestCtx) openTalkSheet(latestCtx, true);
    });
    document.body.appendChild(fab);
    talkState.fabEl = fab;
    return fab;
  }

  function ensureTalkOverlay() {
    injectStyles();
    if (talkState.overlayEl && document.body.contains(talkState.overlayEl)) return talkState.overlayEl;
    const el = document.createElement('div');
    el.id = 'jonathan-talk-overlay';
    el.className = 'talk-overlay';
    el.addEventListener('click', (e) => {
      if (e.target === el) closeTalkSheet(false);
    });
    document.body.appendChild(el);
    talkState.overlayEl = el;
    return el;
  }

  window.addEventListener('popstate', () => {
    if (talkState.isOpen) {
      talkState.pushedHistory = false;
      closeTalkSheet(true);
    }
  });

  function stopListening() {
    talkState.isListening = false;
    talkState.interimText = '';
    if (talkState.recognition) {
      try { talkState.recognition.onresult = null; } catch (_) {}
      try { talkState.recognition.onend = null; } catch (_) {}
      try { talkState.recognition.onerror = null; } catch (_) {}
      try { talkState.recognition.abort(); } catch (_) {}
      talkState.recognition = null;
    }
    syncTalkControlsUI();
  }

  function syncTalkControlsUI() {
    if (!talkState.isOpen || !talkState.overlayEl) return;
    const statusEl = talkState.overlayEl.querySelector('#talk-status-label');
    const micBtn = talkState.overlayEl.querySelector('#talk-mic-btn');
    const stopSpeakBtn = talkState.overlayEl.querySelector('#talk-stop-voice-btn');
    const interimEl = talkState.overlayEl.querySelector('#talk-interim-bubble');
    const langToggle = talkState.overlayEl.querySelector('#talk-lang-toggle');
    const te = isTeluguContent();
    const recLang = profile.recognitionLang || (te ? 'te-IN' : 'en-IN');

    if (langToggle) {
      langToggle.textContent = te ? 'తెలుగు ⇄ EN' : 'EN ⇄ తెలుగు';
    }
    if (statusEl) {
      if (talkState.isListening) statusEl.textContent = te ? `వింటున్నాను (${recLang})... మాట్లాడండి` : `Listening (${recLang})... speak naturally`;
      else if (talkState.isThinking) statusEl.textContent = te ? '🧠 ఆలోచిస్తున్నాను...' : '🧠 Thinking...';
      else if (isCurrentlySpeaking) statusEl.textContent = te ? 'మాట్లాడుతున్నాను...' : 'Speaking...';
      else statusEl.textContent = te ? '✨ మైక్ నొక్కండి లేదా టైప్ చేయండి' : (neuralState.status === 'ready' ? '🧠 Smart AI Active • Speak or type' : '✨ Mini-AI Active • Speak or type');
    }
    if (micBtn) {
      micBtn.classList.toggle('listening', talkState.isListening);
      micBtn.classList.toggle('speaking', !talkState.isListening && isCurrentlySpeaking);
      micBtn.textContent = talkState.isListening ? '⏹' : '🎙️';
    }
    if (stopSpeakBtn) stopSpeakBtn.style.display = isCurrentlySpeaking ? 'inline-flex' : 'none';
    if (interimEl) {
      if (talkState.interimText) {
        interimEl.style.display = 'block';
        interimEl.textContent = `“${talkState.interimText}…”`;
      } else {
        interimEl.style.display = 'none';
        interimEl.textContent = '';
      }
    }
  }

  function appendTalkMessage(sender, text, extra = {}) {
    talkState.messages.push({
      sender, text,
      title: extra.title || '',
      reference: extra.reference || '',
      badge: extra.badge || ''
    });
    if (talkState.messages.length > 26) talkState.messages = talkState.messages.slice(-26);
    renderTalkFeedAndChips();
  }

  function renderTalkFeedAndChips() {
    if (!talkState.isOpen || !talkState.overlayEl || !latestCtx) return;
    const esc = latestCtx.escapeHtml;
    const te = isTeluguContent();
    const feed = talkState.overlayEl.querySelector('#talk-feed');
    if (feed) {
      feed.innerHTML =
        talkState.messages
          .map(
            (m) => `
            <div class="talk-bubble ${m.sender}">
              ${m.badge ? `<div class="talk-bubble-badge">${esc(m.badge)}</div>` : ''}
              ${m.title ? `<div class="talk-bubble-title">${esc(m.title)}</div>` : ''}
              <div>${esc(m.text)}</div>
              ${m.reference ? `<div class="talk-bubble-ref">— ${esc(m.reference)}</div>` : ''}
            </div>
          `
          )
          .join('') +
        '<div id="talk-interim-bubble" class="talk-interim" style="display:none;"></div>';
      feed.scrollTop = feed.scrollHeight;
    }

    const chipsRow = talkState.overlayEl.querySelector('#talk-chips-row');
    if (chipsRow) {
      let chips;
      if (talkState.pendingAction === 'confirm_delete_slot') {
        chips = te
          ? [{ label: '🗑️ అవును, తొలగించు', text: 'అవును', cls: 'danger' }, { label: 'వద్దు', text: 'వద్దు', cls: '' }]
          : [{ label: '🗑️ Yes, delete it', text: 'Yes, delete it', cls: 'danger' }, { label: 'Cancel', text: 'No, cancel', cls: '' }];
      } else if (talkState.pendingAction === 'offer_lazy_boost') {
        chips = te
          ? [{ label: '⏳ 10 ని. ఫోకస్ మొదలుపెట్టు', text: 'Start a 10 minute countdown', cls: 'highlight' }, { label: '📖 కథ చెప్పు', text: 'కథ చెప్పు', cls: '' }, { label: 'వద్దు', text: 'వద్దు', cls: '' }]
          : [{ label: '⏳ Start 10m Focus', text: 'Start a 10 minute countdown', cls: 'highlight' }, { label: '📖 Tell me a story', text: 'Tell me a Bible story', cls: '' }, { label: 'No, I am okay', text: 'No thanks', cls: '' }];
      } else if (talkState.pendingAction === 'offer_story') {
        chips = te
          ? [{ label: '✅ అవును, కథ చెప్పు', text: 'అవును', cls: 'highlight' }, { label: '✨ వాక్యం చెప్పు', text: 'వాక్యం చెప్పు', cls: '' }, { label: 'వద్దు', text: 'వద్దు', cls: '' }]
          : [{ label: '✅ Yes, tell me a story', text: 'Yes', cls: 'highlight' }, { label: '✨ Give me a verse instead', text: 'Give me a verse instead', cls: '' }, { label: 'No thanks', text: 'No thanks', cls: '' }];
      } else if (talkState.pendingAction === 'after_story') {
        chips = te
          ? [{ label: '🎲 మరో కథ చెప్పు', text: 'మరో కథ చెప్పు', cls: 'highlight' }, { label: '✨ వాక్యం చెప్పు', text: 'వాక్యం చెప్పు', cls: '' }, { label: '📅 తర్వాత ఏముంది?', text: 'తర్వాత ఏముంది', cls: '' }]
          : [{ label: '🎲 Another story', text: 'Tell me another story', cls: 'highlight' }, { label: '✨ Give me a verse', text: 'Give me a Bible verse', cls: '' }, { label: '📅 What is next?', text: 'What is next on my schedule?', cls: '' }];
      } else {
        chips = te
          ? [
              { label: '💬 ఎలా ఉన్నావ్?', text: 'ఎలా ఉన్నావ్?', cls: 'highlight' },
              { label: '⚡ బోర్ కొడుతోంది', text: 'బోర్ కొడుతోంది', cls: '' },
              { label: '🙏 చిన్న ప్రార్థన', text: 'చిన్న ప్రార్థన చెప్పు', cls: '' },
              { label: '😄 జోక్ చెప్పు', text: 'జోక్ చెప్పు', cls: '' },
              { label: '😴 బద్ధకంగా ఉంది', text: 'బద్ధకంగా ఉంది', cls: '' },
              { label: '📅 తర్వాత ఏముంది?', text: 'తర్వాత ఏముంది', cls: '' }
            ]
          : [
              { label: '💬 How are you?', text: 'How are you?', cls: 'highlight' },
              { label: '🙏 Short prayer', text: 'Pray for me', cls: '' },
              { label: '😄 Tell a joke', text: 'Tell me a joke', cls: '' },
              { label: '😴 Feeling lazy', text: 'I am feeling lazy today', cls: '' },
              { label: "⚡ I'm bored", text: "I'm bored", cls: '' },
              { label: '📊 My progress', text: 'How am I doing today?', cls: '' }
            ];
      }

      chipsRow.innerHTML = chips
        .map((c) => `<button type="button" class="talk-chip ${c.cls}" data-talk-chip="${esc(c.text)}">${c.label}</button>`)
        .join('');

      chipsRow.querySelectorAll('[data-talk-chip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          handleUserUtterance(btn.dataset.talkChip, latestCtx, [btn.dataset.talkChip]);
        });
      });
    }
    syncTalkControlsUI();
  }

  function startListening() {
    if (!talkState.isOpen) return;
    const SpeechRec = getSpeechRecognitionCtor();
    if (!SpeechRec) {
      if (latestCtx) latestCtx.showToast('Voice input is not supported in this browser — type below instead.');
      return;
    }

    stopSpeaking();
    stopListening();

    try {
      const rec = new SpeechRec();
      rec.lang = profile.recognitionLang || (isTeluguContent() ? 'te-IN' : 'en-IN');
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 5;
      talkState.recognition = rec;

      let finalAlternatives = [];
      let bestFinalText = '';

      rec.onstart = () => {
        talkState.isListening = true;
        talkState.interimText = '';
        syncTalkControlsUI();
      };

      rec.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          if (res.isFinal) {
            const top = (res[0]?.transcript || '').trim();
            bestFinalText = (bestFinalText + ' ' + top).trim();
            for (let a = 0; a < res.length; a++) {
              const alt = (res[a]?.transcript || '').trim();
              if (alt && !finalAlternatives.includes(alt)) finalAlternatives.push(alt);
            }
          } else {
            interim += res[0]?.transcript || '';
          }
        }
        talkState.interimText = (bestFinalText + ' ' + interim).trim();
        syncTalkControlsUI();
      };

      rec.onerror = (event) => {
        const err = event?.error || '';
        talkState.isListening = false;
        talkState.interimText = '';
        talkState.recognition = null;
        syncTalkControlsUI();

        if (err === 'not-allowed' || err === 'service-not-allowed') {
          if (latestCtx) latestCtx.showToast('Microphone permission denied — allow mic in browser settings or type below.');
        } else if (err === 'network') {
          if (latestCtx) latestCtx.showToast('Speech recognition needs internet in Chrome — type below offline.');
        }
      };

      rec.onend = () => {
        const spoken = (bestFinalText || talkState.interimText || '').trim();
        const alts = finalAlternatives.length ? finalAlternatives : (spoken ? [spoken] : []);
        talkState.isListening = false;
        talkState.interimText = '';
        talkState.recognition = null;
        syncTalkControlsUI();

        if (spoken && talkState.isOpen) {
          handleUserUtterance(spoken, latestCtx, alts);
        }
      };

      rec.start();
    } catch (_) {
      talkState.isListening = false;
      syncTalkControlsUI();
    }
  }

  /* ---------- Language-Filtered Pickers & Schedule Helpers ---------- */
  async function pickNonRepeatingRecord(storeName, moodFilter, ctx, langOverride) {
    const all = await ctx.db.getAll(storeName);
    if (!all || !all.length) return null;

    const targetLang = langOverride || getContentLang();
    const langFiltered = all.filter((item) => (item.lang === 'te' ? 'te' : 'en') === targetLang);
    const base = langFiltered.length ? langFiltered : all;

    let pool =
      moodFilter && moodFilter !== 'all'
        ? base.filter((item) => Array.isArray(item.moodTags) && item.moodTags.includes(moodFilter))
        : base;
    if (!pool.length) pool = base;

    const sorted = [...pool].sort((a, b) => {
      const aTime = a.lastShown ? new Date(a.lastShown).getTime() : 0;
      const bTime = b.lastShown ? new Date(b.lastShown).getTime() : 0;
      return aTime - bTime;
    });

    const topSlice = sorted.slice(0, Math.min(3, sorted.length));
    const chosen = topSlice[Math.floor(Math.random() * topSlice.length)];
    chosen.lastShown = new Date().toISOString();
    await ctx.db.put(storeName, chosen);
    return chosen;
  }

  function getTodayScheduleSummary(ctx, useTe = isTeluguContent()) {
    const todayKey = ALL_WEEKDAYS[new Date().getDay()];
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();

    const todays = (ctx.slots || []).filter(
      (s) => Array.isArray(s.repeatDays) && s.repeatDays.includes(todayKey)
    );
    if (!todays.length) {
      return useTe
        ? 'ఈరోజుకు ఇంకా ఏ స్లాట్లూ లేవు. కావాలంటే "Create a slot for Study at 7 AM" అని చెప్పండి.'
        : 'You have no slots scheduled for today yet. Try saying "Create a slot for Study at 7 AM to 9 AM with timer".';
    }

    const toMins = (t) => {
      const [h, m] = (t || '00:00').split(':').map(Number);
      return h * 60 + m;
    };

    const current = todays.find((s) => {
      const st = toMins(s.startTime);
      const en = s.endTime ? toMins(s.endTime) : st + 30;
      return nowMins >= st && nowMins < en;
    });
    const upcoming = todays.filter((s) => toMins(s.startTime) > nowMins);

    const parts = [];
    if (useTe) {
      if (current) parts.push(`ఇప్పుడు మీ స్లాట్: ${current.name} (${formatTime12hSimple(current.startTime)}).`);
      if (upcoming.length > 0) {
        const nextTwo = upcoming.slice(0, 2).map((s) => `${s.name} (${formatTime12hSimple(s.startTime)})`).join(', తర్వాత ');
        parts.push(`తర్వాత ఉన్నవి: ${nextTwo}.`);
      } else if (!current) {
        parts.push('ఈరోజు మీ స్లాట్లన్నీ పూర్తయ్యాయి. చాలా బాగా చేశారు!');
      }
      return parts.join(' ');
    }

    if (current) parts.push(`Right now is ${current.name} (started at ${formatTime12hSimple(current.startTime)}).`);
    if (upcoming.length > 0) {
      const nextTwo = upcoming.slice(0, 2).map((s) => `${s.name} at ${formatTime12hSimple(s.startTime)}`).join(', and then ');
      parts.push(`Coming up next: ${nextTwo}.`);
    } else if (!current) {
      parts.push('All of your scheduled slots for today are done. Great job!');
    }
    return parts.join(' ');
  }

  function formatDaysLabel(days) {
    if (!days || days.length === 7) return 'every day';
    const wd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const we = ['Sat', 'Sun'];
    if (days.length === 5 && wd.every((d) => days.includes(d))) return 'on weekdays';
    if (days.length === 2 && we.every((d) => days.includes(d))) return 'on weekends';
    return `on ${days.join(', ')}`;
  }

  function jonathanReply(displayText, spokenText, opts = {}) {
    appendTalkMessage('jonathan', displayText, opts.card || {});
    speakWarm(spokenText || displayText, {
      lang: opts.lang,
      phoneticTe: opts.phoneticTe,
      onEnd: () => {
        if (opts.autoListenAfter && talkState.isOpen && getSpeechRecognitionCtor()) {
          setTimeout(() => {
            if (talkState.isOpen && !isCurrentlySpeaking && !talkState.isListening) {
              startListening();
            }
          }, 360);
        }
      }
    });
  }

  /* ============================================================
     7. BILINGUAL SEMANTIC INTENT EXECUTOR
     ============================================================ */
  async function executeSemanticIntent(intent, ctx, viaNeural = false, replyInTe = isTeluguContent()) {
    const name = getDisplayName();
    const langCode = replyInTe ? 'te' : 'en';
    const bcp = replyInTe ? 'te-IN' : 'en-IN';
    const aiTag = viaNeural ? '🧠 Smart AI' : '';

    if (intent === 'mood_lazy') {
      talkState.pendingAction = 'offer_lazy_boost';
      const verse = await pickNonRepeatingRecord(ctx.STORES.VERSES, 'strength', ctx, langCode);
      const cleanRef = verse ? (verse.reference || '').replace(/\s*\(KJV\)/i, '') : '';

      if (replyInTe) {
        const display = verse
          ? `పర్వాలేదు ${name}, ఒక్క చిన్న 10 నిమిషాల అడుగు వేస్తే బద్ధకం వెంటనే పోతుంది!\n\n“${verse.text}”\n\nఇప్పుడే 10 నిమిషాల ఫోకస్ కౌంట్‌డౌన్ మొదలుపెట్టనా, లేక ఒక ఉత్సాహభరితమైన బైబిల్ కథ చెప్పనా?`
          : `పర్వాలేదు ${name}! ఇప్పుడే 10 నిమిషాల ఫోకస్ కౌంట్‌డౌన్ మొదలుపెట్టనా, లేక ఒక బైబిల్ కథ చెప్పనా?`;
        const spoken = verse
          ? `పర్వాలేదు ${name}, ఒక్క చిన్న అడుగు వేస్తే బద్ధకం పోతుంది. ${cleanRef}. ${verse.text} పది నిమిషాల ఫోకస్ మొదలుపెట్టనా, లేక ఒక కథ చెప్పనా?`
          : `పర్వాలేదు ${name}. పది నిమిషాల ఫోకస్ మొదలుపెట్టనా, లేక ఒక కథ చెప్పనా?`;
        jonathanReply(display, spoken, {
          lang: bcp,
          autoListenAfter: true,
          card: { badge: '🔥 చిన్న ప్రోత్సాహం', reference: verse?.reference || '' }
        });
        return true;
      }

      const display = verse
        ? `It happens to all of us, ${name}—even a tiny 10-minute start breaks laziness!\n\n“${verse.text}”\n\nWant me to start a quick 10-minute focus countdown or tell you an energizing story?`
        : `It happens to all of us, ${name}! Want me to start a quick 10-minute focus countdown or tell you an energizing Bible story?`;
      const spoken = verse
        ? `It is okay ${name}, laziness breaks the moment you take one small step. Listen to ${cleanRef}. ${verse.text} Want me to start a quick 10 minute focus countdown, or tell you a story?`
        : `It is okay ${name}. Want me to start a quick 10 minute focus countdown or tell you a story?`;
      jonathanReply(display, spoken, {
        lang: bcp,
        autoListenAfter: true,
        card: { badge: aiTag || '🔥 Gentle Push', reference: verse?.reference || '' }
      });
      return true;
    }

    if (intent === 'bored_story') {
      talkState.pendingAction = 'offer_story';
      const msg = replyInTe
        ? `హే ${name}, నీకు ఒక మంచి బైబిల్ కథ చెప్పనా?`
        : `Hey ${name}, shall I tell you a Bible story?`;
      jonathanReply(msg, msg, { lang: bcp, autoListenAfter: true, card: aiTag ? { badge: aiTag } : {} });
      return true;
    }

    if (intent === 'tell_story') {
      talkState.pendingAction = 'after_story';
      const story = await pickNonRepeatingRecord(ctx.STORES.STORIES, 'all', ctx, langCode);
      if (!story) {
        jonathanReply(replyInTe ? `ఇంకా కథలు లేవు ${name}.` : `Your story library is empty right now, ${name}.`, null, { lang: bcp });
        return true;
      }
      const spoken = `${story.title}. ${story.reference}. ${story.text} ${story.takeaway || ''}`;
      const display = `${story.text}${story.takeaway ? `\n\n${replyInTe ? 'సందేశం:' : 'Takeaway:'} ${story.takeaway}` : ''}`;
      jonathanReply(display, spoken, {
        lang: bcp,
        card: { badge: aiTag, title: story.title, reference: story.reference }
      });
      return true;
    }

    if (intent === 'morning_greeting') {
      talkState.pendingAction = null;
      const greeting = formatMorningGreeting(undefined, undefined, langCode);
      const verse = await pickNonRepeatingRecord(ctx.STORES.VERSES, 'morning', ctx, langCode);
      const sched = getTodayScheduleSummary(ctx, replyInTe);
      const verseLine = verse ? `\n\n“${verse.text}” — ${verse.reference}` : '';
      const cleanRef = verse ? (verse.reference || '').replace(/\s*\(KJV\)/i, '') : '';
      const spokenVerse = verse
        ? (replyInTe ? ` ఈరోజు ఉదయపు వాక్యం, ${cleanRef}. ${verse.text}` : ` Here is a verse for your morning from ${cleanRef}. ${verse.text}`)
        : '';
      jonathanReply(`${greeting}${verseLine}\n\n${sched}`, `${greeting}${spokenVerse} ${sched}`, {
        lang: bcp, card: aiTag ? { badge: aiTag } : {}
      });
      return true;
    }

    if (intent === 'check_schedule') {
      talkState.pendingAction = null;
      const summary = getTodayScheduleSummary(ctx, replyInTe);
      jonathanReply(summary, summary, { lang: bcp, card: aiTag ? { badge: aiTag } : {} });
      return true;
    }

    if (intent === 'music_stop') {
      talkState.pendingAction = null;
      if (window.JonathanAudio?.getCurrentItem()) {
        window.JonathanAudio.stopAndHide();
        jonathanReply(replyInTe ? `పాట ఆపేశాను ${name}.` : `Music stopped, ${name}.`, null, { lang: bcp });
      } else {
        jonathanReply(replyInTe ? `ఇప్పుడు ఏ పాటా ప్లే కావడం లేదు ${name}.` : `No music is playing right now, ${name}.`, null, { lang: bcp });
      }
      return true;
    }

    if (intent === 'music_next') {
      talkState.pendingAction = null;
      if (window.JonathanAudio?.getCurrentItem()) {
        window.JonathanAudio.next();
        const cur = window.JonathanAudio.getCurrentItem();
        jonathanReply(replyInTe ? `తర్వాతి పాట: ${cur?.title || ''}` : `Playing next song: ${cur?.title || 'track'}.`, null, { lang: bcp });
      } else {
        jonathanReply(replyInTe ? `ముందుగా "పాట పెట్టు" అని చెప్పండి.` : `No song is queued yet. Say "Play music" to start your library.`, null, { lang: bcp });
      }
      return true;
    }

    if (intent === 'music_play') {
      talkState.pendingAction = null;
      const allMedia = await ctx.db.getAll(ctx.STORES.MEDIA_LIBRARY);
      const songs = allMedia.filter((m) => m.type === 'song');
      if (!songs.length) {
        jonathanReply(replyInTe ? `మీడియాలో ఇంకా పాటలు చేర్చలేదు ${name}.` : `You haven't added any songs to your Media library yet, ${name}.`, null, { lang: bcp });
        return true;
      }
      if (window.JonathanAudio) {
        const cur = window.JonathanAudio.getCurrentItem();
        if (cur) {
          if (!window.JonathanAudio.isPlayingId(cur.id)) window.JonathanAudio.togglePlay();
          appendTalkMessage('jonathan', replyInTe ? `మళ్ళీ ప్లే చేస్తున్నాను: “${cur.title}”.` : `Resuming “${cur.title}”.`);
        } else {
          window.JonathanAudio.playSong(songs[0], songs);
          appendTalkMessage('jonathan', replyInTe ? `ప్లే చేస్తున్నాను: “${songs[0].title}”.` : `Playing “${songs[0].title}” in the background.`);
        }
      }
      return true;
    }

    const moodIntentMap = {
      mood_anxious: {
        mood: 'anxious',
        badgeEn: '🌊 Peace', badgeTe: '🌊 సమాధానం',
        leadEn: `Take a slow breath, ${name}. Remember God's promise`,
        leadTe: `కంగారు పడకు ${name}, నెమ్మదిగా ఊపిరి పీల్చుకో. దేవుని వాగ్దానం విను`
      },
      mood_lonely: {
        mood: 'lonely',
        badgeEn: '🤝 You Are Not Alone', badgeTe: '🤝 నీవు ఒంటరివి కావు',
        leadEn: `You are never truly alone, ${name}. Listen to this`,
        leadTe: `నీవు ఎన్నడూ ఒంటరివి కావు ${name}. దేవుడు నీతోనే ఉన్నాడు`
      },
      mood_tired: {
        mood: 'tired',
        badgeEn: '🌿 Rest & Renewal', badgeTe: '🌿 విశ్రాంతి & నూతన బలం',
        leadEn: `I hear you, ${name}. When you feel drained, rest in this promise`,
        leadTe: `అలసిపోయావా ${name}? కాసేపు విశ్రాంతి తీసుకో. ఈ వాక్యం నీకు బలాన్నిస్తుంది`
      },
      mood_discouraged: {
        mood: 'discouraged',
        badgeEn: '🌱 Courage', badgeTe: '🌱 ధైర్యం',
        leadEn: `Don't lose heart, ${name}. Hold on to this word`,
        leadTe: `ధైర్యం కోల్పోకు ${name}. దేవుడు నీ పక్షాన ఉన్నాడు`
      },
      mood_grateful: {
        mood: 'grateful',
        badgeEn: '🙌 Gratitude', badgeTe: '🙌 కృతజ్ఞత',
        leadEn: `That is wonderful, ${name}! Let's give thanks with this verse`,
        leadTe: `చాలా సంతోషం ${name}! ఈ వాక్యంతో దేవునికి కృతజ్ఞతలు చెల్లిద్దాం`
      },
      mood_strength: {
        mood: 'strength',
        badgeEn: '🛡️ Strength', badgeTe: '🛡️ బలం',
        leadEn: `Stay strong, ${name}. Here is strength for your day`,
        leadTe: `ధైర్యంగా ఉండు ${name}. ఈరోజు నీ కోసం బలాన్నిచ్చే వాక్యం`
      },
      mood_guidance: {
        mood: 'guidance',
        badgeEn: '🧭 Wisdom', badgeTe: '🧭 జ్ఞానం & నడిపింపు',
        leadEn: `Ask God for wisdom, ${name}. Here is His Word`,
        leadTe: `దేవుని జ్ఞానం అడుగు ${name}. ఆయన నిన్ను సరియైన మార్గంలో నడిపిస్తాడు`
      },
      give_verse: {
        mood: 'all',
        badgeEn: '✨ Daily Word', badgeTe: '✨ నేటి వాక్యం',
        leadEn: `Here is a verse for you, ${name}`,
        leadTe: `నీ కోసం ఒక మంచి బైబిల్ వాక్యం ${name}`
      }
    };

    const mInfo = moodIntentMap[intent];
    if (mInfo) {
      talkState.pendingAction = null;
      const verse = await pickNonRepeatingRecord(ctx.STORES.VERSES, mInfo.mood, ctx, langCode);
      if (verse) {
        const cleanRef = (verse.reference || '').replace(/\s*\(KJV\)/i, '');
        const badge = replyInTe ? mInfo.badgeTe : (aiTag ? `${aiTag} • ${mInfo.badgeEn}` : mInfo.badgeEn);
        const lead = replyInTe ? mInfo.leadTe : mInfo.leadEn;
        jonathanReply(
          `“${verse.text}”`,
          `${lead}. ${cleanRef}. ${verse.text}`,
          { lang: bcp, card: { badge, reference: verse.reference } }
        );
        return true;
      }
    }

    return false;
  }

  /* ============================================================
     8. MAIN BILINGUAL BRAIN & AUTOMATIC TASK EXECUTOR
     ============================================================ */
  async function handleUserUtterance(rawText, ctx, rawAlternatives) {
    const cleanRaw = String(rawText || '').trim();
    if (!cleanRaw || !ctx) return;

    stopListening();
    stopSpeaking();
    appendTalkMessage('user', cleanRaw);

    const name = getDisplayName();
    const replyInTe = hasTeluguScript(cleanRaw) || isTeluguContent();
    const bcp = replyInTe ? 'te-IN' : 'en-IN';

    const stripWake = (s) =>
      String(s || '')
        .replace(/^(hey|hi|hello|ok|okay|హే|హాయ్|హలో)\s+(jonathan|జోనాథన్)[,!.\s]*/i, '')
        .replace(/^(jonathan|జోనాథన్)[,!.\s]*/i, '')
        .trim();

    const cleanBody = stripWake(cleanRaw);
    const stripped = cleanBody.toLowerCase();

    const candidateSet = new Set();
    const rawList = Array.isArray(rawAlternatives) && rawAlternatives.length ? rawAlternatives : [cleanRaw];
    for (const item of rawList) {
      const b = stripWake(item);
      if (b) {
        candidateSet.add(b.toLowerCase());
        const fixed = applyPhoneticCorrections(b);
        if (fixed) candidateSet.add(fixed);
      }
    }
    const candidates = Array.from(candidateSet);

    const isYesReply = (s) => /\b(yes|yeah|yep|yup|sure|okay|ok|please|go ahead|tell me|story|read it|do it|of course|definitely|avunu|sare|cheppu)\b|అవును|అవునండి|సరే|చెప్పు|చెప్పండి/i.test(s);
    const isNoReply = (s) => /\b(no|nope|nah|not now|cancel|never mind|maybe later|vaddu|oddu)\b|వద్దు|కాదు|అక్కర్లేదు/i.test(s);

    // 0. Bare greeting
    if (!stripped || /^(hey|hi|hello|good afternoon|good evening|హాయ్|హలో|నమస్కారం)$/i.test(stripped)) {
      talkState.pendingAction = null;
      talkState.pendingPayload = null;
      const msg = replyInTe
        ? `హాయ్ ${name}! నేను వింటున్నాను. నీ మనసు ఎలా ఉందో చెప్పు, కథ అడుగు, లేదా కొత్త స్లాట్ పెట్టు.`
        : `Hi ${name}! Talk naturally to me—tell me how you're feeling (lazy, anxious, bored, tired), or ask me to create slots, add prayers, or start a timer.`;
      jonathanReply(msg, msg, { lang: bcp, autoListenAfter: true });
      return;
    }

    // 1. Stop / Quiet
    if (/\b(stop talking|stop reading|be quiet|silence|shut up|mute)\b|ఆపు|చాలు/i.test(stripped) || stripped === 'stop') {
      talkState.pendingAction = null;
      talkState.pendingPayload = null;
      stopSpeaking();
      appendTalkMessage('jonathan', replyInTe ? `సరే ${name}, మళ్ళీ అవసరమైనప్పుడు మైక్ నొక్కండి.` : `Okay ${name}, I'll stay quiet. Tap the mic whenever you need me.`);
      return;
    }

    // 2. Pending Confirmation: Delete Slot
    if (talkState.pendingAction === 'confirm_delete_slot' && talkState.pendingPayload) {
      const target = talkState.pendingPayload;
      talkState.pendingAction = null;
      talkState.pendingPayload = null;
      if (isYesReply(stripped) || /\b(confirm|delete|remove)\b|తొలగించు/i.test(stripped)) {
        await ctx.db.delete(ctx.STORES.SLOTS, target.slotId);
        try {
          const atts = await ctx.db.getByIndex(ctx.STORES.SLOT_ATTACHMENTS, 'by_slot', target.slotId);
          for (const att of atts) await ctx.db.delete(ctx.STORES.SLOT_ATTACHMENTS, att.id);
        } catch (_) {}
        await ctx.refreshData();
        ctx.rerender();
        ctx.showToast(`Deleted slot: ${target.slotName}`);
        jonathanReply(
          replyInTe ? `“${target.slotName}” స్లాట్ తొలగించాను.` : `Deleted “${target.slotName}” from your schedule.`,
          null,
          { lang: bcp, card: { badge: '🗑️ Slot Deleted' } }
        );
        return;
      }
      jonathanReply(replyInTe ? `రద్దు చేశాను — “${target.slotName}” అలాగే ఉంది.` : `Cancelled — I kept “${target.slotName}” in your schedule.`, null, { lang: bcp });
      return;
    }

    // 3. Pending Confirmation: Lazy Boost
    if (talkState.pendingAction === 'offer_lazy_boost') {
      talkState.pendingAction = null;
      if (/\b(story|stories|katha)\b|కథ/i.test(stripped)) {
        await executeSemanticIntent('tell_story', ctx, false, replyInTe);
        return;
      }
      if (isYesReply(stripped) || /\b(start|10|ten|focus|countdown|timer)\b|మొదలు|ఫోకస్|10/i.test(stripped)) {
        const slots = ctx.slots || [];
        const matchedSlot = slots.find((s) => s.flags?.timer) || slots[0];
        if (matchedSlot) {
          const now = Date.now();
          try {
            localStorage.setItem(
              FOCUS_CD_KEY,
              JSON.stringify({
                mode: 'countdown', pomoPreset: '25_5', slotId: matchedSlot.id, slotName: matchedSlot.name,
                phase: 'focus', cycle: 1, durationSec: 600, startedAt: now, endsAt: now + 600000
              })
            );
          } catch (_) {}
          await ctx.refreshData();
          ctx.rerender();
          closeTalkSheet(false);
          if (window.JonathanModules?.media?.openFocusMode) window.JonathanModules.media.openFocusMode(matchedSlot.id, ctx);
          ctx.showToast(`Started 10m kickstart for ${matchedSlot.name}!`);
          speakWarm(
            replyInTe
              ? `అద్భుతం ${name}! ${matchedSlot.name} కోసం పది నిమిషాల ఫోకస్ మొదలుపెడుతున్నాను.`
              : `Awesome ${name}! Starting a 10 minute focus kickstart for ${matchedSlot.name}. You have got this!`,
            { lang: bcp }
          );
          return;
        }
      }
      if (isNoReply(stripped)) {
        jonathanReply(replyInTe ? `పర్వాలేదు ${name}, కాసేపు విశ్రాంతి తీసుకుని తర్వాత మొదలుపెట్టండి.` : `No pressure, ${name}. Take a breath and start whenever you're ready.`, null, { lang: bcp });
        return;
      }
    }

    // 4. Pending Confirmation: Offer Bible Story ("I'm bored" / "బోర్ కొడుతోంది")
    if (talkState.pendingAction === 'offer_story') {
      if (/\b(verse|scripture|vakyam)\b|వాక్యం/i.test(stripped)) {
        await executeSemanticIntent('give_verse', ctx, false, replyInTe);
        return;
      }
      if (isYesReply(stripped)) {
        await executeSemanticIntent('tell_story', ctx, false, replyInTe);
        return;
      }
      if (isNoReply(stripped)) {
        talkState.pendingAction = null;
        jonathanReply(replyInTe ? `సరే ${name}, ఎప్పుడు కావాలంటే అప్పుడు నన్ను పిలవండి.` : `No problem, ${name}. I'm right here whenever you want to talk.`, null, { lang: bcp });
        return;
      }
      talkState.pendingAction = null;
    }

    // ============================================================
    // AUTOMATIC TASK EXECUTION (SLOTS, PRAYERS, DIARY, TIMERS)
    // ============================================================

    // 5A. Mark Prayer Answered
    if (/\b(mark|set)\b.*\bprayer\b.*\banswered\b/i.test(stripped) || /\bprayer\b.*\b(?:was\s+|is\s+)?answered\b/i.test(stripped)) {
      const prayers = readPrayersList();
      const active = prayers.filter((p) => p.status !== 'answered');
      const queryPart = stripped.replace(/\b(mark|set|my|the|prayer|request|as|was|is|answered|god)\b/gi, ' ').replace(/\s+/g, ' ').trim();
      const match = active.find((p) => queryPart && (p.title || '').toLowerCase().includes(queryPart)) || (active.length === 1 ? active[0] : null);
      if (match) {
        const updated = prayers.map((p) => (p.id === match.id ? { ...p, status: 'answered', answeredDate: toLocalDateStr() } : p));
        try { localStorage.setItem(PRAYERS_KEY, JSON.stringify(updated)); } catch (_) {}
        await ctx.refreshData();
        ctx.rerender();
        ctx.showToast(`Answered prayer: ${match.title}`);
        jonathanReply(
          replyInTe ? `దేవునికి స్తోత్రం! “${match.title}” జవాబు పొందిన ప్రార్థనల్లో చేర్చాను.` : `Praise God! Moved “${match.title}” to your Answered Prayers wall.`,
          null,
          { lang: bcp, card: { badge: '✨ Prayer Answered' } }
        );
      } else {
        jonathanReply(active.length ? `Which active prayer was answered? You have: ${active.slice(0, 3).map((p) => p.title).join(', ')}.` : `You don't have any active prayers right now, ${name}.`, null, { lang: bcp });
      }
      return;
    }

    // 5B. Add Prayer Request (English + Telugu)
    const looksLikePrayerAdd =
      !(/\bslot\b|స్లాట్/i.test(stripped)) &&
      !(/\b(?:at|from)\s+\d{1,2}(?::\d{2})?\s*(?:am|pm|a\.m\.|p\.m\.)?/i.test(stripped)) &&
      (/\b(add|new|create|save|log|keep)\s+(?:a\s+|my\s+)?prayer(?:\s+request)?\b/i.test(stripped) ||
        (/^pray\s+for\s+.+/i.test(stripped) && !/^pray\s+for\s+(me|us)[.!?,\s]*$/i.test(stripped)) ||
        /(?:ప్రార్థన\s*(?:చేర్చు|పెట్టు|యాడ్)|ప్రార్థన\s+జాబితాలో)/i.test(stripped));

    if (looksLikePrayerAdd) {
      let prayerTitle = cleanBody
        .replace(/^(?:please\s+)?(?:add|new|create|save|log|keep)\s+(?:a\s+|my\s+)?prayer(?:\s+request)?\s*(?:for|about|that|:|-)?\s*/i, '')
        .replace(/^pray\s+for\s+/i, '')
        .replace(/(?:ప్రార్థన\s*(?:చేర్చు|పెట్టు|యాడ్)|ప్రార్థన\s+జాబితాలో\s*చేర్చు)/g, '')
        .trim();
      if (!prayerTitle) {
        jonathanReply(replyInTe ? `ఏ ప్రార్థన అంశాన్ని చేర్చాలి ${name}?` : `What would you like me to add to your prayer list, ${name}?`, null, { lang: bcp, autoListenAfter: true });
        return;
      }
      prayerTitle = prayerTitle.charAt(0).toUpperCase() + prayerTitle.slice(1);
      const category = inferPrayerCategory(prayerTitle);
      const prayers = readPrayersList();
      prayers.unshift({
        id: ctx.db.generateId('prayer'),
        title: prayerTitle, category, notes: '', status: 'active',
        prayedCount: 0, lastPrayedDate: '', createdDate: toLocalDateStr(), answeredDate: '', testimony: ''
      });
      try { localStorage.setItem(PRAYERS_KEY, JSON.stringify(prayers)); } catch (_) {}
      await ctx.refreshData();
      ctx.rerender();
      ctx.showToast(`Added prayer: ${prayerTitle}`);
      jonathanReply(
        replyInTe ? `“${prayerTitle}” ను మీ ప్రార్థన జాబితాలో చేర్చాను.` : `Added “${prayerTitle}” (${category}) to your Prayer List.`,
        null,
        { lang: bcp, card: { badge: '🙏 Prayer Added' } }
      );
      return;
    }

    // 5C. Quick Diary Entry
    const diaryWriteMatch = cleanBody.match(
      /^(?:please\s+)?(?:write|add|log|save|record)\s+(?:a\s+|an\s+|in\s+|to\s+)?(?:my\s+)?(?:prayer\s+|bible\s+)?(?:diary|journal)(?:\s+entry)?\s*(?:about|saying|that|:|-)?\s+(.+)$/i
    );
    if (diaryWriteMatch && diaryWriteMatch[1] && !/^(now|please|form|entry)$/i.test(diaryWriteMatch[1].trim())) {
      const noteText = diaryWriteMatch[1].trim();
      const todayStr = toLocalDateStr();
      const nowIso = new Date().toISOString();
      const refMatch = noteText.match(/\b([1-3]?\s*[A-Z][a-z]+(?:\s+of\s+[A-Z][a-z]+)?\s+\d+(?::\d+(?:[-–]\d+)?)?)\b/);
      const passageStr = refMatch ? refMatch[1] : 'Daily Voice Reflection';
      await ctx.db.put(ctx.STORES.DIARY_ENTRIES, {
        id: ctx.db.generateId('diary'),
        date: todayStr, passage: passageStr, reading: passageStr, bibleReading: passageStr,
        message: noteText, godMessage: noteText, reflection: noteText, prayer: noteText, prayerNote: noteText,
        createdAt: nowIso, updatedAt: nowIso
      });
      await ctx.refreshData();
      ctx.rerender();
      ctx.showToast('Diary entry saved!');
      jonathanReply(
        replyInTe ? `ఈరోజు డైరీలో సేవ్ చేశాను:\n“${noteText}”` : `Saved your diary reflection for today:\n“${noteText}”`,
        replyInTe ? `మీ డైరీలో సేవ్ చేశాను ${name}.` : `Saved to your diary, ${name}.`,
        { lang: bcp, card: { badge: '📖 Diary Saved', reference: passageStr } }
      );
      return;
    }

    // 5D. Create a New Slot Automatically (English + Telugu)
    const hasTimePhrase = /\b(?:at|from)\s+\d{1,2}(?::\d{2})?\b|\b\d{1,2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?)\b|\d{1,2}\s*గంటల/i.test(stripped);
    const wantsCreateSlot =
      /\b(create|add|make|schedule|set|keep|new|remind\s+me)\b.*\b(slot|task|routine|reminder|alarm|session)\b/i.test(stripped) ||
      /(?:స్లాట్\s*(?:పెట్టు|చేర్చు|సెట్)|అలారం\s*పెట్టు)/i.test(stripped) ||
      (hasTimePhrase && /^(?:please\s+)?(?:can\s+you\s+)?(?:create|add|make|schedule|set|put|keep|remind\s+me)\b/i.test(stripped));

    if (wantsCreateSlot) {
      const parsed = parseSlotCommand(cleanBody);
      const nowIso = new Date().toISOString();
      const record = {
        id: ctx.db.generateId('slot'),
        name: parsed.name, startTime: parsed.startTime, endTime: parsed.endTime,
        repeatDays: parsed.repeatDays, notes: '', flags: parsed.flags, alarmConfig: parsed.alarmConfig,
        createdAt: nowIso, updatedAt: nowIso
      };
      await ctx.db.put(ctx.STORES.SLOTS, record);
      await ctx.refreshData();
      ctx.rerender();
      ctx.showToast(`Created slot: ${record.name}`);

      const timeRangeLabel = record.endTime
        ? `${formatTime12hSimple(record.startTime)} to ${formatTime12hSimple(record.endTime)}`
        : `at ${formatTime12hSimple(record.startTime)}`;
      const flagNames = [];
      if (record.flags.alarm) flagNames.push('Alarm');
      if (record.flags.timer) flagNames.push('Timer');
      if (record.flags.diary) flagNames.push('Diary');
      const flagSuffix = flagNames.length ? ` with ${flagNames.join(', ')}` : '';
      const daysLabel = formatDaysLabel(record.repeatDays);

      jonathanReply(
        replyInTe
          ? `“${record.name}” స్లాట్ (${timeRangeLabel}) సేవ్ చేశాను!`
          : `Created “${record.name}” (${timeRangeLabel}, ${daysLabel}${flagSuffix}).`,
        replyInTe
          ? `సరే ${name}, ${record.name} స్లాట్ సేవ్ చేశాను.`
          : `Done, ${name}. I created ${record.name} ${timeRangeLabel}, ${daysLabel}${flagSuffix}.`,
        { lang: bcp, card: { badge: '✅ Slot Created' } }
      );
      return;
    }

    // 5E. Delete Slot (Safe Confirmation)
    if (/\b(delete|remove)\b|తొలగించు/i.test(stripped) && (/\bslot\b|స్లాట్/i.test(stripped) || findBestMatchingSlot(stripped, ctx.slots))) {
      const targetSlot = findBestMatchingSlot(stripped, ctx.slots);
      if (!targetSlot) {
        jonathanReply(replyInTe ? `ఏ స్లాట్ తొలగించాలో పేరు చెప్పండి ${name}.` : `Which slot should I delete, ${name}? Say the slot's name, like "Delete slot Walk".`, null, { lang: bcp });
        return;
      }
      talkState.pendingAction = 'confirm_delete_slot';
      talkState.pendingPayload = { slotId: targetSlot.id, slotName: targetSlot.name };
      const q = replyInTe
        ? `“${targetSlot.name}” స్లాట్‌ను నిజంగా తొలగించాలా? అవును లేదా వద్దు అని చెప్పండి.`
        : `Are you sure you want to delete “${targetSlot.name}”? Say yes to confirm, or no to cancel.`;
      jonathanReply(q, q, { lang: bcp, autoListenAfter: true });
      return;
    }

    // 5F. Check Off / Uncheck Slot
    const wantsUndoCheck = /\b(uncheck|undo|mark\s+.+\s+incomplete|not\s+done)\b/i.test(stripped);
    const wantsCheckDone =
      wantsUndoCheck ||
      /\b(check\s*off|tick\s*off|mark\s+.+\s+(?:as\s+)?(?:done|complete|completed|finished))\b/i.test(stripped) ||
      /^(?:i\s+)?(?:finished|completed|done\s+with)\s+.+/i.test(stripped) ||
      /పూర్తయింది|అయిపోయింది/i.test(stripped);

    if (wantsCheckDone) {
      const todayKey = ALL_WEEKDAYS[new Date().getDay()];
      const todaysSlots = (ctx.slots || []).filter((s) => Array.isArray(s.repeatDays) && s.repeatDays.includes(todayKey));
      const matched = findBestMatchingSlot(stripped, todaysSlots) || findBestMatchingSlot(stripped, ctx.slots || []);
      if (!matched) {
        jonathanReply(replyInTe ? `ఆ స్లాట్ పేరు కనిపించలేదు ${name}.` : `I couldn't find that slot in your schedule, ${name}.`, null, { lang: bcp });
        return;
      }
      const todayStr = toLocalDateStr();
      const map = readChecksMap();
      const cur = Array.isArray(map[todayStr]) ? [...map[todayStr]] : [];
      const idx = cur.indexOf(matched.id);
      if (wantsUndoCheck) { if (idx >= 0) cur.splice(idx, 1); }
      else { if (idx < 0) cur.push(matched.id); }
      if (cur.length === 0) delete map[todayStr];
      else map[todayStr] = cur;
      try { localStorage.setItem(CHECKS_KEY, JSON.stringify(map)); } catch (_) {}
      await ctx.refreshData();
      ctx.rerender();

      const doneCount = todaysSlots.filter((s) => cur.includes(s.id)).length;
      const totalCount = todaysSlots.length || (ctx.slots || []).length;
      if (wantsUndoCheck) {
        ctx.showToast(`Unchecked: ${matched.name}`);
        jonathanReply(`Unchecked “${matched.name}” for today.`, null, { lang: bcp });
      } else {
        ctx.showToast(`Checked off: ${matched.name}`);
        jonathanReply(
          replyInTe ? `“${matched.name}” పూర్తయినట్లు గుర్తించాను! ఈరోజు ${doneCount}/${totalCount} పూర్తయ్యాయి.` : `Checked off “${matched.name}”! Today's progress: ${doneCount} of ${totalCount} done.`,
          null,
          { lang: bcp, card: { badge: '✅ Task Checked Off' } }
        );
      }
      return;
    }

    // 5G. Stop Running Timer
    if (/\b(stop|end|finish)\s+(?:the\s+|my\s+)?(?:active\s+|current\s+|running\s+|study\s+|focus\s+)?(?:timer|stopwatch|countdown|pomodoro)\b|టైమర్\s*ఆపు/i.test(stripped)) {
      let stoppedAny = false;
      let savedSlotName = '';
      let savedDuration = 0;

      try {
        const rawT = localStorage.getItem(ACTIVE_TIMER_KEY);
        const activeT = rawT ? JSON.parse(rawT) : null;
        if (activeT && activeT.startedAt) {
          const endedAt = Date.now();
          const duration = Math.max(1, Math.round((endedAt - activeT.startedAt) / 1000));
          const startDate = new Date(activeT.startedAt);
          await ctx.db.put(ctx.STORES.TIMER_SESSIONS, {
            id: ctx.db.generateId('session'), slotId: activeT.slotId, slotName: activeT.slotName,
            date: toLocalDateStr(startDate), startTime: startDate.toISOString(), endTime: new Date(endedAt).toISOString(), duration
          });
          localStorage.removeItem(ACTIVE_TIMER_KEY);
          stoppedAny = true; savedSlotName = activeT.slotName; savedDuration = duration;
        }
      } catch (_) {}

      if (!stoppedAny) {
        try {
          const rawCd = localStorage.getItem(FOCUS_CD_KEY);
          const activeCd = rawCd ? JSON.parse(rawCd) : null;
          if (activeCd && activeCd.startedAt) {
            const endedAt = Date.now();
            const duration = Math.max(1, Math.round((endedAt - activeCd.startedAt) / 1000));
            if (activeCd.phase === 'focus') {
              const startDate = new Date(activeCd.startedAt);
              await ctx.db.put(ctx.STORES.TIMER_SESSIONS, {
                id: ctx.db.generateId('session'), slotId: activeCd.slotId, slotName: activeCd.slotName,
                date: toLocalDateStr(startDate), startTime: startDate.toISOString(), endTime: new Date(endedAt).toISOString(), duration
              });
              savedDuration = duration;
            }
            savedSlotName = activeCd.slotName;
            localStorage.removeItem(FOCUS_CD_KEY);
            stoppedAny = true;
          }
        } catch (_) {}
      }

      if (stoppedAny) {
        await ctx.refreshData();
        ctx.rerender();
        const durWords = savedDuration ? formatDurationWords(savedDuration) : 'your session';
        ctx.showToast(`Timer saved (${durWords})`);
        jonathanReply(
          replyInTe ? `“${savedSlotName}” టైమర్ ఆపి సేవ్ చేశాను.` : `Stopped and saved ${durWords} for “${savedSlotName}”.`,
          null,
          { lang: bcp, card: { badge: '⏱️ Session Saved' } }
        );
      } else {
        jonathanReply(replyInTe ? `ఇప్పుడు ఏ టైమర్ నడవడం లేదు ${name}.` : `No timer is running right now, ${name}.`, null, { lang: bcp });
      }
      return;
    }

    // 5H. Start Countdown / Pomodoro / Timer / Focus Mode
    if (/\b(focus\s+mode|start\s+focus|start\s+(?:a\s+|my\s+)?(?:\d+\s*(?:min|minute|minutes|hour|hours)\s+)?(?:timer|stopwatch|countdown|pomodoro)|pomodoro|countdown)\b|టైమర్\s*పెట్టు|ఫోకస్\s*మొదలు/i.test(stripped)) {
      const slots = ctx.slots || [];
      const matchedSlot = findBestMatchingSlot(stripped, slots) || slots.find((s) => s.flags?.timer) || slots[0];
      if (!matchedSlot) {
        jonathanReply(replyInTe ? `ముందుగా ఒక స్లాట్ చేర్చండి ${name}.` : `Create a slot first, ${name}—for example say "Create a slot for Study at 7 AM with timer".`, null, { lang: bcp });
        return;
      }

      const isPomo = /\bpomodoro\b/i.test(stripped);
      const durMins = extractDurationMinutes(stripped);
      const isCountdown = !isPomo && (/\bcountdown\b/i.test(stripped) || durMins > 0);
      const isStopwatch = !isPomo && !isCountdown && /\b(start\s+(?:a\s+|my\s+)?(?:study\s+)?timer|stopwatch)\b|టైమర్/i.test(stripped);

      if (isPomo || isCountdown) {
        const use50 = isPomo && /\b50\b/.test(stripped);
        const mins = isPomo ? (use50 ? 50 : 25) : Math.min(240, Math.max(1, durMins || 25));
        const now = Date.now();
        try {
          localStorage.setItem(
            FOCUS_CD_KEY,
            JSON.stringify({
              mode: isPomo ? 'pomodoro' : 'countdown', pomoPreset: use50 ? '50_10' : '25_5',
              slotId: matchedSlot.id, slotName: matchedSlot.name, phase: 'focus', cycle: 1,
              durationSec: mins * 60, startedAt: now, endsAt: now + mins * 60 * 1000
            })
          );
        } catch (_) {}
        await ctx.refreshData();
        ctx.rerender();
        closeTalkSheet(false);
        if (window.JonathanModules?.media?.openFocusMode) window.JonathanModules.media.openFocusMode(matchedSlot.id, ctx);
        ctx.showToast(`Started ${mins}m ${isPomo ? 'Pomodoro' : 'countdown'} for ${matchedSlot.name}`);
        speakWarm(
          replyInTe ? `${matchedSlot.name} కోసం ${mins} నిమిషాల ఫోకస్ మొదలుపెట్టాను ${name}.` : `Starting your ${mins} minute ${isPomo ? 'Pomodoro' : 'countdown'} for ${matchedSlot.name}, ${name}.`,
          { lang: bcp }
        );
        return;
      }

      if (isStopwatch) {
        try {
          localStorage.setItem(ACTIVE_TIMER_KEY, JSON.stringify({ slotId: matchedSlot.id, slotName: matchedSlot.name, startedAt: Date.now() }));
        } catch (_) {}
        await ctx.refreshData();
        ctx.rerender();
        closeTalkSheet(false);
        if (window.JonathanModules?.media?.openFocusMode) window.JonathanModules.media.openFocusMode(matchedSlot.id, ctx);
        ctx.showToast(`Timer started for ${matchedSlot.name}`);
        speakWarm(replyInTe ? `${matchedSlot.name} టైమర్ మొదలైంది ${name}.` : `Timer started for ${matchedSlot.name}, ${name}.`, { lang: bcp });
        return;
      }

      closeTalkSheet(false);
      if (window.JonathanModules?.media?.openFocusMode) window.JonathanModules.media.openFocusMode(matchedSlot.id, ctx);
      ctx.showToast(`Opened Focus Mode for ${matchedSlot.name}`);
      return;
    }

    // 5I. Navigation Shortcuts
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?prayer\s+list\b|ప్రార్థన\s*జాబితా/i.test(stripped)) { closeTalkSheet(false); if (ctx.openPrayerList) ctx.openPrayerList(); else ctx.switchTab('diary'); return; }
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?(?:timer\s+history|study\s+history|history)\b/i.test(stripped)) { closeTalkSheet(false); ctx.openTimerHistory(); return; }
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?(?:settings|backup|profile|voice\s+settings)\b|సెట్టింగ్స్/i.test(stripped)) { closeTalkSheet(false); if (ctx.openSystemSettings) ctx.openSystemSettings(); else ctx.switchTab('more'); return; }
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?(?:diary|journal)\b|^write\s+(?:a\s+|my\s+)?diary$|డైరీ\s*తెరువు/i.test(stripped)) {
      closeTalkSheet(false);
      if (/\bwrite\b/i.test(stripped) && window.JonathanModules?.diary?.openWriteForm) window.JonathanModules.diary.openWriteForm();
      ctx.switchTab('diary');
      return;
    }
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?(?:media|music\s+library|songs)\b/i.test(stripped)) { closeTalkSheet(false); ctx.switchTab('media'); return; }
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?(?:word|verses|stories)\b/i.test(stripped)) { closeTalkSheet(false); ctx.switchTab('word'); return; }
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?(?:today|home|schedule)\b/i.test(stripped)) { closeTalkSheet(false); ctx.switchTab('today'); return; }

    // ============================================================
    // CONVERSATIONAL AI LAYER (chat.js — Multi-Turn Everyday Chat)
    // ============================================================
    if (window.JonathanChat?.respond) {
      const chatRes = window.JonathanChat.respond(cleanBody, ctx, { name, replyInTe });
      if (chatRes) {
        talkState.pendingAction = null;
        jonathanReply(chatRes.display, chatRes.spoken || chatRes.display, {
          lang: bcp,
          phoneticTe: chatRes.phoneticTe,
          autoListenAfter: Boolean(chatRes.autoListenAfter),
          card: chatRes.badge ? { badge: chatRes.badge } : {}
        });
        return;
      }
    }

    // ============================================================
    // LAYER 1: INSTANT MINI-AI (ENGLISH + TELUGU + TENGLISH)
    // ============================================================
    const l1 = miniAiModel.classifyCandidates(candidates);
    if (l1.intent && l1.score >= 0.40) {
      const handled = await executeSemanticIntent(l1.intent, ctx, false, replyInTe);
      if (handled) return;
    }

    // ============================================================
    // LAYER 2: OPTIONAL ON-DEVICE NEURAL SEMANTIC BRAIN
    // ============================================================
    if (neuralState.status === 'ready' && !hasTeluguScript(cleanRaw)) {
      talkState.isThinking = true;
      syncTalkControlsUI();
      const l2 = await classifyWithNeuralBrain(candidates);
      talkState.isThinking = false;
      syncTalkControlsUI();
      if (l2.intent && l2.score >= 0.43) {
        const handled = await executeSemanticIntent(l2.intent, ctx, true, replyInTe);
        if (handled) return;
      }
    }

    if (l1.intent && l1.score >= 0.26) {
      const handled = await executeSemanticIntent(l1.intent, ctx, false, replyInTe);
      if (handled) return;
    }

    talkState.pendingAction = null;
    if (replyInTe) {
      jonathanReply(
        `మీరు “${cleanRaw}” అని చెప్పారు ${name}. "బోర్ కొడుతోంది", "బద్ధకంగా ఉంది", "ఆందోళనగా ఉంది", "కథ చెప్పు", "తర్వాత ఏముంది" లేదా "Create slot Study 7-9 AM" అని సహజంగా మాట్లాడండి.`,
        `మీరు చెప్పింది విన్నాను ${name}. మీ మనసు ఎలా ఉందో చెప్పండి, లేదా ఒక బైబిల్ కథ, వాక్యం అడగండి.`,
        { lang: 'te-IN' }
      );
    } else {
      jonathanReply(
        `I heard “${cleanRaw}”, ${name}. You can speak naturally about how you feel (lazy, anxious, tired, bored, confused) or ask me to create slots, check off tasks, add prayers, or start a timer.`,
        `I heard you, ${name}. Tell me how you are feeling, or ask me to create a slot, add a prayer, or start a focus timer.`,
        { lang: 'en-IN' }
      );
    }
  }

  function openTalkSheet(ctx, autoListen = true) {
    latestCtx = ctx || latestCtx;
    const overlay = ensureTalkOverlay();
    talkState.isOpen = true;
    talkState.pendingAction = null;
    talkState.pendingPayload = null;
    const te = isTeluguContent();

    if (talkState.messages.length === 0) {
      const name = getDisplayName();
      talkState.messages.push({
        sender: 'jonathan',
        text: te
          ? `హాయ్ ${name}! నాతో తెలుగులో లేదా ఇంగ్లీష్‌లో సహజంగా మాట్లాడండి — "బోర్ కొడుతోంది", "బద్ధకంగా ఉంది", "ఆందోళనగా ఉంది" అని చెప్పండి లేదా స్లాట్ / ప్రార్థన చేర్చండి.`
          : `Hi ${name}! Speak naturally—tell me how you're feeling (lazy, anxious, bored, tired) or ask me to create slots, add prayers, or start a timer.`,
        title: '', reference: '', badge: ''
      });
    }

    overlay.innerHTML = `
      <div class="talk-sheet" role="dialog" aria-label="Talk to Jonathan">
        <header class="talk-header">
          <div class="talk-header-left">
            <div class="talk-avatar">J</div>
            <div style="min-width:0;">
              <div class="talk-title">${te ? 'జోనాథన్‌తో మాట్లాడు' : 'Talk to Jonathan'}</div>
              <div class="talk-status" id="talk-status-label">Ready to listen</div>
            </div>
          </div>
          <div class="talk-header-right">
            <button type="button" class="talk-lang-toggle" id="talk-lang-toggle" title="Switch voice language">
              ${te ? 'తెలుగు ⇄ EN' : 'EN ⇄ తెలుగు'}
            </button>
            <button type="button" class="talk-close-btn" id="talk-close-btn">✕</button>
          </div>
        </header>

        <div class="talk-feed" id="talk-feed"></div>
        <div class="talk-chips-row" id="talk-chips-row"></div>

        <div class="talk-controls">
          <div class="talk-mic-row">
            <button type="button" class="talk-mini-action" id="talk-clear-btn">${te ? 'క్లియర్' : 'Clear'}</button>
            <button type="button" class="talk-mic-btn" id="talk-mic-btn" aria-label="Start or stop listening">🎙️</button>
            <button type="button" class="talk-mini-action danger" id="talk-stop-voice-btn" style="display:none;">⏹ Mute</button>
          </div>

          <form class="talk-text-form" id="talk-text-form">
            <input id="talk-text-input" class="talk-text-input" type="text" placeholder="${te ? 'తెలుగు లేదా ఇంగ్లీష్‌లో టైప్ చేయండి...' : 'Talk naturally or type a task...'}" autocomplete="off" />
            <button type="submit" class="btn btn-primary" style="padding:8px 14px;font-size:0.84rem;">${te ? 'పంపు' : 'Send'}</button>
          </form>
        </div>
      </div>
    `;

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';

    try {
      if (!talkState.pushedHistory) {
        history.pushState({ jonathanTalk: true }, '');
        talkState.pushedHistory = true;
      }
    } catch (_) {}

    overlay.querySelector('#talk-close-btn').addEventListener('click', () => closeTalkSheet(false));

    // Quick in-sheet EN <-> Telugu switcher (switches content voice & mic language immediately!)
    overlay.querySelector('#talk-lang-toggle').addEventListener('click', () => {
      stopListening();
      stopSpeaking();
      const nextLang = isTeluguContent() ? 'en' : 'te';
      if (window.JonathanLang?.setLanguages) {
        window.JonathanLang.setLanguages({ contentLang: nextLang });
      }
      writeProfile({ recognitionLang: nextLang === 'te' ? 'te-IN' : 'en-IN' });
      const titleEl = overlay.querySelector('.talk-title');
      if (titleEl) titleEl.textContent = nextLang === 'te' ? 'జోనాథన్‌తో మాట్లాడు' : 'Talk to Jonathan';
      renderTalkFeedAndChips();
      if (latestCtx) {
        latestCtx.rerender();
        latestCtx.showToast(nextLang === 'te' ? 'తెలుగు వాయిస్ & వాక్యాలు ఆన్!' : 'Switched voice & verses to English!');
      }
    });

    overlay.querySelector('#talk-clear-btn').addEventListener('click', () => {
      stopSpeaking();
      stopListening();
      talkState.pendingAction = null;
      talkState.pendingPayload = null;
      talkState.messages = [{
        sender: 'jonathan',
        text: isTeluguContent() ? `కొత్తగా మొదలుపెడదాం ${getDisplayName()}! ఏం మాట్లాడుకుందాం?` : `Fresh start, ${getDisplayName()}! What's on your mind?`,
        title: '', reference: '', badge: ''
      }];
      renderTalkFeedAndChips();
    });
    overlay.querySelector('#talk-stop-voice-btn').addEventListener('click', stopSpeaking);
    overlay.querySelector('#talk-mic-btn').addEventListener('click', () => {
      if (talkState.isListening) stopListening();
      else startListening();
    });
    overlay.querySelector('#talk-text-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = overlay.querySelector('#talk-text-input');
      const val = (inp?.value || '').trim();
      if (!val) return;
      inp.value = '';
      handleUserUtterance(val, latestCtx, [val]);
    });

    renderTalkFeedAndChips();
    if (autoListen && getSpeechRecognitionCtor()) startListening();
  }

  function closeTalkSheet(fromPopState = false) {
    if (!talkState.isOpen) return;
    stopListening();
    stopSpeaking();
    talkState.isOpen = false;
    if (talkState.overlayEl) {
      talkState.overlayEl.classList.remove('open');
      talkState.overlayEl.innerHTML = '';
    }
    document.body.style.overflow = '';
    if (!fromPopState && talkState.pushedHistory) {
      talkState.pushedHistory = false;
      try { history.back(); } catch (_) {}
    }
  }

  /* ============================================================
     9. PROFILE, DUAL LANGUAGE & SMART NEURAL BRAIN CARDS (MORE)
     ============================================================ */
  function renderProfileCard(ctx) {
    injectStyles();
    const esc = ctx.escapeHtml;
    const cLang = getContentLang();
    const uLang = getUiLang();
    const persona = profile.voicePersona || 'manly_divine';
    const recLang = profile.recognitionLang || (cLang === 'te' ? 'te-IN' : 'en-IN');
    const activeGreeting = cLang === 'te' ? profile.morningGreetingTe : profile.morningGreeting;

    return `
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">🌐 Language, Profile &amp; Voice</h2>
          <span class="badge-ok">On-Device</span>
        </div>
        <p class="muted" style="font-size:0.84rem;margin-bottom:12px;">
          Choose English or Telugu separately for Jonathan's voice/content and app menus.
        </p>

        <form id="profile-settings-form">
          <div class="form-group">
            <label class="form-label" for="prof-name-input">Your Name</label>
            <input id="prof-name-input" class="form-input" type="text" placeholder="e.g., Srujan" value="${esc(profile.name)}" />
          </div>

          <div class="form-group">
            <label class="form-label">Voice, Morning Alarm, Verses &amp; Stories</label>
            <div class="lang-choice-row">
              <button type="button" class="lang-choice-btn ${cLang === 'en' ? 'selected' : ''}" data-prof-clang="en">
                English
                <span class="lang-choice-sub">English Voice &amp; KJV</span>
              </button>
              <button type="button" class="lang-choice-btn ${cLang === 'te' ? 'selected' : ''}" data-prof-clang="te">
                తెలుగు (Telugu)
                <span class="lang-choice-sub">తెలుగు స్వరం &amp; వాక్యాలు</span>
              </button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">App Menus &amp; Buttons</label>
            <div class="lang-choice-row">
              <button type="button" class="lang-choice-btn ${uLang === 'en' ? 'selected' : ''}" data-prof-uilang="en">
                English
                <span class="lang-choice-sub">Default menus</span>
              </button>
              <button type="button" class="lang-choice-btn ${uLang === 'te' ? 'selected' : ''}" data-prof-uilang="te">
                తెలుగు
                <span class="lang-choice-sub">తెలుగు మెనూలు</span>
              </button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="prof-reclang-select">Voice Listening Language / Accent</label>
            <select id="prof-reclang-select" class="form-select">
              <option value="en-IN" ${recLang === 'en-IN' ? 'selected' : ''}>🇮🇳 English (India)</option>
              <option value="te-IN" ${recLang === 'te-IN' ? 'selected' : ''}>🇮🇳 తెలుగు (Telugu — India)</option>
              <option value="en-US" ${recLang === 'en-US' ? 'selected' : ''}>🇺🇸 English (US)</option>
              <option value="en-GB" ${recLang === 'en-GB' ? 'selected' : ''}>🇬🇧 English (UK)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Voice Style</label>
            <div id="prof-persona-wrap">${renderPersonaCardsHtml(persona, cLang)}</div>
            <div class="voice-match-hint" id="prof-voice-hint" data-voice-match-hint data-persona-id="${esc(persona)}" data-content-lang="${esc(cLang)}" data-voice-uri="${esc(profile.voiceURI)}">
              ${esc(describeMatchedVoice(persona, profile.voiceURI, cLang))}
            </div>

            <details class="voice-advanced-box">
              <summary>Fine-tune specific phone voice, speed &amp; pitch (optional)</summary>
              <div class="voice-advanced-inner">
                <div>
                  <label class="form-label" for="prof-voice-select" style="font-size:0.78rem;">Installed Phone Voice</label>
                  <select id="prof-voice-select" class="form-select" data-voice-select data-content-lang="${esc(cLang)}" data-selected-uri="${esc(profile.voiceURI)}">
                    ${buildVoiceOptionsHtml(profile.voiceURI, esc, cLang)}
                  </select>
                </div>
                <div class="voice-range-row">
                  <div>
                    <label class="form-label" for="prof-rate-select" style="font-size:0.78rem;">Speed</label>
                    <select id="prof-rate-select" class="form-select">
                      <option value="0.82" ${profile.rate <= 0.84 ? 'selected' : ''}>Very Calm (0.82x)</option>
                      <option value="0.87" ${profile.rate > 0.84 && profile.rate <= 0.89 ? 'selected' : ''}>Smooth Divine (0.87x)</option>
                      <option value="0.92" ${profile.rate > 0.89 && profile.rate <= 0.96 ? 'selected' : ''}>Smooth Lovely (0.92x)</option>
                      <option value="1.04" ${profile.rate > 0.96 ? 'selected' : ''}>Brisk (1.04x)</option>
                    </select>
                  </div>
                  <div>
                    <label class="form-label" for="prof-pitch-select" style="font-size:0.78rem;">Pitch</label>
                    <select id="prof-pitch-select" class="form-select">
                      <option value="0.84" ${profile.pitch <= 0.9 ? 'selected' : ''}>Deep &amp; Resonant (0.84)</option>
                      <option value="0.96" ${profile.pitch > 0.9 && profile.pitch <= 1.02 ? 'selected' : ''}>Natural (0.96)</option>
                      <option value="1.07" ${profile.pitch > 1.02 ? 'selected' : ''}>Soft &amp; Lovely (1.07)</option>
                    </select>
                  </div>
                </div>
              </div>
            </details>
          </div>

          <div class="form-group">
            <label class="form-label" for="prof-greeting-input" id="prof-greeting-label">
              Morning Alarm Greeting (${cLang === 'te' ? 'తెలుగు' : 'English'})
            </label>
            <textarea id="prof-greeting-input" class="form-textarea" style="min-height:76px;">${esc(activeGreeting)}</textarea>
            <div class="muted" style="font-size:0.75rem;margin-top:4px;">Use <code>{name}</code> to insert your name automatically.</div>
          </div>

          <div class="btn-row">
            <button type="submit" class="btn btn-primary" style="flex:1;">💾 Save Settings</button>
            <button type="button" id="btn-prof-test-voice" class="btn btn-soft">🔊 Test Voice</button>
          </div>
          <div class="btn-row" style="margin-top:8px;">
            <button type="button" id="btn-prof-check-telugu" class="btn btn-soft" style="width:100%;font-size:0.8rem;">
              🩺 Test &amp; Check Telugu Voice
            </button>
          </div>
        </form>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">🧠 Smart Offline AI Brain</h2>
          <span class="badge-ok" id="ai-brain-badge">
            ${neuralState.status === 'ready' ? '🧠 Neural Ready' : neuralState.status === 'loading' ? `Loading ${neuralState.progress}%` : 'Mini-AI (0 MB)'}
          </span>
        </div>
        <p class="muted" style="font-size:0.84rem;">
          Layer 1 (Instant Mini-AI — English, తెలుగు &amp; Tenglish) is always active at 0 MB. Download optional Layer 2 (<code>all-MiniLM-L6-v2</code>, ~23 MB once) for deeper offline English understanding.
        </p>

        <div id="ai-brain-progress-wrap" class="ai-progress-track" style="display:${neuralState.status === 'loading' ? 'block' : 'none'};">
          <div id="ai-brain-progress-fill" class="ai-progress-fill" style="width:${neuralState.progress}%;"></div>
        </div>
        <div id="ai-brain-status-msg" class="ai-status-line">${esc(neuralState.statusMsg)}</div>

        <div class="btn-row">
          <button type="button" id="btn-ai-download" class="btn btn-primary" style="flex:1;" ${neuralState.status === 'loading' ? 'disabled' : ''}>
            ${
              neuralState.status === 'ready'
                ? '✅ Neural Brain Active (Offline)'
                : neuralState.status === 'loading'
                ? `Downloading... ${neuralState.progress}%`
                : aiPref.downloaded
                ? '⚡ Load Cached Neural Brain'
                : '⬇️ Download Smart Brain (~23 MB)'
            }
          </button>
          <button type="button" id="btn-ai-clear" class="btn btn-danger" style="display:${aiPref.downloaded || neuralState.status === 'ready' ? 'inline-flex' : 'none'};">
            🗑️ Clear Cache
          </button>
        </div>
      </section>
    `;
  }

  function bindProfileCard(container, ctx) {
    latestCtx = ctx;
    const form = container.querySelector('#profile-settings-form');
    if (form) {
      let selectedContentLang = getContentLang();
      let selectedUiLang = getUiLang();
      let selectedPersona = profile.voicePersona || 'manly_divine';

      const nameEl = form.querySelector('#prof-name-input');
      const langEl = form.querySelector('#prof-reclang-select');
      const voiceEl = form.querySelector('#prof-voice-select');
      const rateEl = form.querySelector('#prof-rate-select');
      const pitchEl = form.querySelector('#prof-pitch-select');
      const greetEl = form.querySelector('#prof-greeting-input');
      const greetLbl = form.querySelector('#prof-greeting-label');
      const hintEl = form.querySelector('#prof-voice-hint');
      const personaWrap = form.querySelector('#prof-persona-wrap');

      function bindPersonaBtns() {
        form.querySelectorAll('[data-pick-voice-persona]').forEach((card) => {
          card.addEventListener('click', () => {
            selectedPersona = card.dataset.pickVoicePersona;
            const pDef = VOICE_PERSONAS[selectedPersona] || VOICE_PERSONAS.manly_divine;
            form.querySelectorAll('[data-pick-voice-persona]').forEach((c) => {
              c.classList.toggle('selected', c.dataset.pickVoicePersona === selectedPersona);
            });
            if (voiceEl) voiceEl.value = '';
            if (rateEl) rateEl.value = String(pDef.rate);
            if (pitchEl) pitchEl.value = String(pDef.pitch);
            if (hintEl) {
              hintEl.dataset.personaId = selectedPersona;
              hintEl.dataset.contentLang = selectedContentLang;
              hintEl.dataset.voiceUri = '';
              hintEl.textContent = describeMatchedVoice(selectedPersona, '', selectedContentLang);
            }
            speakWarm(formatMorningGreeting(nameEl.value, greetEl.value, selectedContentLang), {
              lang: selectedContentLang === 'te' ? 'te-IN' : 'en-IN',
              voicePersona: selectedPersona, voiceURI: '', rate: pDef.rate, pitch: pDef.pitch
            });
          });
        });
      }

      bindPersonaBtns();

      form.querySelectorAll('[data-prof-clang]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedContentLang = btn.dataset.profClang;
          form.querySelectorAll('[data-prof-clang]').forEach((b) => {
            b.classList.toggle('selected', b.dataset.profClang === selectedContentLang);
          });
          if (langEl) langEl.value = selectedContentLang === 'te' ? 'te-IN' : 'en-IN';
          if (greetEl) greetEl.value = selectedContentLang === 'te' ? profile.morningGreetingTe : profile.morningGreeting;
          if (greetLbl) greetLbl.textContent = `Morning Alarm Greeting (${selectedContentLang === 'te' ? 'తెలుగు' : 'English'})`;
          if (personaWrap) {
            personaWrap.innerHTML = renderPersonaCardsHtml(selectedPersona, selectedContentLang);
            bindPersonaBtns();
          }
          if (voiceEl) {
            voiceEl.dataset.contentLang = selectedContentLang;
            voiceEl.innerHTML = buildVoiceOptionsHtml('', ctx.escapeHtml, selectedContentLang);
            voiceEl.value = '';
          }
          if (hintEl) {
            hintEl.dataset.contentLang = selectedContentLang;
            hintEl.dataset.voiceUri = '';
            hintEl.textContent = describeMatchedVoice(selectedPersona, '', selectedContentLang);
          }
        });
      });

      form.querySelectorAll('[data-prof-uilang]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedUiLang = btn.dataset.profUilang;
          form.querySelectorAll('[data-prof-uilang]').forEach((b) => {
            b.classList.toggle('selected', b.dataset.profUilang === selectedUiLang);
          });
        });
      });

      if (voiceEl) {
        voiceEl.addEventListener('change', () => {
          if (hintEl) {
            hintEl.dataset.voiceUri = voiceEl.value;
            hintEl.textContent = describeMatchedVoice(selectedPersona, voiceEl.value, selectedContentLang);
          }
        });
      }

      const testBtn = form.querySelector('#btn-prof-test-voice');
      if (testBtn) {
        testBtn.addEventListener('click', () => {
          speakWarm(formatMorningGreeting(nameEl.value, greetEl.value, selectedContentLang), {
            lang: selectedContentLang === 'te' ? 'te-IN' : 'en-IN',
            voicePersona: selectedPersona,
            voiceURI: voiceEl ? voiceEl.value : '',
            rate: Number(rateEl?.value) || VOICE_PERSONAS[selectedPersona].rate,
            pitch: Number(pitchEl?.value) || VOICE_PERSONAS[selectedPersona].pitch
          });
        });
      }

      const checkTeBtn = form.querySelector('#btn-prof-check-telugu');
      if (checkTeBtn) {
        checkTeBtn.addEventListener('click', () => {
          nativeTeluguBlocked = false;
          const nativeOk = hasNativeTeluguVoice();
          const uName = (nameEl?.value || profile.name || 'మిత్రమా').trim();
          const sampleTe = `శుభోదయం ${uName}. దేవుడు నిన్ను ఎంతో ప్రేమిస్తున్నాడు.`;
          const samplePhonetic = `Shubhodayam ${uName}. Devudu ninnu entho premistunnaadu.`;
          ctx.showToast(
            nativeOk
              ? '✅ Native Telugu voice found! Playing sample...'
              : '✨ Using Phonetic Telugu voice (install Google Telugu TTS for native accent).'
          );
          if (hintEl) {
            hintEl.textContent = describeMatchedVoice(selectedPersona, '', 'te');
          }
          speakWarm(sampleTe, {
            lang: 'te-IN',
            phoneticTe: samplePhonetic,
            voicePersona: selectedPersona,
            voiceURI: '',
            rate: Number(rateEl?.value) || VOICE_PERSONAS[selectedPersona].rate,
            pitch: Number(pitchEl?.value) || VOICE_PERSONAS[selectedPersona].pitch
          });
        });
      }

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (window.JonathanLang?.setLanguages) {
          window.JonathanLang.setLanguages({ contentLang: selectedContentLang, uiLang: selectedUiLang });
        }
        const pDef = VOICE_PERSONAS[selectedPersona] || VOICE_PERSONAS.manly_divine;
        const nextProf = {
          name: (nameEl.value || '').trim(),
          recognitionLang: langEl ? langEl.value : (selectedContentLang === 'te' ? 'te-IN' : 'en-IN'),
          voicePersona: selectedPersona,
          voiceURI: voiceEl ? voiceEl.value : '',
          rate: Number(rateEl?.value) || pDef.rate,
          pitch: Number(pitchEl?.value) || pDef.pitch,
          onboarded: true
        };
        if (selectedContentLang === 'te') {
          nextProf.morningGreetingTe = (greetEl.value || '').trim() || DEFAULT_GREETING_TE;
        } else {
          nextProf.morningGreeting = (greetEl.value || '').trim() || DEFAULT_GREETING_EN;
        }
        writeProfile(nextProf);
        await ctx.refreshData();
        ctx.rerender();
        ctx.showToast(selectedContentLang === 'te' ? 'భాష & స్వరం సేవ్ అయ్యాయి!' : 'Language, profile & voice saved!');
      });
    }

    const aiDlBtn = container.querySelector('#btn-ai-download');
    if (aiDlBtn) {
      aiDlBtn.addEventListener('click', () => {
        if (neuralState.status === 'ready') ctx.showToast('🧠 Smart Neural Brain is already active!');
        else initNeuralBrain();
      });
    }

    const aiClearBtn = container.querySelector('#btn-ai-clear');
    if (aiClearBtn) aiClearBtn.addEventListener('click', clearNeuralBrainCache);
  }

  /* ============================================================
     10. PUBLIC MODULE INTERFACE
     ============================================================ */
  window.JonathanModules.voice = {
    async load(ctx) {
      latestCtx = ctx;
      profile = readProfile();
      aiPref = readAiPref();
      injectStyles();
      loadVoicesList();
      ensureMicFab();
      if (aiPref.enabled && aiPref.downloaded && neuralState.status === 'idle') {
        setTimeout(() => {
          if (neuralState.status === 'idle') initNeuralBrain();
        }, 1200);
      }
    },

    getProfile() { return { ...profile }; },
    getDisplayName,
    getMorningGreetingText() { return formatMorningGreeting(); },
    speakWarm,
    stopSpeaking,

    maybeShowWelcome(ctx) {
      latestCtx = ctx || latestCtx;
      if (!profile.onboarded) openWelcomeOverlay(latestCtx);
    },

    openWelcomeOverlay(ctx) { openWelcomeOverlay(ctx || latestCtx); },
    openTalkSheet(ctx, autoListen = true) { openTalkSheet(ctx || latestCtx, autoListen); },
    closeTalkSheet() { closeTalkSheet(false); },
    renderProfileCard,
    bindProfileCard
  };
})();

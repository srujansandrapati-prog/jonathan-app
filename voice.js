/* ============================================================
   JONATHAN — v2.4:
   1) TWO CURATED VOICE PERSONAS:
      - Manly, Divine & Smooth
      - Female, Smooth & Lovely
   2) FIRST-TIME WELCOME SCREEN & ON-DEVICE PROFILE
   3) FLOATING MIC + INTERACTIVE VOICE & TEXT TASK EXECUTION
      (Create/Delete/Check-off Slots, Add/Answer Prayers,
       Log Diary Entries, Start/Stop Timers & Focus Mode,
       Stories, Mood Verses & Music Control — 100% On-Device)
   ============================================================ */
(function () {
  window.JonathanModules = window.JonathanModules || {};

  const PROFILE_KEY = 'jonathan_profile_v1';
  const CHECKS_KEY = 'jonathan_slot_checks_v1';
  const PRAYERS_KEY = 'jonathan_prayers_v1';
  const ACTIVE_TIMER_KEY = 'jonathan_active_timer_v1';
  const FOCUS_CD_KEY = 'jonathan_focus_countdown_v1';

  const DEFAULT_MORNING_GREETING =
    'Good morning {name}. God loves you so much. Get up and praise Him for another day.';

  const VOICE_PERSONAS = {
    manly_divine: {
      id: 'manly_divine',
      icon: '🎙️',
      title: 'Manly, Divine & Smooth',
      desc: 'Deep, calm & reassuring voice',
      rate: 0.87,
      pitch: 0.84
    },
    female_lovely: {
      id: 'female_lovely',
      icon: '🌸',
      title: 'Female, Smooth & Lovely',
      desc: 'Warm, gentle & uplifting voice',
      rate: 0.92,
      pitch: 1.07
    }
  };

  const VOICE_STYLES = `
    /* Floating Mic FAB (mounted outside #app so it works on every tab) */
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

    .mic-fab:active {
      transform: scale(0.93);
    }

    body.has-audio-dock .mic-fab {
      bottom: calc(var(--nav-height) + 104px + env(safe-area-inset-bottom));
    }

    @media (min-width: 768px) {
      .mic-fab {
        right: 24px;
        bottom: 24px;
      }
      body.has-audio-dock .mic-fab {
        bottom: 118px;
      }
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

    .voice-persona-icon {
      font-size: 1.35rem;
      line-height: 1;
    }

    .voice-persona-title {
      font-size: 0.84rem;
      font-weight: 700;
      color: var(--primary);
      line-height: 1.25;
    }

    .voice-persona-desc {
      font-size: 0.72rem;
      color: var(--text-muted);
      line-height: 1.3;
    }

    .voice-match-hint {
      font-size: 0.74rem;
      color: var(--text-muted);
      margin-top: 6px;
    }

    .voice-advanced-box {
      margin-top: 10px;
      border: 1px dashed var(--border);
      border-radius: 10px;
      padding: 9px 11px;
      background: var(--surface-soft);
    }

    .voice-advanced-box summary {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--primary);
      cursor: pointer;
    }

    .voice-advanced-inner {
      margin-top: 10px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    /* First-Time Welcome Onboarding Overlay */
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

    .welcome-overlay.open {
      display: flex;
    }

    .welcome-card {
      width: 100%;
      max-width: 450px;
      margin: auto;
      background: #ffffff;
      color: var(--text);
      border-radius: 20px;
      padding: 24px 20px;
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.35);
    }

    .welcome-emblem {
      width: 58px;
      height: 58px;
      border-radius: 16px;
      background: linear-gradient(135deg, #1e3a8a, #2563eb);
      color: #ffffff;
      font-size: 1.7rem;
      font-weight: 700;
      display: grid;
      place-items: center;
      margin: 0 auto 12px;
      box-shadow: 0 6px 16px rgba(37, 99, 235, 0.28);
    }

    .welcome-title {
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--primary);
      text-align: center;
      margin-bottom: 4px;
    }

    .welcome-sub {
      font-size: 0.88rem;
      color: var(--text-muted);
      text-align: center;
      margin-bottom: 18px;
    }

    .welcome-skip-btn {
      display: block;
      width: 100%;
      text-align: center;
      margin-top: 10px;
      padding: 8px;
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--text-muted);
    }

    /* Interactive Voice Companion Sheet ("Talk to Jonathan") */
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

    .talk-overlay.open {
      display: flex;
    }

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
      .talk-overlay {
        align-items: center;
        padding: 20px;
      }
      .talk-sheet {
        border-radius: 20px;
        max-height: 82vh;
      }
    }

    .talk-header {
      background: linear-gradient(135deg, #172554, #1e3a8a);
      color: #ffffff;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-shrink: 0;
    }

    .talk-header-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .talk-avatar {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.16);
      display: grid;
      place-items: center;
      font-weight: 700;
      font-size: 1rem;
      flex-shrink: 0;
    }

    .talk-title {
      font-size: 0.98rem;
      font-weight: 700;
      line-height: 1.2;
    }

    .talk-status {
      font-size: 0.74rem;
      color: #bfdbfe;
    }

    .talk-close-btn {
      padding: 6px 10px;
      border-radius: 9px;
      background: rgba(255, 255, 255, 0.15);
      color: #ffffff;
      font-size: 0.82rem;
      font-weight: 600;
    }

    /* Conversation Feed */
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
      line-height: 1.5;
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

    .talk-bubble-title {
      font-weight: 700;
      color: var(--primary);
      margin-bottom: 4px;
      font-family: Georgia, "Times New Roman", serif;
    }

    .talk-bubble-ref {
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--accent);
      margin-top: 6px;
    }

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

    /* Quick Prompt Chips */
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

    .talk-chip.highlight {
      background: #fef9c3;
      border-color: #facc15;
      color: #854d0e;
    }

    .talk-chip.danger {
      background: var(--danger-bg);
      border-color: #fca5a5;
      color: var(--danger);
    }

    /* Mic Dock & Text Input */
    .talk-controls {
      background: #ffffff;
      padding: 10px 14px 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }

    .talk-mic-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      width: 100%;
    }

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

    .talk-mic-btn.listening {
      background: linear-gradient(135deg, #dc2626, #ef4444);
      animation: micPulse 1.15s infinite;
    }

    .talk-mic-btn.speaking {
      background: linear-gradient(135deg, #15803d, #22c55e);
    }

    @keyframes micPulse {
      0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.55); }
      70% { box-shadow: 0 0 0 18px rgba(239, 68, 68, 0); }
      100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
    }

    .talk-mini-action {
      padding: 8px 12px;
      border-radius: 10px;
      background: var(--surface-soft);
      color: var(--primary);
      font-size: 0.8rem;
      font-weight: 600;
    }

    .talk-mini-action.danger {
      background: var(--danger-bg);
      color: var(--danger);
    }

    .talk-text-form {
      display: flex;
      gap: 8px;
      width: 100%;
    }

    .talk-text-input {
      flex: 1;
      padding: 9px 12px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--surface-soft);
      font-size: 0.88rem;
    }

    .talk-text-input:focus {
      outline: none;
      border-color: var(--accent);
      background: #ffffff;
    }

    .voice-range-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
  `;

  function injectStyles() {
    if (document.getElementById('jonathan-voice-styles')) return;
    const style = document.createElement('style');
    style.id = 'jonathan-voice-styles';
    style.textContent = VOICE_STYLES;
    document.head.appendChild(style);
  }

  /* ============================================================
     1. LOCAL PROFILE & TWO-PERSONA SMOOTH VOICE ENGINE
     ============================================================ */
  function readProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const persona =
        parsed.voicePersona === 'female_lovely' ? 'female_lovely' : 'manly_divine';
      const pDef = VOICE_PERSONAS[persona];
      return {
        name: typeof parsed.name === 'string' ? parsed.name : '',
        voicePersona: persona,
        voiceURI: typeof parsed.voiceURI === 'string' ? parsed.voiceURI : '',
        rate: Number(parsed.rate) || pDef.rate,
        pitch: Number(parsed.pitch) || pDef.pitch,
        morningGreeting:
          typeof parsed.morningGreeting === 'string' && parsed.morningGreeting.trim()
            ? parsed.morningGreeting
            : DEFAULT_MORNING_GREETING,
        onboarded: Boolean(parsed.onboarded)
      };
    } catch (_) {
      return {
        name: '',
        voicePersona: 'manly_divine',
        voiceURI: '',
        rate: VOICE_PERSONAS.manly_divine.rate,
        pitch: VOICE_PERSONAS.manly_divine.pitch,
        morningGreeting: DEFAULT_MORNING_GREETING,
        onboarded: false
      };
    }
  }

  function writeProfile(next) {
    profile = { ...profile, ...next };
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch (_) {}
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
    /google.*(uk|us|india|australian).*male/i,
    /en[-_](us|gb|in|au)[-_]x[-_](iom|tpd|iol|gbd|gbb|rjs|ene|end|aub|aud)\b/i,
    /\b(daniel|guy|andrew|brian|christopher|arthur|george|matthew|aaron|rishi|oliver|ryan|thomas|alex|david|mark|james|liam|eric|roger|steffan|male)\b/i
  ];

  const FEMALE_VOICE_RX = [
    /google.*(uk|us|india|australian).*female/i,
    /en[-_](us|gb|in|au)[-_]x[-_](sfg|iob|tpc|iog|gba|gbg|gbc|ena|enc|aua|auc)\b/i,
    /\b(samantha|ava|aria|jenny|emma|sonia|libby|karen|moira|tessa|veena|neerja|allison|victoria|kate|serena|susan|zira|hazel|heather|claire|michelle|ana|natasha|female)\b/i
  ];

  function matchesAny(text, regexList) {
    return regexList.some((rx) => rx.test(text));
  }

  function pickVoiceForPersona(personaId, preferredURI) {
    const voices = loadVoicesList();
    if (!voices.length) return null;

    if (preferredURI) {
      const exact = voices.find((v) => v.voiceURI === preferredURI);
      if (exact) return exact;
    }

    const english = voices.filter((v) => /^en/i.test(v.lang || ''));
    const pool = english.length ? english : voices;
    const isFemale = personaId === 'female_lovely';
    const targetRx = isFemale ? FEMALE_VOICE_RX : MALE_VOICE_RX;
    const oppositeRx = isFemale ? MALE_VOICE_RX : FEMALE_VOICE_RX;

    // 1. Prefer high-quality natural/local voices matching the requested gender persona
    for (const rx of targetRx) {
      const hit = pool.find((v) => {
        const desc = `${v.name} ${v.voiceURI} ${v.lang}`;
        return rx.test(desc) && !matchesAny(desc, oppositeRx);
      });
      if (hit) return hit;
    }

    // 2. Fallback: pick an English voice that is at least not explicitly the opposite gender
    const neutral = pool.find((v) => !matchesAny(`${v.name} ${v.voiceURI}`, oppositeRx));
    return neutral || pool[0] || voices[0];
  }

  function describeMatchedVoice(personaId, preferredURI) {
    const v = pickVoiceForPersona(personaId, preferredURI);
    const pDef = VOICE_PERSONAS[personaId] || VOICE_PERSONAS.manly_divine;
    if (!v) return `${pDef.title} (using device default tone)`;
    return `Matched voice: ${v.name} (${v.lang || 'en'})`;
  }

  function getSortedVoiceOptions() {
    const voices = loadVoicesList();
    const eng = voices.filter((v) => /^en/i.test(v.lang || ''));
    const other = voices.filter((v) => !/^en/i.test(v.lang || ''));
    return [...eng, ...other];
  }

  function buildVoiceOptionsHtml(selectedURI, escapeHtml) {
    const sorted = getSortedVoiceOptions();
    const autoOpt = `<option value="" ${!selectedURI ? 'selected' : ''}>✨ Auto-Match Selected Persona</option>`;
    const opts = sorted
      .slice(0, 45)
      .map((v) => {
        const label = `${v.name} (${v.lang || 'default'})`;
        return `<option value="${escapeHtml(v.voiceURI)}" ${selectedURI === v.voiceURI ? 'selected' : ''}>${escapeHtml(label)}</option>`;
      })
      .join('');
    return autoOpt + opts;
  }

  function refreshAnyOpenVoiceSelects() {
    if (!latestCtx) return;
    document.querySelectorAll('[data-voice-select]').forEach((sel) => {
      const curVal = sel.value || sel.dataset.selectedUri || profile.voiceURI || '';
      sel.innerHTML = buildVoiceOptionsHtml(curVal, latestCtx.escapeHtml);
      sel.value = curVal;
    });
    document.querySelectorAll('[data-voice-match-hint]').forEach((el) => {
      const persona = el.dataset.personaId || profile.voicePersona;
      const uri = el.dataset.voiceUri || '';
      el.textContent = describeMatchedVoice(persona, uri);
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
    return trimmed || 'friend';
  }

  function formatMorningGreeting(customName, customTemplate) {
    const name = (customName !== undefined ? customName : profile.name || '').trim() || 'friend';
    const tpl =
      (customTemplate !== undefined ? customTemplate : profile.morningGreeting || '').trim() ||
      DEFAULT_MORNING_GREETING;
    if (/\{name\}/i.test(tpl)) {
      return tpl.replace(/\{name\}/gi, name);
    }
    return tpl;
  }

  function splitForSpeech(text) {
    const clean = String(text || '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return [];
    if (clean.length <= 180) return [clean];

    const sentences = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [clean];
    const chunks = [];
    let buf = '';
    for (const rawS of sentences) {
      const s = rawS.trim();
      if (!s) continue;
      if ((buf + ' ' + s).trim().length > 190 && buf) {
        chunks.push(buf.trim());
        buf = s;
      } else {
        buf = (buf + ' ' + s).trim();
      }
    }
    if (buf) chunks.push(buf.trim());
    return chunks;
  }

  function stopSpeaking() {
    speakSessionToken += 1;
    isCurrentlySpeaking = false;
    try {
      if (window.Capacitor?.Plugins?.TextToSpeech?.stop) {
        window.Capacitor.Plugins.TextToSpeech.stop().catch(() => {});
      }
    } catch (_) {}
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
    syncTalkControlsUI();
  }

  function speakWarm(text, opts = {}) {
    stopSpeaking();
    const myToken = speakSessionToken;
    const chunks = splitForSpeech(text);
    if (!chunks.length) {
      if (typeof opts.onEnd === 'function') opts.onEnd();
      return;
    }

    const personaId = opts.voicePersona || profile.voicePersona || 'manly_divine';
    const pDef = VOICE_PERSONAS[personaId] || VOICE_PERSONAS.manly_divine;
    const rate = Number(opts.rate ?? profile.rate ?? pDef.rate) || pDef.rate;
    const pitch = Number(opts.pitch ?? profile.pitch ?? pDef.pitch) || pDef.pitch;
    const voiceURI = opts.voiceURI !== undefined ? opts.voiceURI : profile.voiceURI;

    // Native Capacitor TextToSpeech path (Phase 3 Android)
    if (window.Capacitor?.Plugins?.TextToSpeech?.speak) {
      isCurrentlySpeaking = true;
      syncTalkControlsUI();
      if (typeof opts.onStart === 'function') opts.onStart();
      window.Capacitor.Plugins.TextToSpeech.speak({
        text: chunks.join(' '),
        lang: 'en-US',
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

    const chosenVoice = pickVoiceForPersona(personaId, voiceURI);
    isCurrentlySpeaking = true;
    syncTalkControlsUI();
    if (typeof opts.onStart === 'function') opts.onStart();

    let idx = 0;
    function speakNextChunk() {
      if (myToken !== speakSessionToken) return;
      if (idx >= chunks.length) {
        isCurrentlySpeaking = false;
        syncTalkControlsUI();
        if (typeof opts.onEnd === 'function') opts.onEnd();
        return;
      }

      try {
        const utter = new SpeechSynthesisUtterance(chunks[idx]);
        if (chosenVoice) {
          utter.voice = chosenVoice;
          utter.lang = chosenVoice.lang || 'en-US';
        } else {
          utter.lang = 'en-US';
        }
        utter.rate = rate;
        utter.pitch = pitch;
        utter.onend = () => {
          if (myToken !== speakSessionToken) return;
          idx += 1;
          speakNextChunk();
        };
        utter.onerror = () => {
          if (myToken !== speakSessionToken) return;
          isCurrentlySpeaking = false;
          syncTalkControlsUI();
          if (typeof opts.onError === 'function') opts.onError();
        };
        window.speechSynthesis.speak(utter);
      } catch (_) {
        isCurrentlySpeaking = false;
        syncTalkControlsUI();
        if (typeof opts.onError === 'function') opts.onError();
      }
    }

    speakNextChunk();
  }

  function renderPersonaCardsHtml(selectedId) {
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
                <span class="voice-persona-title">${p.title}</span>
                <span class="voice-persona-desc">${p.desc}</span>
              </button>
            `
          )
          .join('')}
      </div>
    `;
  }

  /* ============================================================
     2. FIRST-TIME WELCOME SCREEN (WITH 2 VOICE PERSONAS)
     ============================================================ */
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

    let chosenPersona = profile.voicePersona || 'manly_divine';
    const esc = ctx.escapeHtml;

    welcomeEl.innerHTML = `
      <form id="welcome-setup-form" class="welcome-card">
        <div class="welcome-emblem">J</div>
        <h1 class="welcome-title">Welcome to Jonathan</h1>
        <p class="welcome-sub">
          Your personal, offline daily companion. Everything stays privately on your phone—no sign-in needed.
        </p>

        <div class="form-group">
          <label class="form-label" for="welcome-name-input">What should Jonathan call you? *</label>
          <input
            id="welcome-name-input"
            class="form-input"
            type="text"
            required
            placeholder="Enter your name..."
            value="${esc(profile.name)}"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Choose Jonathan's Voice Style</label>
          ${renderPersonaCardsHtml(chosenPersona)}
          <div
            class="voice-match-hint"
            id="welcome-voice-hint"
            data-voice-match-hint
            data-persona-id="${esc(chosenPersona)}"
            data-voice-uri=""
          >
            ${esc(describeMatchedVoice(chosenPersona, ''))}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="welcome-greeting-input">Morning Alarm Greeting</label>
          <textarea
            id="welcome-greeting-input"
            class="form-textarea"
            style="min-height:76px;"
          >${esc(profile.morningGreeting)}</textarea>
          <div class="muted" style="font-size:0.75rem;margin-top:4px;">
            Use <code>{name}</code> wherever you want Jonathan to say your name.
          </div>
        </div>

        <div class="btn-row" style="margin-top:8px;">
          <button type="button" id="btn-welcome-test-voice" class="btn btn-soft" style="flex:1;">
            🔊 Test Selected Voice
          </button>
        </div>

        <div class="btn-row" style="margin-top:10px;">
          <button type="submit" class="btn btn-primary" style="width:100%;padding:12px;">
            Start with Jonathan →
          </button>
        </div>

        <button type="button" id="btn-welcome-skip" class="welcome-skip-btn">
          Skip for now (set later in More)
        </button>
      </form>
    `;

    welcomeEl.classList.add('open');
    document.body.style.overflow = 'hidden';

    const nameInput = welcomeEl.querySelector('#welcome-name-input');
    const greetInput = welcomeEl.querySelector('#welcome-greeting-input');
    const hintEl = welcomeEl.querySelector('#welcome-voice-hint');

    welcomeEl.querySelectorAll('[data-pick-voice-persona]').forEach((card) => {
      card.addEventListener('click', () => {
        chosenPersona = card.dataset.pickVoicePersona;
        welcomeEl.querySelectorAll('[data-pick-voice-persona]').forEach((c) => {
          c.classList.toggle('selected', c.dataset.pickVoicePersona === chosenPersona);
        });
        if (hintEl) {
          hintEl.dataset.personaId = chosenPersona;
          hintEl.textContent = describeMatchedVoice(chosenPersona, '');
        }
        const pDef = VOICE_PERSONAS[chosenPersona];
        const sample = formatMorningGreeting(nameInput.value, greetInput.value);
        speakWarm(sample, {
          voicePersona: chosenPersona,
          voiceURI: '',
          rate: pDef.rate,
          pitch: pDef.pitch
        });
      });
    });

    welcomeEl.querySelector('#btn-welcome-test-voice').addEventListener('click', () => {
      const pDef = VOICE_PERSONAS[chosenPersona] || VOICE_PERSONAS.manly_divine;
      const sample = formatMorningGreeting(nameInput.value, greetInput.value);
      speakWarm(sample, {
        voicePersona: chosenPersona,
        voiceURI: '',
        rate: pDef.rate,
        pitch: pDef.pitch
      });
    });

    welcomeEl.querySelector('#btn-welcome-skip').addEventListener('click', () => {
      writeProfile({ onboarded: true });
      closeWelcomeOverlay();
      ctx.rerender();
    });

    welcomeEl.querySelector('#welcome-setup-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const enteredName = (nameInput.value || '').trim();
      if (!enteredName) {
        ctx.showToast('Please enter your name.');
        nameInput.focus();
        return;
      }
      const pDef = VOICE_PERSONAS[chosenPersona] || VOICE_PERSONAS.manly_divine;
      writeProfile({
        name: enteredName,
        voicePersona: chosenPersona,
        voiceURI: '',
        rate: pDef.rate,
        pitch: pDef.pitch,
        morningGreeting: (greetInput.value || '').trim() || DEFAULT_MORNING_GREETING,
        onboarded: true
      });
      closeWelcomeOverlay();
      ctx.rerender();
      ctx.showToast(`Welcome, ${enteredName}!`);
      speakWarm(
        `Welcome ${enteredName}. I am Jonathan, your daily companion. Tap the microphone anytime to talk or ask me to create slots, add prayers, or start your timer.`
      );
    });
  }

  /* ============================================================
     3. NATURAL-LANGUAGE TASK PARSERS (SLOTS, PRAYERS, DIARY, TIMERS)
     ============================================================ */
  const ALL_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const DAY_WORD_MAP = {
    sunday: 'Sun', sun: 'Sun',
    monday: 'Mon', mon: 'Mon',
    tuesday: 'Tue', tue: 'Tue', tues: 'Tue',
    wednesday: 'Wed', wed: 'Wed',
    thursday: 'Thu', thu: 'Thu', thur: 'Thu', thurs: 'Thu',
    friday: 'Fri', fri: 'Fri',
    saturday: 'Sat', sat: 'Sat'
  };

  function toLocalDateStr(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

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
    if (mer === 'pm') {
      if (h < 12) h += 12;
    } else if (mer === 'am') {
      if (h === 12) h = 0;
    }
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

    const hOnly = text.match(/\b(?:for\s+)?(\d+(?:\.\d+)?)\s*(?:hours?|hrs?)\b/i);
    if (hOnly) return Math.round(Number(hOnly[1]) * 60);

    const mOnly = text.match(/\b(?:for\s+)?(\d+)\s*(?:minutes?|mins?|min)\b/i);
    if (mOnly) return Number(mOnly[1]);

    return 0;
  }

  function parseSlotCommand(rawText) {
    let working = String(rawText || '').trim();
    const lower = working.toLowerCase();

    // 1. Detect feature flags
    const flags = {
      alarm: /\b(with\s+(an?\s+)?alarm|alarm\s+challenge|wake\s*up\s+alarm|set\s+(an?\s+)?alarm)\b/i.test(lower),
      diary: /\b(with\s+(a\s+)?diary|prayer\s+diary|bible\s+diary|diary\s+form)\b/i.test(lower),
      timer: /\b(with\s+(a\s+)?timer|session\s+timer|study\s+timer|stopwatch)\b/i.test(lower)
    };

    const alarmConfig = { challenge: 'math', difficulty: 'medium' };
    if (/\bverse\s+challenge\b|\btype\s+(a\s+)?verse\b/i.test(lower)) alarmConfig.challenge = 'verse';
    else if (/\bshake\s+(phone|challenge)\b/i.test(lower)) alarmConfig.challenge = 'shake';
    if (/\beasy\b/i.test(lower)) alarmConfig.difficulty = 'easy';
    else if (/\bhard\b/i.test(lower)) alarmConfig.difficulty = 'hard';

    // 2. Detect repeat days
    let repeatDays = [...ALL_WEEKDAYS];
    if (/\bweekdays?\b/i.test(lower)) {
      repeatDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    } else if (/\bweekends?\b/i.test(lower)) {
      repeatDays = ['Sat', 'Sun'];
    } else if (/\b(every\s*day|daily|all\s+days)\b/i.test(lower)) {
      repeatDays = [...ALL_WEEKDAYS];
    } else if (/\btoday\s+only\b|\bfor\s+today\b/i.test(lower)) {
      repeatDays = [ALL_WEEKDAYS[new Date().getDay()]];
    } else {
      const foundDays = new Set();
      const dayRx = /\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tue|tues|wed|thu|thur|thurs|fri|sat)\b/gi;
      let dm;
      while ((dm = dayRx.exec(lower)) !== null) {
        const mapped = DAY_WORD_MAP[dm[1].toLowerCase()];
        if (mapped) foundDays.add(mapped);
      }
      if (foundDays.size > 0) {
        repeatDays = ALL_WEEKDAYS.filter((d) => foundDays.has(d));
      }
    }

    // 3. Detect time range or single start time
    let startTime = '';
    let endTime = '';
    let matchedTimeSpan = '';

    // Range pattern: "from 7 am to 9 am" / "at 7:30 to 9:00 pm" / "7am - 8:30am"
    const rangeRx = /\b(?:from|at)?\s*(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?\s*(?:to|until|till|-|–)\s*(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?\b/i;
    const rangeMatch = working.match(rangeRx);

    if (rangeMatch && (rangeMatch[3] || rangeMatch[6] || rangeMatch[2] || rangeMatch[5] || /\b(from|at)\b/i.test(rangeMatch[0]))) {
      let m1 = rangeMatch[3] || '';
      let m2 = rangeMatch[6] || '';
      if (!m1 && m2) {
        // Infer start meridiem from end meridiem when sensible (e.g., "7 to 9 pm" -> 7pm to 9pm)
        const h1 = Number(rangeMatch[1]);
        const h2 = Number(rangeMatch[4]);
        m1 = h1 <= h2 || h1 === 12 ? m2 : (m2.toLowerCase().startsWith('p') ? 'am' : 'pm');
      } else if (m1 && !m2) {
        m2 = m1;
      }
      startTime = convertTo24h(rangeMatch[1], rangeMatch[2], m1);
      endTime = convertTo24h(rangeMatch[4], rangeMatch[5], m2);
      matchedTimeSpan = rangeMatch[0];
    } else {
      const singleRx = /\b(?:at|from)?\s*(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)\b|\b(?:at|from)\s*(\d{1,2}):(\d{2})\b/i;
      const singleMatch = working.match(singleRx);
      if (singleMatch) {
        if (singleMatch[1]) {
          startTime = convertTo24h(singleMatch[1], singleMatch[2], singleMatch[3]);
        } else if (singleMatch[4]) {
          startTime = convertTo24h(singleMatch[4], singleMatch[5], '');
        }
        matchedTimeSpan = singleMatch[0];
      }
    }

    // Check for duration ("for 45 minutes" / "for 1 hour")
    const durMins = extractDurationMinutes(working);
    if (startTime && !endTime && durMins > 0 && durMins <= 600) {
      endTime = addMinutesToTime24(startTime, durMins);
    }

    // Default start time if none provided: next whole hour (or 07:00)
    let usedDefaultTime = false;
    if (!startTime) {
      const now = new Date();
      const nextHour = (now.getHours() + 1) % 24;
      startTime = `${pad2(nextHour)}:00`;
      usedDefaultTime = true;
    }

    // 4. Clean up the slot name by stripping command verbs, time phrases, days, and feature flags
    let nameStr = working;
    if (matchedTimeSpan) {
      nameStr = nameStr.replace(matchedTimeSpan, ' ');
    }
    nameStr = nameStr
      .replace(/^(?:please\s+)?(?:can\s+you\s+)?(?:create|add|make|schedule|set|put|new)\s+(?:a\s+|an\s+|me\s+a\s+|new\s+)?(?:new\s+)?(?:daily\s+)?(?:slot|task|routine|reminder|alarm|session)?\s*(?:called|named|for|of|titled)?\s*/i, '')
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
      // Title-case first letter cleanly
      nameStr = nameStr.charAt(0).toUpperCase() + nameStr.slice(1);
    }

    // Helpful automatic flag hints when clearly implied by name
    if (/^wake\s*up\b/i.test(nameStr)) flags.alarm = true;

    return {
      name: nameStr,
      startTime,
      endTime,
      repeatDays,
      flags,
      alarmConfig,
      usedDefaultTime
    };
  }

  function findBestMatchingSlot(queryText, slots) {
    if (!Array.isArray(slots) || !slots.length) return null;
    const q = String(queryText || '').toLowerCase().trim();
    if (!q) return null;

    // 1. Exact substring match (longest slot name wins)
    const sortedByNameLen = [...slots].sort((a, b) => (b.name || '').length - (a.name || '').length);
    for (const s of sortedByNameLen) {
      const sName = (s.name || '').toLowerCase().trim();
      if (sName && (q.includes(sName) || sName.includes(q))) {
        return s;
      }
    }

    // 2. Word-overlap fallback
    const stopWords = new Set(['the', 'my', 'slot', 'task', 'routine', 'mark', 'check', 'off', 'done', 'finished', 'completed', 'complete', 'delete', 'remove', 'start', 'timer', 'countdown', 'pomodoro', 'focus', 'mode', 'for', 'a', 'an', 'i', 'did', 'uncheck', 'undo', 'minutes', 'minute', 'min', 'mins', 'hour', 'hours']);
    const qWords = q
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !stopWords.has(w));
    if (!qWords.length) return null;

    let best = null;
    let bestScore = 0;
    for (const s of slots) {
      const sName = (s.name || '').toLowerCase();
      let score = 0;
      for (const w of qWords) {
        if (sName.includes(w)) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        best = s;
      }
    }
    return bestScore > 0 ? best : null;
  }

  function inferPrayerCategory(text) {
    const s = String(text || '').toLowerCase();
    if (/\b(mom|dad|mother|father|parents|brother|sister|family|home|cousin|grandma|grandpa)\b/.test(s)) return 'Family';
    if (/\b(exam|gate|ese|ies|tspsc|study|studies|college|job|interview|result|rank|career|test)\b/.test(s)) return 'Study / Exam';
    if (/\b(health|heal|healing|sick|fever|hospital|recovery|pain|strength|body)\b/.test(s)) return 'Health';
    if (/\b(thank|grateful|gratitude|praise|blessing|blessed)\b/.test(s)) return 'Gratitude';
    return 'Personal';
  }

  function readChecksMap() {
    try {
      const raw = localStorage.getItem(CHECKS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function readPrayersList() {
    try {
      const raw = localStorage.getItem(PRAYERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  /* ============================================================
     4. FLOATING MIC BUTTON & INTERACTIVE VOICE COMPANION SHEET
     ============================================================ */
  const talkState = {
    isOpen: false,
    isListening: false,
    interimText: '',
    pendingAction: null, // null | 'offer_story' | 'after_story' | 'confirm_delete_slot'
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
    if (talkState.fabEl && document.body.contains(talkState.fabEl)) {
      return talkState.fabEl;
    }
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
    if (talkState.overlayEl && document.body.contains(talkState.overlayEl)) {
      return talkState.overlayEl;
    }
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

    if (statusEl) {
      if (talkState.isListening) statusEl.textContent = 'Listening... speak now';
      else if (isCurrentlySpeaking) statusEl.textContent = 'Speaking...';
      else statusEl.textContent = 'Tap the mic or type a task below';
    }
    if (micBtn) {
      micBtn.classList.toggle('listening', talkState.isListening);
      micBtn.classList.toggle('speaking', !talkState.isListening && isCurrentlySpeaking);
      micBtn.textContent = talkState.isListening ? '⏹' : '🎙️';
    }
    if (stopSpeakBtn) {
      stopSpeakBtn.style.display = isCurrentlySpeaking ? 'inline-flex' : 'none';
    }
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
      sender,
      text,
      title: extra.title || '',
      reference: extra.reference || '',
      badge: extra.badge || ''
    });
    if (talkState.messages.length > 26) {
      talkState.messages = talkState.messages.slice(-26);
    }
    renderTalkFeedAndChips();
  }

  function renderTalkFeedAndChips() {
    if (!talkState.isOpen || !talkState.overlayEl || !latestCtx) return;
    const esc = latestCtx.escapeHtml;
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
      const chips =
        talkState.pendingAction === 'confirm_delete_slot'
          ? [
              { label: '🗑️ Yes, delete it', text: 'Yes, delete it', cls: 'danger' },
              { label: 'Cancel', text: 'No, cancel', cls: '' }
            ]
          : talkState.pendingAction === 'offer_story'
          ? [
              { label: '✅ Yes, tell me a story', text: 'Yes', cls: 'highlight' },
              { label: '✨ Give me a verse instead', text: 'Give me a verse instead', cls: '' },
              { label: 'No thanks', text: 'No thanks', cls: '' }
            ]
          : talkState.pendingAction === 'after_story'
          ? [
              { label: '🎲 Another story', text: 'Tell me another story', cls: 'highlight' },
              { label: '✨ Give me a verse', text: 'Give me a Bible verse', cls: '' },
              { label: '📅 What is next?', text: 'What is next on my schedule?', cls: '' }
            ]
          : [
              { label: '➕ Create Study slot 7–9 AM', text: 'Create a slot for Study from 7 AM to 9 AM with timer', cls: 'highlight' },
              { label: "⚡ I'm bored", text: "Hey Jonathan, I'm bored", cls: '' },
              { label: '🙏 Add prayer', text: 'Add prayer for focus and peace in my exams', cls: '' },
              { label: '🍅 25m Focus', text: 'Start a 25 minute countdown', cls: '' },
              { label: "📅 What's next?", text: 'What is next on my schedule?', cls: '' },
              { label: '🌊 I feel anxious', text: 'I feel anxious', cls: '' }
            ];

      chipsRow.innerHTML = chips
        .map(
          (c) => `<button type="button" class="talk-chip ${c.cls}" data-talk-chip="${esc(c.text)}">${c.label}</button>`
        )
        .join('');

      chipsRow.querySelectorAll('[data-talk-chip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          handleUserUtterance(btn.dataset.talkChip, latestCtx);
        });
      });
    }
    syncTalkControlsUI();
  }

  function startListening() {
    if (!talkState.isOpen) return;
    const SpeechRec = getSpeechRecognitionCtor();
    if (!SpeechRec) {
      if (latestCtx) {
        latestCtx.showToast('Voice input is not supported in this browser — type below instead.');
      }
      return;
    }

    stopSpeaking();
    stopListening();

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      talkState.recognition = rec;

      let finalCaptured = '';

      rec.onstart = () => {
        talkState.isListening = true;
        talkState.interimText = '';
        syncTalkControlsUI();
      };

      rec.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) finalCaptured += transcript;
          else interim += transcript;
        }
        talkState.interimText = (finalCaptured + ' ' + interim).trim();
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
        const spoken = (finalCaptured || talkState.interimText || '').trim();
        talkState.isListening = false;
        talkState.interimText = '';
        talkState.recognition = null;
        syncTalkControlsUI();

        if (spoken && talkState.isOpen) {
          handleUserUtterance(spoken, latestCtx);
        }
      };

      rec.start();
    } catch (_) {
      talkState.isListening = false;
      syncTalkControlsUI();
    }
  }

  /* ---------- Non-Repeating Pickers & Schedule Reader ---------- */
  async function pickNonRepeatingRecord(storeName, moodFilter, ctx) {
    const all = await ctx.db.getAll(storeName);
    if (!all || !all.length) return null;

    let pool =
      moodFilter && moodFilter !== 'all'
        ? all.filter((item) => Array.isArray(item.moodTags) && item.moodTags.includes(moodFilter))
        : all;
    if (!pool.length) pool = all;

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

  function getTodayScheduleSummary(ctx) {
    const todayKey = ALL_WEEKDAYS[new Date().getDay()];
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();

    const todays = (ctx.slots || []).filter(
      (s) => Array.isArray(s.repeatDays) && s.repeatDays.includes(todayKey)
    );
    if (!todays.length) {
      return 'You have no slots scheduled for today yet. Try saying "Create a slot for Study at 7 AM to 9 AM with timer".';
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
    if (current) {
      parts.push(`Right now is ${current.name} (started at ${formatTime12hSimple(current.startTime)}).`);
    }
    if (upcoming.length > 0) {
      const nextTwo = upcoming
        .slice(0, 2)
        .map((s) => `${s.name} at ${formatTime12hSimple(s.startTime)}`)
        .join(', and then ');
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
     5. INTERACTIVE CONVERSATION & AUTOMATIC TASK EXECUTION BRAIN
     ============================================================ */
  async function handleUserUtterance(rawText, ctx) {
    const cleanRaw = String(rawText || '').trim();
    if (!cleanRaw || !ctx) return;

    stopListening();
    stopSpeaking();
    appendTalkMessage('user', cleanRaw);

    const name = getDisplayName();
    const stripped = cleanRaw
      .toLowerCase()
      .replace(/^(hey|hi|hello|ok|okay)\s+jonathan[,!.\s]*/i, '')
      .replace(/^jonathan[,!.\s]*/i, '')
      .trim();

    // Clean original-case version without "Hey Jonathan" prefix (preserves capitalization for slot/prayer/diary titles)
    const cleanBody = cleanRaw
      .replace(/^(hey|hi|hello|ok|okay)\s+jonathan[,!.\s]*/i, '')
      .replace(/^jonathan[,!.\s]*/i, '')
      .trim();

    // 0. Bare greeting
    if (!stripped || /^(hey|hi|hello|good afternoon|good evening)$/i.test(stripped)) {
      talkState.pendingAction = null;
      talkState.pendingPayload = null;
      jonathanReply(
        `Hi ${name}! I'm listening. Ask me to create a slot, mark a task done, add a prayer, start a focus timer, or say "I'm bored" for a Bible story.`,
        `Hi ${name}! I am listening. How can I help you today?`,
        { autoListenAfter: true }
      );
      return;
    }

    // 1. Stop / Quiet command
    if (/\b(stop talking|stop reading|be quiet|silence|shut up|mute)\b/i.test(stripped) || stripped === 'stop') {
      talkState.pendingAction = null;
      talkState.pendingPayload = null;
      stopSpeaking();
      appendTalkMessage('jonathan', `Okay ${name}, I'll stay quiet. Tap the mic whenever you need me.`);
      return;
    }

    // 2. Pending Confirmation: Delete Slot
    if (talkState.pendingAction === 'confirm_delete_slot' && talkState.pendingPayload) {
      const target = talkState.pendingPayload;
      talkState.pendingAction = null;
      talkState.pendingPayload = null;

      if (/\b(yes|yeah|yep|yup|sure|confirm|delete|remove|ok|okay|do it)\b/i.test(stripped)) {
        await ctx.db.delete(ctx.STORES.SLOTS, target.slotId);
        try {
          const atts = await ctx.db.getByIndex(ctx.STORES.SLOT_ATTACHMENTS, 'by_slot', target.slotId);
          for (const att of atts) {
            await ctx.db.delete(ctx.STORES.SLOT_ATTACHMENTS, att.id);
          }
        } catch (_) {}
        await ctx.refreshData();
        ctx.rerender();
        ctx.showToast(`Deleted slot: ${target.slotName}`);
        jonathanReply(
          `Deleted “${target.slotName}” from your schedule.`,
          `Done, ${name}. I have deleted ${target.slotName} from your schedule.`,
          { card: { badge: '🗑️ Slot Deleted' } }
        );
        return;
      }

      jonathanReply(`Cancelled — I kept “${target.slotName}” in your schedule.`);
      return;
    }

    // 3. Pending Confirmation: Offer Bible Story ("I'm bored")
    if (talkState.pendingAction === 'offer_story') {
      if (/\b(verse|scripture|bible verse)\b/i.test(stripped)) {
        talkState.pendingAction = null;
        const verse = await pickNonRepeatingRecord(ctx.STORES.VERSES, 'all', ctx);
        if (verse) {
          const cleanRef = (verse.reference || '').replace(/\s*\(KJV\)/i, '');
          jonathanReply(
            `“${verse.text}”`,
            `Here is a verse for you, ${name}. ${cleanRef}. ${verse.text}`,
            { card: { reference: verse.reference } }
          );
          return;
        }
      }

      if (/\b(yes|yeah|yep|yup|sure|okay|ok|please|go ahead|tell me|story|read it|do it|of course|definitely)\b/i.test(stripped)) {
        talkState.pendingAction = 'after_story';
        const story = await pickNonRepeatingRecord(ctx.STORES.STORIES, 'all', ctx);
        if (!story) {
          jonathanReply(`You don't have any stories saved yet, ${name}. Open the Word tab to load or write your stories.`);
          return;
        }
        const spoken = `${story.title}, from ${story.reference}. ${story.text} ${story.takeaway || ''}`;
        const display = `${story.text}${story.takeaway ? `\n\nTakeaway: ${story.takeaway}` : ''}`;
        jonathanReply(display, spoken, {
          card: { title: story.title, reference: story.reference }
        });
        return;
      }

      if (/\b(no|nope|nah|not now|cancel|never mind|maybe later)\b/i.test(stripped)) {
        talkState.pendingAction = null;
        jonathanReply(`No problem, ${name}. I'm right here whenever you want to talk.`);
        return;
      }

      talkState.pendingAction = null;
    }

    // ============================================================
    // AUTOMATIC TASK EXECUTION ACTIONS
    // ============================================================

    // 4A. Mark Prayer Answered
    if (/\b(mark|set)\b.*\bprayer\b.*\banswered\b/i.test(stripped) || /\bprayer\b.*\b(?:was\s+|is\s+)?answered\b/i.test(stripped)) {
      const prayers = readPrayersList();
      const active = prayers.filter((p) => p.status !== 'answered');
      const queryPart = stripped
        .replace(/\b(mark|set|my|the|prayer|request|as|was|is|answered|god)\b/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      const match =
        active.find((p) => queryPart && (p.title || '').toLowerCase().includes(queryPart)) ||
        (active.length === 1 ? active[0] : null);

      if (match) {
        const updated = prayers.map((p) =>
          p.id === match.id ? { ...p, status: 'answered', answeredDate: toLocalDateStr() } : p
        );
        try { localStorage.setItem(PRAYERS_KEY, JSON.stringify(updated)); } catch (_) {}
        await ctx.refreshData();
        ctx.rerender();
        ctx.showToast(`Answered prayer: ${match.title}`);
        jonathanReply(
          `Praise God! Moved “${match.title}” to your Answered Prayers wall.`,
          `Praise God, ${name}! I have marked your prayer for ${match.title} as answered.`,
          { card: { badge: '✨ Prayer Answered' } }
        );
      } else {
        jonathanReply(
          active.length
            ? `Which active prayer was answered? You currently have: ${active.slice(0, 3).map((p) => p.title).join(', ')}.`
            : `You don't have any active prayers in your list right now, ${name}.`
        );
      }
      return;
    }

    // 4B. Add a Prayer Request (only when NOT explicitly creating a time slot)
    const looksLikePrayerAdd =
      !(/\bslot\b/i.test(stripped)) &&
      !(/\b(?:at|from)\s+\d{1,2}(?::\d{2})?\s*(?:am|pm|a\.m\.|p\.m\.)?/i.test(stripped)) &&
      (/\b(add|new|create|save|log)\s+(?:a\s+|my\s+)?prayer(?:\s+request)?\b/i.test(stripped) ||
        /^pray\s+for\s+.+/i.test(stripped));

    if (looksLikePrayerAdd) {
      let prayerTitle = cleanBody
        .replace(/^(?:please\s+)?(?:add|new|create|save|log)\s+(?:a\s+|my\s+)?prayer(?:\s+request)?\s*(?:for|about|that|:|-)?\s*/i, '')
        .replace(/^pray\s+for\s+/i, '')
        .trim();
      if (!prayerTitle) {
        jonathanReply(`What would you like me to add to your prayer list, ${name}? Try saying "Add prayer for family health".`, null, { autoListenAfter: true });
        return;
      }
      prayerTitle = prayerTitle.charAt(0).toUpperCase() + prayerTitle.slice(1);
      const category = inferPrayerCategory(prayerTitle);
      const prayers = readPrayersList();
      prayers.unshift({
        id: ctx.db.generateId('prayer'),
        title: prayerTitle,
        category,
        notes: '',
        status: 'active',
        prayedCount: 0,
        lastPrayedDate: '',
        createdDate: toLocalDateStr(),
        answeredDate: '',
        testimony: ''
      });
      try { localStorage.setItem(PRAYERS_KEY, JSON.stringify(prayers)); } catch (_) {}
      await ctx.refreshData();
      ctx.rerender();
      ctx.showToast(`Added prayer: ${prayerTitle}`);
      jonathanReply(
        `Added “${prayerTitle}” (${category}) to your Prayer List.`,
        `Done, ${name}. I added ${prayerTitle} to your prayer list under ${category}.`,
        { card: { badge: '🙏 Prayer Added' } }
      );
      return;
    }

    // 4C. Log a Quick Diary Entry (when body text is provided)
    const diaryWriteMatch = cleanBody.match(
      /^(?:please\s+)?(?:write|add|log|save|record)\s+(?:a\s+|an\s+|in\s+|to\s+)?(?:my\s+)?(?:prayer\s+|bible\s+)?(?:diary|journal)(?:\s+entry)?\s*(?:about|saying|that|:|-)?\s+(.+)$/i
    );
    if (diaryWriteMatch && diaryWriteMatch[1] && !/^(now|please|form|entry)$/i.test(diaryWriteMatch[1].trim())) {
      const noteText = diaryWriteMatch[1].trim();
      const todayStr = toLocalDateStr();
      const nowIso = new Date().toISOString();
      // Extract Bible book/chapter reference if mentioned (e.g. "Psalm 23", "Romans 8:28")
      const refMatch = noteText.match(/\b([1-3]?\s*[A-Z][a-z]+(?:\s+of\s+[A-Z][a-z]+)?\s+\d+(?::\d+(?:[-–]\d+)?)?)\b/);
      const passageStr = refMatch ? refMatch[1] : 'Daily Voice Reflection';

      const record = {
        id: ctx.db.generateId('diary'),
        date: todayStr,
        passage: passageStr,
        reading: passageStr,
        bibleReading: passageStr,
        message: noteText,
        godMessage: noteText,
        reflection: noteText,
        prayer: noteText,
        prayerNote: noteText,
        createdAt: nowIso,
        updatedAt: nowIso
      };
      await ctx.db.put(ctx.STORES.DIARY_ENTRIES, record);
      await ctx.refreshData();
      ctx.rerender();
      ctx.showToast('Diary entry saved!');
      jonathanReply(
        `Saved your diary reflection for today:\n“${noteText}”`,
        `Saved to your diary, ${name}.`,
        { card: { badge: '📖 Diary Saved', reference: passageStr } }
      );
      return;
    }

    // 4D. Create a New Slot Automatically
    const hasTimePhrase = /\b(?:at|from)\s+\d{1,2}(?::\d{2})?\b|\b\d{1,2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?)\b/i.test(stripped);
    const wantsCreateSlot =
      /\b(create|add|make|schedule|set|new)\b.*\b(slot|task|routine|reminder|alarm|session)\b/i.test(stripped) ||
      (hasTimePhrase && /^(?:please\s+)?(?:can\s+you\s+)?(?:create|add|make|schedule|set|put)\b/i.test(stripped));

    if (wantsCreateSlot) {
      const parsed = parseSlotCommand(cleanBody);
      const nowIso = new Date().toISOString();
      const record = {
        id: ctx.db.generateId('slot'),
        name: parsed.name,
        startTime: parsed.startTime,
        endTime: parsed.endTime,
        repeatDays: parsed.repeatDays,
        notes: '',
        flags: parsed.flags,
        alarmConfig: parsed.alarmConfig,
        createdAt: nowIso,
        updatedAt: nowIso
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

      const summary = `Created “${record.name}” (${timeRangeLabel}, ${daysLabel}${flagSuffix}).`;
      jonathanReply(
        summary,
        `Done, ${name}. I created ${record.name} ${timeRangeLabel}, ${daysLabel}${flagSuffix}.`,
        { card: { badge: '✅ Slot Created' } }
      );
      return;
    }

    // 4E. Delete a Slot (Asks for Safe Confirmation First)
    if (/\b(delete|remove)\b/i.test(stripped) && (/\bslot\b/i.test(stripped) || findBestMatchingSlot(stripped, ctx.slots))) {
      const targetSlot = findBestMatchingSlot(stripped, ctx.slots);
      if (!targetSlot) {
        jonathanReply(`I couldn't find which slot to delete, ${name}. Say the exact slot name, like "Delete slot Walk".`);
        return;
      }
      talkState.pendingAction = 'confirm_delete_slot';
      talkState.pendingPayload = { slotId: targetSlot.id, slotName: targetSlot.name };
      jonathanReply(
        `Are you sure you want to delete “${targetSlot.name}”? Say yes to confirm, or no to cancel.`,
        `Are you sure you want to delete ${targetSlot.name}? Say yes to confirm, or no to cancel.`,
        { autoListenAfter: true }
      );
      return;
    }

    // 4F. Mark Slot Done / Check Off (or Uncheck)
    const wantsUndoCheck = /\b(uncheck|undo|mark\s+.+\s+incomplete|not\s+done)\b/i.test(stripped);
    const wantsCheckDone =
      wantsUndoCheck ||
      /\b(check\s*off|tick\s*off|mark\s+.+\s+(?:as\s+)?(?:done|complete|completed|finished))\b/i.test(stripped) ||
      /^(?:i\s+)?(?:finished|completed|done\s+with)\s+.+/i.test(stripped);

    if (wantsCheckDone) {
      const todayKey = ALL_WEEKDAYS[new Date().getDay()];
      const todaysSlots = (ctx.slots || []).filter(
        (s) => Array.isArray(s.repeatDays) && s.repeatDays.includes(todayKey)
      );
      const matched =
        findBestMatchingSlot(stripped, todaysSlots) ||
        findBestMatchingSlot(stripped, ctx.slots || []);

      if (!matched) {
        jonathanReply(`I couldn't find that slot in your schedule, ${name}. Try saying "Mark Exercise done" with your slot's name.`);
        return;
      }

      const todayStr = toLocalDateStr();
      const map = readChecksMap();
      const cur = Array.isArray(map[todayStr]) ? [...map[todayStr]] : [];
      const idx = cur.indexOf(matched.id);
      if (wantsUndoCheck) {
        if (idx >= 0) cur.splice(idx, 1);
      } else {
        if (idx < 0) cur.push(matched.id);
      }
      if (cur.length === 0) delete map[todayStr];
      else map[todayStr] = cur;
      try { localStorage.setItem(CHECKS_KEY, JSON.stringify(map)); } catch (_) {}

      await ctx.refreshData();
      ctx.rerender();

      const doneCount = todaysSlots.filter((s) => cur.includes(s.id)).length;
      const totalCount = todaysSlots.length || (ctx.slots || []).length;

      if (wantsUndoCheck) {
        ctx.showToast(`Unchecked: ${matched.name}`);
        jonathanReply(`Unchecked “${matched.name}” for today.`, `Okay, I unchecked ${matched.name} for today.`);
      } else {
        ctx.showToast(`Checked off: ${matched.name}`);
        jonathanReply(
          `Checked off “${matched.name}”! Today's progress: ${doneCount} of ${totalCount} done.`,
          `Great job, ${name}! I marked ${matched.name} as done. You have completed ${doneCount} of ${totalCount} slots today.`,
          { card: { badge: '✅ Task Checked Off' } }
        );
      }
      return;
    }

    // 4G. Stop Running Timer / Countdown / Pomodoro
    if (/\b(stop|end|finish)\s+(?:the\s+|my\s+)?(?:active\s+|current\s+|running\s+|study\s+|focus\s+)?(?:timer|stopwatch|countdown|pomodoro)\b/i.test(stripped)) {
      let stoppedAny = false;
      let savedSlotName = '';
      let savedDuration = 0;

      // Check Stopwatch Timer
      try {
        const rawT = localStorage.getItem(ACTIVE_TIMER_KEY);
        const activeT = rawT ? JSON.parse(rawT) : null;
        if (activeT && activeT.startedAt) {
          const endedAt = Date.now();
          const duration = Math.max(1, Math.round((endedAt - activeT.startedAt) / 1000));
          const startDate = new Date(activeT.startedAt);
          await ctx.db.put(ctx.STORES.TIMER_SESSIONS, {
            id: ctx.db.generateId('session'),
            slotId: activeT.slotId,
            slotName: activeT.slotName,
            date: toLocalDateStr(startDate),
            startTime: startDate.toISOString(),
            endTime: new Date(endedAt).toISOString(),
            duration
          });
          localStorage.removeItem(ACTIVE_TIMER_KEY);
          stoppedAny = true;
          savedSlotName = activeT.slotName;
          savedDuration = duration;
        }
      } catch (_) {}

      // Check Focus Countdown / Pomodoro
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
                id: ctx.db.generateId('session'),
                slotId: activeCd.slotId,
                slotName: activeCd.slotName,
                date: toLocalDateStr(startDate),
                startTime: startDate.toISOString(),
                endTime: new Date(endedAt).toISOString(),
                duration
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
          `Stopped and saved ${durWords} for “${savedSlotName}”.`,
          `Well done, ${name}. I stopped the timer and saved ${durWords} for ${savedSlotName}.`,
          { card: { badge: '⏱️ Session Saved' } }
        );
      } else {
        jonathanReply(`No timer is running right now, ${name}.`);
      }
      return;
    }

    // 4H. Start Countdown / Pomodoro / Timer / Focus Mode
    if (/\b(focus\s+mode|start\s+focus|start\s+(?:a\s+|my\s+)?(?:\d+\s*(?:min|minute|minutes|hour|hours)\s+)?(?:timer|stopwatch|countdown|pomodoro)|pomodoro|countdown)\b/i.test(stripped)) {
      const slots = ctx.slots || [];
      const matchedSlot =
        findBestMatchingSlot(stripped, slots) ||
        slots.find((s) => s.flags?.timer) ||
        slots[0];

      if (!matchedSlot) {
        jonathanReply(`Create a slot first, ${name}—for example say "Create a slot for Study at 7 AM with timer".`);
        return;
      }

      const isPomo = /\bpomodoro\b/i.test(stripped);
      const durMins = extractDurationMinutes(stripped);
      const isCountdown = !isPomo && (/\bcountdown\b/i.test(stripped) || durMins > 0);
      const isStopwatch = !isPomo && !isCountdown && /\b(start\s+(?:a\s+|my\s+)?(?:study\s+)?timer|stopwatch)\b/i.test(stripped);

      if (isPomo) {
        const use50 = /\b50\b/.test(stripped);
        const mins = use50 ? 50 : 25;
        const now = Date.now();
        try {
          localStorage.setItem(
            FOCUS_CD_KEY,
            JSON.stringify({
              mode: 'pomodoro',
              pomoPreset: use50 ? '50_10' : '25_5',
              slotId: matchedSlot.id,
              slotName: matchedSlot.name,
              phase: 'focus',
              cycle: 1,
              durationSec: mins * 60,
              startedAt: now,
              endsAt: now + mins * 60 * 1000
            })
          );
        } catch (_) {}
        await ctx.refreshData();
        ctx.rerender();
        closeTalkSheet(false);
        if (window.JonathanModules?.media?.openFocusMode) {
          window.JonathanModules.media.openFocusMode(matchedSlot.id, ctx);
        }
        ctx.showToast(`Started ${mins}m Pomodoro for ${matchedSlot.name}`);
        speakWarm(`Starting your ${mins} minute Pomodoro for ${matchedSlot.name}, ${name}. Stay focused!`);
        return;
      }

      if (isCountdown) {
        const mins = Math.min(240, Math.max(1, durMins || 25));
        const now = Date.now();
        try {
          localStorage.setItem(
            FOCUS_CD_KEY,
            JSON.stringify({
              mode: 'countdown',
              pomoPreset: '25_5',
              slotId: matchedSlot.id,
              slotName: matchedSlot.name,
              phase: 'focus',
              cycle: 1,
              durationSec: mins * 60,
              startedAt: now,
              endsAt: now + mins * 60 * 1000
            })
          );
        } catch (_) {}
        await ctx.refreshData();
        ctx.rerender();
        closeTalkSheet(false);
        if (window.JonathanModules?.media?.openFocusMode) {
          window.JonathanModules.media.openFocusMode(matchedSlot.id, ctx);
        }
        ctx.showToast(`Started ${mins}m countdown for ${matchedSlot.name}`);
        speakWarm(`Starting a ${mins} minute countdown for ${matchedSlot.name}, ${name}.`);
        return;
      }

      if (isStopwatch) {
        try {
          localStorage.setItem(
            ACTIVE_TIMER_KEY,
            JSON.stringify({
              slotId: matchedSlot.id,
              slotName: matchedSlot.name,
              startedAt: Date.now()
            })
          );
        } catch (_) {}
        await ctx.refreshData();
        ctx.rerender();
        closeTalkSheet(false);
        if (window.JonathanModules?.media?.openFocusMode) {
          window.JonathanModules.media.openFocusMode(matchedSlot.id, ctx);
        }
        ctx.showToast(`Timer started for ${matchedSlot.name}`);
        speakWarm(`Timer started for ${matchedSlot.name}, ${name}.`);
        return;
      }

      // Plain "Open Focus Mode"
      closeTalkSheet(false);
      if (window.JonathanModules?.media?.openFocusMode) {
        window.JonathanModules.media.openFocusMode(matchedSlot.id, ctx);
      }
      ctx.showToast(`Opened Focus Mode for ${matchedSlot.name}`);
      return;
    }

    // 4I. App Navigation Shortcuts
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?prayer\s+list\b/i.test(stripped)) {
      closeTalkSheet(false);
      if (ctx.openPrayerList) ctx.openPrayerList();
      else ctx.switchTab('diary');
      return;
    }
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?(?:timer\s+history|study\s+history|history)\b/i.test(stripped)) {
      closeTalkSheet(false);
      ctx.openTimerHistory();
      return;
    }
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?(?:settings|backup|profile|voice\s+settings)\b/i.test(stripped)) {
      closeTalkSheet(false);
      if (ctx.openSystemSettings) ctx.openSystemSettings();
      else ctx.switchTab('more');
      return;
    }
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?(?:diary|journal)\b/i.test(stripped) || /^write\s+(?:a\s+|my\s+)?diary$/i.test(stripped)) {
      closeTalkSheet(false);
      if (/\bwrite\b/i.test(stripped) && window.JonathanModules?.diary?.openWriteForm) {
        window.JonathanModules.diary.openWriteForm();
      }
      ctx.switchTab('diary');
      return;
    }
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?(?:media|music\s+library|songs)\b/i.test(stripped)) {
      closeTalkSheet(false);
      ctx.switchTab('media');
      return;
    }
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?(?:word|verses|stories)\b/i.test(stripped)) {
      closeTalkSheet(false);
      ctx.switchTab('word');
      return;
    }
    if (/\b(open|go\s+to|show)\s+(?:my\s+)?(?:today|home|schedule)\b/i.test(stripped)) {
      closeTalkSheet(false);
      ctx.switchTab('today');
      return;
    }

    // ============================================================
    // CONVERSATIONAL COMPANION FLOWS (STORIES, VERSES, MUSIC, SCHEDULE)
    // ============================================================

    // 5. "I'm bored" -> Ask first & auto-open mic for "Yes"
    if (/\b(bored|boring|nothing to do|entertain me)\b/i.test(stripped)) {
      talkState.pendingAction = 'offer_story';
      jonathanReply(
        `Hey ${name}, shall I tell you a Bible story?`,
        `Hey ${name}, shall I tell you a Bible story?`,
        { autoListenAfter: true }
      );
      return;
    }

    // 6. Direct Story Request
    if (/\b(story|stories|another story|read a story|tell me a story)\b/i.test(stripped)) {
      talkState.pendingAction = 'after_story';
      const story = await pickNonRepeatingRecord(ctx.STORES.STORIES, 'all', ctx);
      if (!story) {
        jonathanReply(`Your story library is empty right now, ${name}. Open the Word tab to add stories.`);
        return;
      }
      const spoken = `${story.title}, from ${story.reference}. ${story.text} ${story.takeaway || ''}`;
      const display = `${story.text}${story.takeaway ? `\n\nTakeaway: ${story.takeaway}` : ''}`;
      jonathanReply(display, spoken, {
        card: { title: story.title, reference: story.reference }
      });
      return;
    }

    // 7. Good Morning Greeting
    if (/\b(good morning|morning greeting|wake me up|greet me)\b/i.test(stripped)) {
      talkState.pendingAction = null;
      const greeting = formatMorningGreeting();
      const verse = await pickNonRepeatingRecord(ctx.STORES.VERSES, 'morning', ctx);
      const sched = getTodayScheduleSummary(ctx);
      const verseLine = verse ? `\n\n“${verse.text}” — ${verse.reference}` : '';
      const spokenVerse = verse
        ? ` Here is a verse for your morning from ${(verse.reference || '').replace(/\s*\(KJV\)/i, '')}. ${verse.text}`
        : '';
      jonathanReply(`${greeting}${verseLine}\n\n${sched}`, `${greeting}${spokenVerse} ${sched}`);
      return;
    }

    // 8. Schedule / What's next
    if (/\b(schedule|what'?s next|what is next|next slot|today'?s plan|timetable|routine|what do i have)\b/i.test(stripped)) {
      talkState.pendingAction = null;
      const summary = getTodayScheduleSummary(ctx);
      jonathanReply(summary, summary);
      return;
    }

    // 9. Music Controls (Persistent Audio Engine)
    if (/\b(pause music|stop music|pause song|stop song|pause audio)\b/i.test(stripped)) {
      talkState.pendingAction = null;
      if (window.JonathanAudio?.getCurrentItem()) {
        window.JonathanAudio.stopAndHide();
        jonathanReply(`Music stopped, ${name}.`);
      } else {
        jonathanReply(`No music is playing right now, ${name}.`);
      }
      return;
    }

    if (/\b(next song|next track|skip song)\b/i.test(stripped)) {
      talkState.pendingAction = null;
      if (window.JonathanAudio?.getCurrentItem()) {
        window.JonathanAudio.next();
        const cur = window.JonathanAudio.getCurrentItem();
        jonathanReply(`Playing next song: ${cur?.title || 'track'}.`);
      } else {
        jonathanReply(`No song is queued yet. Say "Play music" to start your library.`);
      }
      return;
    }

    if (/\b(play music|play song|play a song|play my songs|music)\b/i.test(stripped)) {
      talkState.pendingAction = null;
      const allMedia = await ctx.db.getAll(ctx.STORES.MEDIA_LIBRARY);
      const songs = allMedia.filter((m) => m.type === 'song');
      if (!songs.length) {
        jonathanReply(`You haven't added any songs to your Media library yet, ${name}.`);
        return;
      }
      if (window.JonathanAudio) {
        const cur = window.JonathanAudio.getCurrentItem();
        if (cur) {
          if (!window.JonathanAudio.isPlayingId(cur.id)) window.JonathanAudio.togglePlay();
          appendTalkMessage('jonathan', `Resuming “${cur.title}”.`);
        } else {
          window.JonathanAudio.playSong(songs[0], songs);
          appendTalkMessage('jonathan', `Playing “${songs[0].title}” in the background.`);
        }
      }
      return;
    }

    // 10. Mood-Matched Bible Verses
    const moodRules = [
      { mood: 'anxious', lead: `Take a slow breath, ${name}. Remember God's promise`, rx: /\b(anxious|anxiety|worried|worry|stress|stressed|nervous|scared|afraid|fear|panic)\b/i },
      { mood: 'lonely', lead: `You are never truly alone, ${name}. Listen to this`, rx: /\b(lonely|alone|isolated|nobody)\b/i },
      { mood: 'tired', lead: `I hear you, ${name}. When you feel drained, rest in this promise`, rx: /\b(tired|exhausted|sleepy|weary|drained|fatigue|burnout)\b/i },
      { mood: 'discouraged', lead: `Don't lose heart, ${name}. Hold on to this word`, rx: /\b(discouraged|sad|down|depressed|hopeless|failed|hard day|tough day|give up|upset)\b/i },
      { mood: 'grateful', lead: `That is wonderful, ${name}! Let's give thanks with this verse`, rx: /\b(grateful|thankful|blessed|happy|joy|praise)\b/i },
      { mood: 'strength', lead: `Stay strong, ${name}. Here is strength for your day`, rx: /\b(strength|strong|courage|exam|study|focus|motivate|motivation)\b/i },
      { mood: 'guidance', lead: `Ask God for wisdom, ${name}. Here is His Word`, rx: /\b(guidance|confused|lost|decision|wisdom|direction)\b/i },
      { mood: 'all', lead: `Here is a verse for you, ${name}`, rx: /\b(verse|scripture|word of god|encourage|bible)\b/i }
    ];

    for (const rule of moodRules) {
      if (rule.rx.test(stripped)) {
        talkState.pendingAction = null;
        const verse = await pickNonRepeatingRecord(ctx.STORES.VERSES, rule.mood, ctx);
        if (verse) {
          const cleanRef = (verse.reference || '').replace(/\s*\(KJV\)/i, '');
          jonathanReply(
            `“${verse.text}”`,
            `${rule.lead}, from ${cleanRef}. ${verse.text}`,
            { card: { reference: verse.reference } }
          );
          return;
        }
      }
    }

    // 11. Helpful Fallback Listing Voice Actions
    talkState.pendingAction = null;
    jonathanReply(
      `I heard you, ${name}. Here are things I can do right away:\n• "Create a slot for Study at 7 AM to 9 AM with timer"\n• "Mark Exercise done"\n• "Add prayer for family health"\n• "Write diary: Read Psalm 23, felt God's peace"\n• "Start a 25 minute countdown"\n• "Hey Jonathan, I'm bored"`,
      `I heard you, ${name}. You can ask me to create a slot, check off a task, add a prayer, start a countdown, or say I am bored for a Bible story.`
    );
  }

  function openTalkSheet(ctx, autoListen = true) {
    latestCtx = ctx || latestCtx;
    const overlay = ensureTalkOverlay();
    talkState.isOpen = true;
    talkState.pendingAction = null;
    talkState.pendingPayload = null;

    if (talkState.messages.length === 0) {
      const name = getDisplayName();
      talkState.messages.push({
        sender: 'jonathan',
        text: `Hi ${name}! Talk or type a command—I can create slots, check off tasks, add prayers, log diary notes, start focus timers, or tell you a Bible story.`,
        title: '',
        reference: '',
        badge: ''
      });
    }

    overlay.innerHTML = `
      <div class="talk-sheet" role="dialog" aria-label="Talk to Jonathan">
        <header class="talk-header">
          <div class="talk-header-left">
            <div class="talk-avatar">J</div>
            <div style="min-width:0;">
              <div class="talk-title">Talk to Jonathan</div>
              <div class="talk-status" id="talk-status-label">Ready to listen</div>
            </div>
          </div>
          <button type="button" class="talk-close-btn" id="talk-close-btn">✕ Close</button>
        </header>

        <div class="talk-feed" id="talk-feed"></div>
        <div class="talk-chips-row" id="talk-chips-row"></div>

        <div class="talk-controls">
          <div class="talk-mic-row">
            <button type="button" class="talk-mini-action" id="talk-clear-btn">Clear</button>
            <button type="button" class="talk-mic-btn" id="talk-mic-btn" aria-label="Start or stop listening">🎙️</button>
            <button type="button" class="talk-mini-action danger" id="talk-stop-voice-btn" style="display:none;">⏹ Mute</button>
          </div>

          <form class="talk-text-form" id="talk-text-form">
            <input
              id="talk-text-input"
              class="talk-text-input"
              type="text"
              placeholder='Type a task: "Create slot Study 7-9 AM"...'
              autocomplete="off"
            />
            <button type="submit" class="btn btn-primary" style="padding:8px 14px;font-size:0.84rem;">Send</button>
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

    overlay.querySelector('#talk-clear-btn').addEventListener('click', () => {
      stopSpeaking();
      stopListening();
      talkState.pendingAction = null;
      talkState.pendingPayload = null;
      talkState.messages = [
        {
          sender: 'jonathan',
          text: `Fresh start, ${getDisplayName()}! Tell me a task or how you're feeling.`,
          title: '',
          reference: '',
          badge: ''
        }
      ];
      renderTalkFeedAndChips();
    });

    overlay.querySelector('#talk-stop-voice-btn').addEventListener('click', () => {
      stopSpeaking();
    });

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
      handleUserUtterance(val, latestCtx);
    });

    renderTalkFeedAndChips();

    if (autoListen && getSpeechRecognitionCtor()) {
      startListening();
    }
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
     6. PROFILE & TWO-VOICE SETTINGS CARD (INSIDE MORE -> SYSTEM)
     ============================================================ */
  function renderProfileCard(ctx) {
    injectStyles();
    const esc = ctx.escapeHtml;
    const persona = profile.voicePersona || 'manly_divine';

    return `
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">👤 Your Profile &amp; Jonathan's Voice</h2>
          <span class="badge-ok">On-Device</span>
        </div>
        <p class="muted" style="font-size:0.84rem;margin-bottom:12px;">
          Personalize your name, pick your favorite smooth voice style, and customize your morning alarm greeting.
        </p>

        <form id="profile-settings-form">
          <div class="form-group">
            <label class="form-label" for="prof-name-input">Your Name</label>
            <input
              id="prof-name-input"
              class="form-input"
              type="text"
              placeholder="e.g., Srujan"
              value="${esc(profile.name)}"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Voice Style</label>
            ${renderPersonaCardsHtml(persona)}
            <div
              class="voice-match-hint"
              id="prof-voice-hint"
              data-voice-match-hint
              data-persona-id="${esc(persona)}"
              data-voice-uri="${esc(profile.voiceURI)}"
            >
              ${esc(describeMatchedVoice(persona, profile.voiceURI))}
            </div>

            <details class="voice-advanced-box">
              <summary>Fine-tune specific phone voice, speed &amp; pitch (optional)</summary>
              <div class="voice-advanced-inner">
                <div>
                  <label class="form-label" for="prof-voice-select" style="font-size:0.78rem;">Installed Phone Voice</label>
                  <select
                    id="prof-voice-select"
                    class="form-select"
                    data-voice-select
                    data-selected-uri="${esc(profile.voiceURI)}"
                  >
                    ${buildVoiceOptionsHtml(profile.voiceURI, esc)}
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
            <label class="form-label" for="prof-greeting-input">Morning Alarm Greeting</label>
            <textarea
              id="prof-greeting-input"
              class="form-textarea"
              style="min-height:76px;"
            >${esc(profile.morningGreeting)}</textarea>
            <div class="muted" style="font-size:0.75rem;margin-top:4px;">
              Use <code>{name}</code> to insert your name automatically.
            </div>
          </div>

          <div class="btn-row">
            <button type="submit" class="btn btn-primary" style="flex:1;">💾 Save Profile</button>
            <button type="button" id="btn-prof-test-voice" class="btn btn-soft">🔊 Test Voice</button>
          </div>

          <div class="btn-row" style="margin-top:8px;">
            <button type="button" id="btn-prof-open-talk" class="btn btn-soft" style="width:100%;">
              🎙️ Talk to Jonathan Now
            </button>
          </div>
        </form>
      </section>
    `;
  }

  function bindProfileCard(container, ctx) {
    latestCtx = ctx;
    const form = container.querySelector('#profile-settings-form');
    if (!form) return;

    let selectedPersona = profile.voicePersona || 'manly_divine';
    const nameEl = form.querySelector('#prof-name-input');
    const voiceEl = form.querySelector('#prof-voice-select');
    const rateEl = form.querySelector('#prof-rate-select');
    const pitchEl = form.querySelector('#prof-pitch-select');
    const greetEl = form.querySelector('#prof-greeting-input');
    const hintEl = form.querySelector('#prof-voice-hint');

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
          hintEl.dataset.voiceUri = '';
          hintEl.textContent = describeMatchedVoice(selectedPersona, '');
        }
        // Instant voice sample when switching between Manly Divine & Female Lovely
        const sample = formatMorningGreeting(nameEl.value, greetEl.value);
        speakWarm(sample, {
          voicePersona: selectedPersona,
          voiceURI: '',
          rate: pDef.rate,
          pitch: pDef.pitch
        });
      });
    });

    if (voiceEl) {
      voiceEl.addEventListener('change', () => {
        if (hintEl) {
          hintEl.dataset.voiceUri = voiceEl.value;
          hintEl.textContent = describeMatchedVoice(selectedPersona, voiceEl.value);
        }
      });
    }

    const testBtn = form.querySelector('#btn-prof-test-voice');
    if (testBtn) {
      testBtn.addEventListener('click', () => {
        const sample = formatMorningGreeting(nameEl.value, greetEl.value);
        speakWarm(sample, {
          voicePersona: selectedPersona,
          voiceURI: voiceEl ? voiceEl.value : '',
          rate: Number(rateEl?.value) || VOICE_PERSONAS[selectedPersona].rate,
          pitch: Number(pitchEl?.value) || VOICE_PERSONAS[selectedPersona].pitch
        });
      });
    }

    const talkBtn = form.querySelector('#btn-prof-open-talk');
    if (talkBtn) {
      talkBtn.addEventListener('click', () => openTalkSheet(ctx, true));
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const pDef = VOICE_PERSONAS[selectedPersona] || VOICE_PERSONAS.manly_divine;
      writeProfile({
        name: (nameEl.value || '').trim(),
        voicePersona: selectedPersona,
        voiceURI: voiceEl ? voiceEl.value : '',
        rate: Number(rateEl?.value) || pDef.rate,
        pitch: Number(pitchEl?.value) || pDef.pitch,
        morningGreeting: (greetEl.value || '').trim() || DEFAULT_MORNING_GREETING,
        onboarded: true
      });
      ctx.rerender();
      ctx.showToast('Profile & voice saved locally!');
    });
  }

  /* ============================================================
     7. PUBLIC MODULE INTERFACE
     ============================================================ */
  window.JonathanModules.voice = {
    async load(ctx) {
      latestCtx = ctx;
      profile = readProfile();
      injectStyles();
      loadVoicesList();
      ensureMicFab();
    },

    getProfile() {
      return { ...profile };
    },

    getDisplayName,

    getMorningGreetingText() {
      return formatMorningGreeting();
    },

    speakWarm,
    stopSpeaking,

    maybeShowWelcome(ctx) {
      latestCtx = ctx || latestCtx;
      if (!profile.onboarded) {
        openWelcomeOverlay(latestCtx);
      }
    },

    openWelcomeOverlay(ctx) {
      openWelcomeOverlay(ctx || latestCtx);
    },

    openTalkSheet(ctx, autoListen = true) {
      openTalkSheet(ctx || latestCtx, autoListen);
    },

    closeTalkSheet() {
      closeTalkSheet(false);
    },

    renderProfileCard,
    bindProfileCard
  };
})();

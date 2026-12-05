/* ============================================================
   JONATHAN — PHASE 2.2:
   FIRST-TIME WELCOME SCREEN, LOCAL PROFILE & WARM VOICE ENGINE,
   FLOATING MIC BUTTON & INTERACTIVE VOICE COMPANION
   (100% On-Device Storage — Zero Server or Console Setup)
   ============================================================ */
(function () {
  window.JonathanModules = window.JonathanModules || {};

  const PROFILE_KEY = 'jonathan_profile_v1';
  const DEFAULT_MORNING_GREETING =
    'Good morning {name}. God loves you so much. Get up and praise Him for another day.';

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
      max-width: 440px;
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
     1. LOCAL PROFILE & VOICE ENGINE
     ============================================================ */
  function readProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        name: typeof parsed.name === 'string' ? parsed.name : '',
        voiceURI: typeof parsed.voiceURI === 'string' ? parsed.voiceURI : '',
        rate: Number(parsed.rate) || 0.94,
        pitch: Number(parsed.pitch) || 1.0,
        morningGreeting:
          typeof parsed.morningGreeting === 'string' && parsed.morningGreeting.trim()
            ? parsed.morningGreeting
            : DEFAULT_MORNING_GREETING,
        onboarded: Boolean(parsed.onboarded)
      };
    } catch (_) {
      return {
        name: '',
        voiceURI: '',
        rate: 0.94,
        pitch: 1.0,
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
      if (list.length > 0) {
        cachedVoices = list;
      }
    } catch (_) {}
    return cachedVoices;
  }

  function pickWarmVoice(preferredURI) {
    const voices = loadVoicesList();
    if (!voices.length) return null;

    if (preferredURI) {
      const exact = voices.find((v) => v.voiceURI === preferredURI);
      if (exact) return exact;
    }

    const english = voices.filter((v) => /^en/i.test(v.lang || ''));
    const pool = english.length ? english : voices;

    // Prefer natural/warm Google or OS voices commonly found on Android & desktop
    const warmRegexes = [
      /google.*(us|uk|india).*english/i,
      /natural|neural|online/i,
      /samantha|aria|jenny|ava|emma|guy|daniel|karen|moira|tessa|rishi|veena/i,
      /en[-_](in|us|gb)/i
    ];
    for (const rx of warmRegexes) {
      const hit = pool.find((v) => rx.test(`${v.name} ${v.lang}`));
      if (hit) return hit;
    }
    return pool[0] || voices[0];
  }

  function getSortedVoiceOptions() {
    const voices = loadVoicesList();
    const eng = voices.filter((v) => /^en/i.test(v.lang || ''));
    const other = voices.filter((v) => !/^en/i.test(v.lang || ''));
    return [...eng, ...other];
  }

  function buildVoiceOptionsHtml(selectedURI, escapeHtml) {
    const sorted = getSortedVoiceOptions();
    const autoOpt = `<option value="" ${!selectedURI ? 'selected' : ''}>✨ Auto (Warmest Installed Voice)</option>`;
    const opts = sorted
      .slice(0, 40)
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
    const tpl = (customTemplate !== undefined ? customTemplate : profile.morningGreeting || '').trim() || DEFAULT_MORNING_GREETING;
    if (/\{name\}/i.test(tpl)) {
      return tpl.replace(/\{name\}/gi, name);
    }
    return tpl;
  }

  /* Split long text into natural sentence chunks so Chrome Android TTS never stops mid-story */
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

    const rate = Number(opts.rate ?? profile.rate) || 0.94;
    const pitch = Number(opts.pitch ?? profile.pitch) || 1.0;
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

    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      if (typeof opts.onError === 'function') opts.onError();
      return;
    }

    const chosenVoice = pickWarmVoice(voiceURI);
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

  /* ============================================================
     2. FIRST-TIME WELCOME SCREEN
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
          <label class="form-label" for="welcome-voice-select">Choose Jonathan's Warm Voice</label>
          <select
            id="welcome-voice-select"
            class="form-select"
            data-voice-select
            data-selected-uri="${esc(profile.voiceURI)}"
          >
            ${buildVoiceOptionsHtml(profile.voiceURI, esc)}
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="welcome-greeting-input">Morning Alarm Greeting</label>
          <textarea
            id="welcome-greeting-input"
            class="form-textarea"
            style="min-height:78px;"
          >${esc(profile.morningGreeting)}</textarea>
          <div class="muted" style="font-size:0.75rem;margin-top:4px;">
            Use <code>{name}</code> wherever you want Jonathan to say your name.
          </div>
        </div>

        <div class="btn-row" style="margin-top:8px;">
          <button type="button" id="btn-welcome-test-voice" class="btn btn-soft" style="flex:1;">
            🔊 Test Morning Voice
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
    const voiceSel = welcomeEl.querySelector('#welcome-voice-select');
    const greetInput = welcomeEl.querySelector('#welcome-greeting-input');

    welcomeEl.querySelector('#btn-welcome-test-voice').addEventListener('click', () => {
      const sample = formatMorningGreeting(nameInput.value, greetInput.value);
      speakWarm(sample, { voiceURI: voiceSel.value });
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
      writeProfile({
        name: enteredName,
        voiceURI: voiceSel.value || '',
        morningGreeting: (greetInput.value || '').trim() || DEFAULT_MORNING_GREETING,
        onboarded: true
      });
      closeWelcomeOverlay();
      ctx.rerender();
      ctx.showToast(`Welcome, ${enteredName}!`);
      speakWarm(
        `Welcome ${enteredName}. I am Jonathan, your daily companion. Tap the microphone button anytime you want to talk.`
      );
    });
  }

  /* ============================================================
     3. FLOATING MIC BUTTON & INTERACTIVE VOICE COMPANION SHEET
     ============================================================ */
  const talkState = {
    isOpen: false,
    isListening: false,
    interimText: '',
    pendingAction: null, // null | 'offer_story' | 'after_story'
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
      else statusEl.textContent = 'Tap the mic or type below';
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
      sender, // 'jonathan' | 'user'
      text,
      title: extra.title || '',
      reference: extra.reference || ''
    });
    if (talkState.messages.length > 24) {
      talkState.messages = talkState.messages.slice(-24);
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
        talkState.pendingAction === 'offer_story'
          ? [
              { label: '✅ Yes, tell me a story', text: 'Yes', hl: true },
              { label: '✨ Give me a verse instead', text: 'Give me a verse instead', hl: false },
              { label: 'No thanks', text: 'No thanks', hl: false }
            ]
          : talkState.pendingAction === 'after_story'
          ? [
              { label: '🎲 Another story', text: 'Tell me another story', hl: true },
              { label: '✨ Give me a verse', text: 'Give me a Bible verse', hl: false },
              { label: '📅 What is next?', text: 'What is next on my schedule?', hl: false }
            ]
          : [
              { label: "⚡ I'm bored", text: "Hey Jonathan, I'm bored", hl: true },
              { label: '🌊 I feel anxious', text: 'I feel anxious', hl: false },
              { label: '🌅 Good morning', text: 'Good morning Jonathan', hl: false },
              { label: "📅 What's next?", text: 'What is next on my schedule?', hl: false },
              { label: '🎵 Play music', text: 'Play music', hl: false }
            ];

      chipsRow.innerHTML = chips
        .map(
          (c) => `<button type="button" class="talk-chip ${c.hl ? 'highlight' : ''}" data-talk-chip="${esc(c.text)}">${c.label}</button>`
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
          if (event.results[i].isFinal) {
            finalCaptured += transcript;
          } else {
            interim += transcript;
          }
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

  /* ---------- Non-Repeating Pickers for Voice Companion ---------- */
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

  function formatTime12hSimple(time24) {
    if (!time24 || !time24.includes(':')) return '';
    const [hStr, mStr] = time24.split(':');
    let h = Number(hStr);
    const period = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${mStr} ${period}`;
  }

  function getTodayScheduleSummary(ctx) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayKey = days[new Date().getDay()];
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();

    const todays = (ctx.slots || []).filter(
      (s) => Array.isArray(s.repeatDays) && s.repeatDays.includes(todayKey)
    );
    if (!todays.length) {
      return 'You have no slots scheduled for today yet. You can add one on the Today tab.';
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

  /* ---------- Interactive Conversation Brain ---------- */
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

    // 0. Bare greeting ("Hey Jonathan" / "Hi")
    if (!stripped || /^(hey|hi|hello|good afternoon|good evening)$/i.test(stripped)) {
      talkState.pendingAction = null;
      jonathanReply(
        `Hi ${name}! I'm listening. Tell me how you're feeling, say "I'm bored" for a story, or ask about your schedule.`,
        `Hi ${name}! I am listening. How can I help you today?`,
        { autoListenAfter: true }
      );
      return;
    }

    // 1. Stop / Quiet command
    if (/\b(stop|quiet|be quiet|silence|shut up|stop reading|stop talking)\b/i.test(stripped)) {
      talkState.pendingAction = null;
      stopSpeaking();
      appendTalkMessage('jonathan', `Okay ${name}, I'll stay quiet. Tap the mic whenever you need me.`);
      return;
    }

    // 2. Multi-turn follow-up: Jonathan just asked "Shall I tell you a Bible story?"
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
          jonathanReply(
            `You don't have any stories saved yet, ${name}. Open the Word tab to load or write your stories.`
          );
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

      // If user said something completely different, clear pending and fall through
      talkState.pendingAction = null;
    }

    // 3. "I'm bored" -> Ask first & auto-open mic for "Yes"
    if (/\b(bored|boring|nothing to do|entertain me)\b/i.test(stripped)) {
      talkState.pendingAction = 'offer_story';
      jonathanReply(
        `Hey ${name}, shall I tell you a Bible story?`,
        `Hey ${name}, shall I tell you a Bible story?`,
        { autoListenAfter: true }
      );
      return;
    }

    // 4. Direct story request ("Tell me a story" / "Another story")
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

    // 5. Good Morning greeting
    if (/\b(good morning|morning greeting|wake me up|greet me)\b/i.test(stripped)) {
      talkState.pendingAction = null;
      const greeting = formatMorningGreeting();
      const verse = await pickNonRepeatingRecord(ctx.STORES.VERSES, 'morning', ctx);
      const sched = getTodayScheduleSummary(ctx);
      const verseLine = verse ? `\n\n“${verse.text}” — ${verse.reference}` : '';
      const spokenVerse = verse
        ? ` Here is a verse for your morning from ${(verse.reference || '').replace(/\s*\(KJV\)/i, '')}. ${verse.text}`
        : '';
      jonathanReply(
        `${greeting}${verseLine}\n\n${sched}`,
        `${greeting}${spokenVerse} ${sched}`
      );
      return;
    }

    // 6. Schedule / What's next
    if (/\b(schedule|what'?s next|what is next|next slot|today'?s plan|timetable|routine|what do i have)\b/i.test(stripped)) {
      talkState.pendingAction = null;
      const summary = getTodayScheduleSummary(ctx);
      jonathanReply(summary, summary);
      return;
    }

    // 7. Music Controls (Persistent Audio Engine)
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

    // 8. Focus Mode / Start Timer
    if (/\b(focus mode|start focus|start timer|study timer)\b/i.test(stripped)) {
      talkState.pendingAction = null;
      const slots = ctx.slots || [];
      const matchedSlot =
        slots.find((s) => stripped.includes((s.name || '').toLowerCase())) ||
        slots.find((s) => s.flags?.timer) ||
        slots[0];

      if (matchedSlot && window.JonathanModules?.media?.openFocusMode) {
        closeTalkSheet(false);
        window.JonathanModules.media.openFocusMode(matchedSlot.id, ctx);
        ctx.showToast(`Opened Focus Mode for ${matchedSlot.name}`);
      } else {
        jonathanReply(`Create a slot on the Today tab first so I can open Focus Mode for you, ${name}.`);
      }
      return;
    }

    // 9. Diary shortcut
    if (/\b(open diary|write diary|prayer diary|journal)\b/i.test(stripped)) {
      talkState.pendingAction = null;
      closeTalkSheet(false);
      if (/\bwrite\b/i.test(stripped) && window.JonathanModules?.diary?.openWriteForm) {
        window.JonathanModules.diary.openWriteForm();
      }
      ctx.switchTab('diary');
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

    // 11. Friendly Fallback
    talkState.pendingAction = null;
    jonathanReply(
      `I heard you, ${name}. Try saying "I'm bored" for a Bible story, tell me how you're feeling for a verse, ask "What's next?", or say "Play music".`
    );
  }

  function openTalkSheet(ctx, autoListen = true) {
    latestCtx = ctx || latestCtx;
    const overlay = ensureTalkOverlay();
    talkState.isOpen = true;
    talkState.pendingAction = null;

    if (talkState.messages.length === 0) {
      const name = getDisplayName();
      talkState.messages.push({
        sender: 'jonathan',
        text: `Hi ${name}! Tap the mic and talk to me—try saying "Hey Jonathan, I'm bored" or tell me how you're feeling.`,
        title: '',
        reference: ''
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
              placeholder="Or type here (works 100% offline)..."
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
      talkState.messages = [
        {
          sender: 'jonathan',
          text: `Fresh start, ${getDisplayName()}! What's on your mind?`,
          title: '',
          reference: ''
        }
      ];
      renderTalkFeedAndChips();
    });

    overlay.querySelector('#talk-stop-voice-btn').addEventListener('click', () => {
      stopSpeaking();
    });

    overlay.querySelector('#talk-mic-btn').addEventListener('click', () => {
      if (talkState.isListening) {
        stopListening();
      } else {
        startListening();
      }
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
     4. PROFILE & VOICE SETTINGS CARD (INSIDE MORE -> SYSTEM)
     ============================================================ */
  function renderProfileCard(ctx) {
    injectStyles();
    const esc = ctx.escapeHtml;
    return `
      <section class="card">
        <div class="card-header">
          <h2 class="card-title">👤 Your Profile &amp; Jonathan's Voice</h2>
          <span class="badge-ok">On-Device</span>
        </div>
        <p class="muted" style="font-size:0.84rem;margin-bottom:12px;">
          Personalize your name, warm speaking voice, and morning alarm greeting. Stored locally on your phone only.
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
            <label class="form-label" for="prof-voice-select">Speaking Voice</label>
            <select
              id="prof-voice-select"
              class="form-select"
              data-voice-select
              data-selected-uri="${esc(profile.voiceURI)}"
            >
              ${buildVoiceOptionsHtml(profile.voiceURI, esc)}
            </select>
          </div>

          <div class="voice-range-row form-group">
            <div>
              <label class="form-label" for="prof-rate-select">Voice Speed</label>
              <select id="prof-rate-select" class="form-select">
                <option value="0.82" ${profile.rate <= 0.85 ? 'selected' : ''}>Calm &amp; Slow (0.82x)</option>
                <option value="0.94" ${profile.rate > 0.85 && profile.rate <= 1.0 ? 'selected' : ''}>Warm Natural (0.94x)</option>
                <option value="1.08" ${profile.rate > 1.0 ? 'selected' : ''}>Brisk (1.08x)</option>
              </select>
            </div>
            <div>
              <label class="form-label" for="prof-pitch-select">Voice Tone</label>
              <select id="prof-pitch-select" class="form-select">
                <option value="0.9" ${profile.pitch <= 0.94 ? 'selected' : ''}>Deep &amp; Warm</option>
                <option value="1.0" ${profile.pitch > 0.94 && profile.pitch <= 1.04 ? 'selected' : ''}>Natural</option>
                <option value="1.1" ${profile.pitch > 1.04 ? 'selected' : ''}>Bright</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="prof-greeting-input">Morning Alarm Greeting</label>
            <textarea
              id="prof-greeting-input"
              class="form-textarea"
              style="min-height:78px;"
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

    const nameEl = form.querySelector('#prof-name-input');
    const voiceEl = form.querySelector('#prof-voice-select');
    const rateEl = form.querySelector('#prof-rate-select');
    const pitchEl = form.querySelector('#prof-pitch-select');
    const greetEl = form.querySelector('#prof-greeting-input');

    const testBtn = form.querySelector('#btn-prof-test-voice');
    if (testBtn) {
      testBtn.addEventListener('click', () => {
        const sample = formatMorningGreeting(nameEl.value, greetEl.value);
        speakWarm(sample, {
          voiceURI: voiceEl.value,
          rate: Number(rateEl.value) || 0.94,
          pitch: Number(pitchEl.value) || 1.0
        });
      });
    }

    const talkBtn = form.querySelector('#btn-prof-open-talk');
    if (talkBtn) {
      talkBtn.addEventListener('click', () => openTalkSheet(ctx, true));
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      writeProfile({
        name: (nameEl.value || '').trim(),
        voiceURI: voiceEl.value || '',
        rate: Number(rateEl.value) || 0.94,
        pitch: Number(pitchEl.value) || 1.0,
        morningGreeting: (greetEl.value || '').trim() || DEFAULT_MORNING_GREETING,
        onboarded: true
      });
      ctx.rerender();
      ctx.showToast('Profile & voice saved locally!');
    });
  }

  /* ============================================================
     5. PUBLIC MODULE INTERFACE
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

/* ============================================================
   JONATHAN — PHASE 2: VERSES, INSPIRING STORIES & VOICE (TTS)
   (Mood Tags, Non-Repeating Rotation, Offline Editor & Read-Aloud)
   ============================================================ */
(function () {
  window.JonathanModules = window.JonathanModules || {};

  const SEED_FLAG_KEY = 'jonathan_word_seeded_v1';
  const WORD_SUBTAB_KEY = 'jonathan_word_subtab_v1';

  const MOODS = [
    { id: 'morning', label: '🌅 Morning' },
    { id: 'anxious', label: '🌊 Anxious' },
    { id: 'lonely', label: '🕯️ Lonely' },
    { id: 'tired', label: '🌙 Tired' },
    { id: 'grateful', label: '🙏 Grateful' },
    { id: 'discouraged', label: '🌱 Discouraged' }
  ];

  /* Original paraphrases & reflections (user can add/edit exact KJV/WEB text anytime) */
  const STARTER_VERSES = [
    {
      reference: 'Lamentations 3:22–23',
      text: 'God’s compassion never runs dry; every sunrise brings fresh mercy and quiet faithfulness for the day ahead.',
      moodTags: ['morning', 'grateful'],
      keywords: ['mercy', 'sunrise', 'faithfulness', 'new day']
    },
    {
      reference: 'Psalm 118:24',
      text: 'Today is a gift shaped by God’s own hands—step into it with gratitude and quiet joy.',
      moodTags: ['morning', 'grateful'],
      keywords: ['today', 'joy', 'gift', 'start']
    },
    {
      reference: 'Philippians 4:6–7',
      text: 'Do not carry your worries alone; bring every request to God with thanksgiving, and His deep peace will guard your heart and thoughts.',
      moodTags: ['anxious', 'tired'],
      keywords: ['peace', 'worry', 'prayer', 'heart', 'mind']
    },
    {
      reference: '1 Peter 5:7',
      text: 'Hand every heavy anxiety over to God, because He genuinely watches over you and cares deeply about your life.',
      moodTags: ['anxious', 'discouraged'],
      keywords: ['anxiety', 'care', 'burden', 'trust']
    },
    {
      reference: 'Isaiah 41:10',
      text: 'Do not be afraid or lose heart—God is right beside you, strengthening your steps and holding you steady with His own hand.',
      moodTags: ['anxious', 'lonely', 'discouraged'],
      keywords: ['fear', 'strength', 'presence', 'help']
    },
    {
      reference: 'Psalm 23:1–4',
      text: 'The Lord walks with you like a faithful shepherd, leading you toward calm waters, renewing your spirit, and staying near even in dark valleys.',
      moodTags: ['lonely', 'anxious', 'tired'],
      keywords: ['shepherd', 'rest', 'valley', 'comfort']
    },
    {
      reference: 'Deuteronomy 31:8',
      text: 'The Lord goes ahead of you and walks beside you; He will never walk away or abandon you, so you do not need to fear.',
      moodTags: ['lonely', 'discouraged'],
      keywords: ['never alone', 'courage', 'guidance']
    },
    {
      reference: 'Matthew 11:28–29',
      text: 'Whenever you feel worn out and weighed down, come close to Jesus—His gentle heart offers true rest for a tired soul.',
      moodTags: ['tired', 'anxious'],
      keywords: ['rest', 'weary', 'gentle', 'soul']
    },
    {
      reference: 'Isaiah 40:31',
      text: 'Those who place their hope in the Lord find their strength renewed; they rise above exhaustion and keep moving without giving out.',
      moodTags: ['tired', 'discouraged', 'morning'],
      keywords: ['strength', 'hope', 'endurance', 'renew']
    },
    {
      reference: '1 Thessalonians 5:16–18',
      text: 'Hold on to joy, keep an ongoing conversation with God in prayer, and practice gratitude in every season of life.',
      moodTags: ['grateful', 'morning'],
      keywords: ['thanksgiving', 'prayer', 'joy']
    },
    {
      reference: 'Joshua 1:9',
      text: 'Stay strong and courageous—do not let fear or discouragement win, because the Lord your God walks with you wherever you go.',
      moodTags: ['discouraged', 'morning'],
      keywords: ['courage', 'strong', 'presence']
    },
    {
      reference: 'Psalm 34:18',
      text: 'When your heart feels heavy or bruised, God does not stay distant—He draws especially close to comfort and lift you up.',
      moodTags: ['lonely', 'discouraged'],
      keywords: ['brokenhearted', 'close', 'comfort']
    }
  ];

  /* Original retellings written in Jonathan's friendly voice */
  const STARTER_STORIES = [
    {
      title: 'The Shepherd Who Did Not Need Armor',
      reference: '1 Samuel 17',
      moodTags: ['discouraged', 'anxious', 'morning'],
      keywords: ['david', 'goliath', 'courage', 'faith', 'giants'],
      text: 'For forty mornings, an entire army stood frozen on a hillside while a towering champion mocked them from the valley below. Everyone measured the problem by its height and armor—until a young shepherd named David arrived carrying bread and cheese for his brothers.\n\nWhen King Saul tried to strap heavy bronze armor onto David, the boy could barely walk. Instead of pretending to be someone else, David stepped out with what God had already trained him to use: a wooden staff, a sling, and five smooth stones from the stream.\n\nDavid did not pretend the giant was small; he simply remembered that God was far bigger. Remembering the lion and the bear God had already helped him survive in quiet pastures gave him courage in public. Whatever oversized challenge sits in front of you today, you do not need someone else’s armor—just bring what is in your hand and trust the same faithful God.'
    },
    {
      title: 'When Elijah Needed a Nap and Warm Bread',
      reference: '1 Kings 19:1–13',
      moodTags: ['tired', 'lonely', 'discouraged'],
      keywords: ['elijah', 'burnout', 'rest', 'whisper', 'exhausted'],
      text: 'Right after one of the greatest victories of his life, the prophet Elijah hit a wall. Exhausted, frightened, and convinced he was completely alone, he walked out into the desert, sat under a solitary broom tree, and wished he could simply quit.\n\nNotice how God responded. He did not lecture Elijah or demand another heroic speech. First, God let him sleep. Then an angel gently tapped his shoulder and set fresh baked bread and a jar of water right beside him. After Elijah ate, he went right back to sleep—and God fed him a second time before asking him to walk a single mile further.\n\nLater, on the mountain, God did not speak through the roaring wind, the earthquake, or the fire, but through a quiet, gentle whisper. Sometimes the most spiritual thing you can do when you feel drained is drink water, rest well, and listen quietly—God has not given up on you, and you are never as alone as exhaustion makes you feel.'
    },
    {
      title: 'Songs at Midnight in the Inner Cell',
      reference: 'Acts 16:16–34',
      moodTags: ['grateful', 'anxious', 'lonely'],
      keywords: ['paul', 'silas', 'praise', 'midnight', 'prison', 'joy'],
      text: 'Paul and Silas had done nothing wrong—yet by nightfall they were bruised, locked in the darkest inner room of a Roman prison, with their feet clamped tightly in wooden stocks. It was the kind of night when anyone would naturally sink into bitterness or panic.\n\nAround midnight, however, the other prisoners heard something unexpected echoing down the stone corridor: Paul and Silas were praying and singing hymns to God. They did not wait for the chains to unlock before choosing gratitude; they sang right inside the locked room.\n\nSuddenly an earthquake shook the prison foundations, swinging every door wide open and loosening every chain. Even more remarkably, they stayed put to save the frightened jailer’s life, and by dawn the jailer’s whole household had discovered hope. When circumstances feel locked tight, a quiet song of trust can shift the atmosphere inside your heart long before the doors swing open.'
    },
    {
      title: 'Five Loaves in Small Hands',
      reference: 'John 6:1–14',
      moodTags: ['discouraged', 'grateful', 'tired'],
      keywords: ['loaves', 'fish', 'miracle', 'enough', 'sharing'],
      text: 'Thousands of hungry people had gathered on a green hillside far from any town, and evening was closing in. When Jesus asked His disciples how they would feed everyone, Philip immediately did the math and shook his head—even months of wages would not buy a single bite for each person.\n\nThen Andrew spotted a boy who offered his simple lunch: five small barley loaves and two fish. Compared to a crowd of thousands, it looked laughably small. Yet Jesus did not wait for more; He took what was offered, gave thanks over it, and started passing it out.\n\nBy the time every person had eaten their fill, twelve baskets of leftovers remained. On days when your energy, time, or preparation feels nowhere near enough for everything on your plate, offer what you honestly have to God with thanksgiving—He specializes in multiplying small, faithful efforts.'
    }
  ];

  const WORD_STYLES = `
    .word-sub-bar {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 4px;
      margin-bottom: 14px;
      box-shadow: var(--shadow);
    }

    .word-sub-btn {
      padding: 8px 6px;
      border-radius: 9px;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-muted);
      text-align: center;
    }

    .word-sub-btn.active {
      background: var(--primary);
      color: #ffffff;
    }

    .mood-chip-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      margin-bottom: 14px;
    }

    .mood-chip {
      padding: 7px 12px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text-muted);
      font-size: 0.8rem;
      font-weight: 600;
    }

    .mood-chip.active {
      background: var(--accent);
      border-color: var(--accent);
      color: #ffffff;
    }

    .verse-spotlight {
      background: linear-gradient(155deg, #172554 0%, #1e3a8a 60%, #2563eb 100%);
      color: #ffffff;
      border-radius: 16px;
      padding: 22px 20px;
      margin-bottom: 14px;
      box-shadow: 0 8px 24px rgba(30, 58, 138, 0.22);
      position: relative;
    }

    .verse-quote-mark {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 2.4rem;
      line-height: 0.8;
      color: rgba(253, 224, 71, 0.55);
      margin-bottom: 8px;
    }

    .verse-body-text {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 1.12rem;
      line-height: 1.65;
      color: #f8fafc;
      margin-bottom: 14px;
    }

    .verse-ref-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }

    .verse-ref-badge {
      font-size: 0.84rem;
      font-weight: 700;
      color: #fde68a;
      letter-spacing: 0.02em;
    }

    .verse-tags-row {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 10px;
    }

    .verse-tag-pill {
      font-size: 0.7rem;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.14);
      color: #e0f2fe;
      text-transform: capitalize;
    }

    .word-action-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 16px;
    }

    .btn-light-glass {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 9px 14px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.16);
      color: #ffffff;
      font-size: 0.84rem;
      font-weight: 600;
    }

    .btn-gold {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 9px 16px;
      border-radius: 10px;
      background: #facc15;
      color: #172554;
      font-size: 0.86rem;
      font-weight: 700;
    }

    /* Bored / Story Hero */
    .bored-banner {
      background: linear-gradient(135deg, #0f172a, #1e3a8a);
      color: #ffffff;
      border-radius: 16px;
      padding: 18px;
      margin-bottom: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: var(--shadow);
    }

    .story-reader-card {
      background: #fdfaf2;
      border: 1px solid #e7decb;
      border-radius: 16px;
      padding: 20px 18px;
      margin-bottom: 14px;
      box-shadow: var(--shadow);
    }

    .story-title {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 1.25rem;
      font-weight: 700;
      color: #1e3a8a;
      line-height: 1.3;
    }

    .story-ref {
      font-size: 0.82rem;
      font-weight: 600;
      color: #2563eb;
      margin-top: 4px;
      margin-bottom: 12px;
    }

    .story-paragraphs {
      font-size: 0.96rem;
      line-height: 1.72;
      color: #1e293b;
      white-space: pre-wrap;
    }

    .word-lib-item {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 13px;
      margin-bottom: 10px;
      box-shadow: var(--shadow);
    }

    .word-lib-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
    }

    .word-lib-ref {
      font-weight: 700;
      font-size: 0.92rem;
      color: var(--primary);
    }

    .word-lib-preview {
      font-size: 0.85rem;
      color: var(--text-muted);
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .tts-speed-select {
      padding: 6px 8px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.14);
      color: #ffffff;
      border: 1px solid rgba(255, 255, 255, 0.2);
      font-size: 0.78rem;
      font-weight: 600;
    }

    .tts-speed-select option {
      color: #0f172a;
      background: #ffffff;
    }

    .tts-speed-select.light-mode {
      background: var(--surface-soft);
      color: var(--primary);
      border-color: var(--border);
    }
  `;

  function injectStyles() {
    if (document.getElementById('jonathan-word-styles')) return;
    const style = document.createElement('style');
    style.id = 'jonathan-word-styles';
    style.textContent = WORD_STYLES;
    document.head.appendChild(style);
  }

  function readSavedSubTab() {
    try {
      const val = localStorage.getItem(WORD_SUBTAB_KEY);
      if (val === 'verses' || val === 'stories' || val === 'manage') return val;
    } catch (_) {}
    return 'verses';
  }

  function saveSubTab(val) {
    try { localStorage.setItem(WORD_SUBTAB_KEY, val); } catch (_) {}
  }

  /* ---------- Module State ---------- */
  const state = {
    subView: readSavedSubTab(), // 'verses' | 'stories' | 'manage'
    manageKind: 'verses',       // 'verses' | 'stories'
    verses: [],
    stories: [],
    selectedVerseMood: 'all',
    selectedStoryMood: 'all',
    currentVerseId: null,
    currentStoryId: null,
    searchManage: '',
    formOpen: false,
    editingId: null,
    editingKind: 'verses',
    confirmDeleteId: null,
    draft: null,
    isSpeaking: false,
    speakingKey: null,
    ttsRate: 0.95
  };

  /* ---------- Non-Repeating Rotation Engine ---------- */
  async function pickNextItem(list, storeName, moodFilter, currentId, ctx) {
    if (!list.length) return null;

    let pool = moodFilter === 'all'
      ? [...list]
      : list.filter((item) => Array.isArray(item.moodTags) && item.moodTags.includes(moodFilter));

    if (!pool.length) pool = [...list];

    // Avoid picking the exact same item twice in a row when alternatives exist
    if (pool.length > 1 && currentId) {
      const withoutCurrent = pool.filter((item) => item.id !== currentId);
      if (withoutCurrent.length) pool = withoutCurrent;
    }

    // Prioritize items never shown yet; otherwise pick the oldest lastShown
    const unshown = pool.filter((item) => !item.lastShown);
    let chosen;
    if (unshown.length > 0) {
      chosen = unshown[Math.floor(Math.random() * unshown.length)];
    } else {
      pool.sort((a, b) => (a.lastShown || '').localeCompare(b.lastShown || ''));
      const oldestCount = Math.min(2, pool.length);
      chosen = pool[Math.floor(Math.random() * oldestCount)];
    }

    const updated = {
      ...chosen,
      lastShown: new Date().toISOString()
    };

    await ctx.db.put(storeName, updated);
    const idx = list.findIndex((i) => i.id === updated.id);
    if (idx >= 0) list[idx] = updated;
    return updated;
  }

  /* ---------- Built-In Text-to-Speech (Read Aloud) ---------- */
  function stopSpeaking(shouldRerender, ctx) {
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    state.isSpeaking = false;
    state.speakingKey = null;
    if (shouldRerender && ctx) ctx.rerender();
  }

  function toggleSpeak(text, key, ctx) {
    if (!('speechSynthesis' in window)) {
      ctx.showToast('Read-aloud is not supported in this browser.');
      return;
    }

    if (state.isSpeaking && state.speakingKey === key) {
      stopSpeaking(true, ctx);
      return;
    }

    try { window.speechSynthesis.cancel(); } catch (_) {}

    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = state.ttsRate;
    utter.pitch = 1.0;

    state.isSpeaking = true;
    state.speakingKey = key;
    ctx.rerender();

    utter.onend = () => {
      if (state.speakingKey === key) {
        state.isSpeaking = false;
        state.speakingKey = null;
        ctx.rerender();
      }
    };

    utter.onerror = () => {
      if (state.speakingKey === key) {
        state.isSpeaking = false;
        state.speakingKey = null;
        ctx.rerender();
      }
    };

    window.speechSynthesis.speak(utter);
  }

  /* ---------- Render Sub-Views ---------- */
  function renderVersesView(ctx) {
    const moodPills = `
      <div class="mood-chip-grid">
        <button type="button" class="mood-chip ${state.selectedVerseMood === 'all' ? 'active' : ''}" data-verse-mood="all">✨ Any Mood</button>
        ${MOODS.map(
          (m) => `<button type="button" class="mood-chip ${state.selectedVerseMood === m.id ? 'active' : ''}" data-verse-mood="${m.id}">${m.label}</button>`
        ).join('')}
      </div>
    `;

    const verse =
      state.verses.find((v) => v.id === state.currentVerseId) ||
      state.verses[0] ||
      null;

    if (!verse) {
      return `
        ${moodPills}
        <section class="card empty-state">
          <div class="empty-icon">✨</div>
          <div class="empty-title">No verses in your database yet</div>
          <p class="muted">Add your favorite verses in <strong>My Library</strong> or restore the starter pack.</p>
          <div class="btn-row" style="justify-content:center;">
            <button type="button" class="btn btn-primary" data-word-goto-add="verses">+ Add a Verse</button>
            <button type="button" class="btn btn-soft" id="btn-word-seed-again">Load Starter Pack</button>
          </div>
        </section>
      `;
    }

    const speakKey = `verse_${verse.id}`;
    const isReadingThis = state.isSpeaking && state.speakingKey === speakKey;

    return `
      ${moodPills}

      <section class="verse-spotlight">
        <div class="verse-quote-mark">“</div>
        <div class="verse-body-text">${ctx.escapeHtml(verse.text)}</div>
        <div class="verse-ref-row">
          <span class="verse-ref-badge">— ${ctx.escapeHtml(verse.reference)}</span>
          <span style="font-size:0.74rem;color:rgba(255,255,255,0.75);">
            ${state.selectedVerseMood === 'all' ? 'All moods' : `Mood: ${state.selectedVerseMood}`}
          </span>
        </div>

        ${
          Array.isArray(verse.moodTags) && verse.moodTags.length
            ? `<div class="verse-tags-row">
                 ${verse.moodTags.map((t) => `<span class="verse-tag-pill">${ctx.escapeHtml(t)}</span>`).join('')}
               </div>`
            : ''
        }

        <div class="word-action-row">
          <button type="button" class="btn-gold" id="btn-next-verse">✨ Another Verse</button>
          <button type="button" class="btn-light-glass" id="btn-speak-verse">
            ${isReadingThis ? '⏹ Stop Reading' : '🔊 Read Aloud'}
          </button>
          <select id="verse-tts-rate" class="tts-speed-select" aria-label="Reading speed">
            <option value="0.85" ${state.ttsRate === 0.85 ? 'selected' : ''}>0.85x</option>
            <option value="0.95" ${state.ttsRate === 0.95 ? 'selected' : ''}>Normal</option>
            <option value="1.15" ${state.ttsRate === 1.15 ? 'selected' : ''}>1.15x</option>
          </select>
        </div>
      </section>

      <section class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <div>
          <div class="card-title" style="font-size:0.94rem;">Feeling bored or need encouragement?</div>
          <p class="muted" style="font-size:0.82rem;">Jonathan can tell you an inspiring Bible story from your local collection.</p>
        </div>
        <button type="button" class="btn btn-primary" id="btn-jump-bored-story">📖 Tell Me a Story</button>
      </section>
    `;
  }

  function renderStoriesView(ctx) {
    const story =
      state.stories.find((s) => s.id === state.currentStoryId) ||
      state.stories[0] ||
      null;

    const moodPills = `
      <div class="mood-chip-grid">
        <button type="button" class="mood-chip ${state.selectedStoryMood === 'all' ? 'active' : ''}" data-story-mood="all">📚 Any Mood</button>
        ${MOODS.map(
          (m) => `<button type="button" class="mood-chip ${state.selectedStoryMood === m.id ? 'active' : ''}" data-story-mood="${m.id}">${m.label}</button>`
        ).join('')}
      </div>
    `;

    const boredBanner = `
      <section class="bored-banner">
        <div>
          <div style="font-size:1.05rem;font-weight:700;">Bored or need a fresh spark?</div>
          <div style="font-size:0.84rem;color:#cbd5e1;margin-top:2px;">
            Tap below and Jonathan will pick an inspiring Bible story you haven't heard recently.
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" class="btn-gold" id="btn-bored-pick-story">✨ I'm Bored — Tell Me a Story</button>
        </div>
      </section>
    `;

    if (!story) {
      return `
        ${boredBanner}
        <section class="card empty-state">
          <div class="empty-icon">📜</div>
          <div class="empty-title">No stories saved yet</div>
          <p class="muted">Write your own inspiring Bible stories in <strong>My Library</strong> or load the starter stories.</p>
          <div class="btn-row" style="justify-content:center;">
            <button type="button" class="btn btn-primary" data-word-goto-add="stories">+ Write a Story</button>
            <button type="button" class="btn btn-soft" id="btn-word-seed-again">Load Starter Pack</button>
          </div>
        </section>
      `;
    }

    const speakKey = `story_${story.id}`;
    const isReadingThis = state.isSpeaking && state.speakingKey === speakKey;

    return `
      ${boredBanner}
      ${moodPills}

      <article class="story-reader-card">
        <div class="story-title">${ctx.escapeHtml(story.title)}</div>
        <div class="story-ref">📖 ${ctx.escapeHtml(story.reference || 'Bible Story')}</div>
        <div class="story-paragraphs">${ctx.escapeHtml(story.text)}</div>

        ${
          Array.isArray(story.moodTags) && story.moodTags.length
            ? `<div class="slot-badges" style="margin-top:14px;">
                 ${story.moodTags.map((t) => `<span class="chip" style="text-transform:capitalize;">${ctx.escapeHtml(t)}</span>`).join('')}
               </div>`
            : ''
        }

        <div class="btn-row" style="margin-top:16px;align-items:center;">
          <button type="button" class="btn btn-primary" id="btn-speak-story">
            ${isReadingThis ? '⏹ Stop Reading' : '🔊 Read Story Aloud'}
          </button>
          <select id="story-tts-rate" class="tts-speed-select light-mode" aria-label="Reading speed">
            <option value="0.85" ${state.ttsRate === 0.85 ? 'selected' : ''}>0.85x</option>
            <option value="0.95" ${state.ttsRate === 0.95 ? 'selected' : ''}>Normal</option>
            <option value="1.15" ${state.ttsRate === 1.15 ? 'selected' : ''}>1.15x</option>
          </select>
          <button type="button" class="btn btn-soft" id="btn-another-story">Next Story →</button>
        </div>
      </article>
    `;
  }

  function renderManageForm(ctx) {
    const isStory = state.editingKind === 'stories';
    const d = state.draft || {
      title: '',
      reference: '',
      text: '',
      moodTags: ['morning'],
      keywordsText: ''
    };

    return `
      <div class="back-bar">
        <button type="button" id="btn-word-form-cancel" class="btn-back">← My Library</button>
        <span class="muted" style="font-weight:600;">
          ${state.editingId ? 'Edit' : 'Add'} ${isStory ? 'Story' : 'Verse'}
        </span>
      </div>

      <form id="word-item-form" class="card">
        ${
          isStory
            ? `<div class="form-group">
                 <label class="form-label" for="word-title">Story Title *</label>
                 <input id="word-title" class="form-input" type="text" required placeholder="e.g., Courage in the Lions' Den" value="${ctx.escapeHtml(d.title || '')}" />
               </div>`
            : ''
        }

        <div class="form-group">
          <label class="form-label" for="word-ref">Bible Reference *</label>
          <input id="word-ref" class="form-input" type="text" required placeholder="${isStory ? 'e.g., Daniel 6' : 'e.g., Psalm 23:1 (KJV)'}" value="${ctx.escapeHtml(d.reference || '')}" />
        </div>

        <div class="form-group">
          <label class="form-label" for="word-text">${isStory ? 'Story Text (in your own words) *' : 'Verse Text *'}</label>
          <textarea id="word-text" class="form-textarea" style="min-height:${isStory ? '180px' : '110px'};" required placeholder="${isStory ? 'Write the inspiring story in your own words...' : 'Paste a public-domain verse (KJV / WEB) or personal reflection...'}">${ctx.escapeHtml(d.text || '')}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Mood Tags</label>
          <div class="mood-chip-grid" style="margin-bottom:4px;">
            ${MOODS.map((m) => {
              const selected = Array.isArray(d.moodTags) && d.moodTags.includes(m.id);
              return `<button type="button" class="mood-chip ${selected ? 'active' : ''}" data-draft-mood="${m.id}">${m.label}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="word-keywords">Keywords (comma separated)</label>
          <input id="word-keywords" class="form-input" type="text" placeholder="e.g., peace, courage, exam, trust" value="${ctx.escapeHtml(d.keywordsText || '')}" />
        </div>

        <div class="btn-row">
          <button type="submit" class="btn btn-primary" style="flex:1;">
            ${state.editingId ? 'Save Changes' : `Save ${isStory ? 'Story' : 'Verse'}`}
          </button>
        </div>
      </form>
    `;
  }

  function renderManageView(ctx) {
    if (state.formOpen) return renderManageForm(ctx);

    const isStory = state.manageKind === 'stories';
    const rawList = isStory ? state.stories : state.verses;
    const q = state.searchManage.trim().toLowerCase();
    const list = q
      ? rawList.filter((item) => {
          const blob = `${item.title || ''} ${item.reference || ''} ${item.text || ''} ${(item.moodTags || []).join(' ')} ${(item.keywords || []).join(' ')}`.toLowerCase();
          return blob.includes(q);
        })
      : rawList;

    const listHtml =
      list.length === 0
        ? `<section class="card empty-state">
             <div class="empty-icon">${isStory ? '📜' : '✨'}</div>
             <div class="empty-title">No matching ${isStory ? 'stories' : 'verses'}</div>
             <p class="muted">Tap the button above to add your own trusted offline content.</p>
           </section>`
        : list
            .map((item) => {
              const isConfirm = state.confirmDeleteId === item.id;
              return `
                <div class="word-lib-item">
                  <div class="word-lib-top">
                    <div>
                      <div class="word-lib-ref">
                        ${isStory ? ctx.escapeHtml(item.title) : ctx.escapeHtml(item.reference)}
                      </div>
                      ${isStory ? `<div class="muted" style="font-size:0.76rem;">${ctx.escapeHtml(item.reference || '')}</div>` : ''}
                    </div>
                    <div style="display:flex;gap:6px;flex-shrink:0;">
                      <button type="button" class="btn btn-soft" style="padding:5px 9px;font-size:0.75rem;" data-word-edit="${item.id}">Edit</button>
                      ${
                        isConfirm
                          ? `<button type="button" class="btn btn-danger" style="padding:5px 9px;font-size:0.75rem;" data-word-confirm-del="${item.id}">Delete?</button>`
                          : `<button type="button" class="btn btn-soft" style="padding:5px 9px;font-size:0.75rem;color:var(--danger);" data-word-del="${item.id}">✕</button>`
                      }
                    </div>
                  </div>
                  <div class="word-lib-preview">${ctx.escapeHtml(item.text)}</div>
                  ${
                    Array.isArray(item.moodTags) && item.moodTags.length
                      ? `<div class="slot-badges" style="margin-top:8px;">
                           ${item.moodTags.map((t) => `<span class="chip" style="text-transform:capitalize;">${ctx.escapeHtml(t)}</span>`).join('')}
                         </div>`
                      : ''
                  }
                </div>
              `;
            })
            .join('');

    return `
      <div class="schedule-toolbar">
        <div class="segmented">
          <button type="button" class="segmented-btn ${!isStory ? 'active' : ''}" data-manage-kind="verses">Verses (${state.verses.length})</button>
          <button type="button" class="segmented-btn ${isStory ? 'active' : ''}" data-manage-kind="stories">Stories (${state.stories.length})</button>
        </div>
        <button type="button" id="btn-word-add-new" class="btn btn-primary">+ Add ${isStory ? 'Story' : 'Verse'}</button>
      </div>

      <section class="card" style="padding:12px;">
        <input
          id="word-manage-search"
          class="form-input"
          type="search"
          placeholder="Search your ${isStory ? 'stories' : 'verses'} by keyword, mood, or book..."
          value="${ctx.escapeHtml(state.searchManage)}"
        />
      </section>

      <div id="word-manage-list">${listHtml}</div>
    `;
  }

  /* ---------- Seeding Starter Content (First Run Only) ---------- */
  async function seedStarterDatabase(ctx, force = false) {
    let alreadySeeded = false;
    try { alreadySeeded = localStorage.getItem(SEED_FLAG_KEY) === '1'; } catch (_) {}

    const existingVerses = await ctx.db.getAll(ctx.STORES.VERSES);
    const existingStories = await ctx.db.getAll(ctx.STORES.STORIES);

    if (!force && (alreadySeeded || existingVerses.length > 0 || existingStories.length > 0)) {
      return;
    }

    if (existingVerses.length === 0) {
      for (const v of STARTER_VERSES) {
        await ctx.db.put(ctx.STORES.VERSES, {
          id: ctx.db.generateId('verse'),
          reference: v.reference,
          text: v.text,
          moodTags: [...v.moodTags],
          keywords: [...v.keywords],
          lastShown: ''
        });
      }
    }

    if (existingStories.length === 0) {
      for (const s of STARTER_STORIES) {
        await ctx.db.put(ctx.STORES.STORIES, {
          id: ctx.db.generateId('story'),
          title: s.title,
          reference: s.reference,
          text: s.text,
          moodTags: [...s.moodTags],
          keywords: [...s.keywords],
          lastShown: ''
        });
      }
    }

    try { localStorage.setItem(SEED_FLAG_KEY, '1'); } catch (_) {}
  }

  /* ---------- Public Module Interface ---------- */
  window.JonathanModules.word = {
    async load(ctx) {
      injectStyles();
      await seedStarterDatabase(ctx, false);
      state.verses = await ctx.db.getAll(ctx.STORES.VERSES);
      state.stories = await ctx.db.getAll(ctx.STORES.STORIES);

      if (!state.currentVerseId && state.verses.length > 0) {
        const picked = await pickNextItem(state.verses, ctx.STORES.VERSES, 'all', null, ctx);
        if (picked) state.currentVerseId = picked.id;
      }
      if (!state.currentStoryId && state.stories.length > 0) {
        state.currentStoryId = state.stories[0].id;
      }
    },

    stopVoice() {
      stopSpeaking(false, null);
    },

    render(ctx) {
      injectStyles();
      const nav = `
        <div class="word-sub-bar">
          <button type="button" class="word-sub-btn ${state.subView === 'verses' ? 'active' : ''}" data-word-sub="verses">✨ Verses</button>
          <button type="button" class="word-sub-btn ${state.subView === 'stories' ? 'active' : ''}" data-word-sub="stories">📖 Stories</button>
          <button type="button" class="word-sub-btn ${state.subView === 'manage' ? 'active' : ''}" data-word-sub="manage">🗂️ My Library</button>
        </div>
      `;

      let body = '';
      if (state.subView === 'stories') body = renderStoriesView(ctx);
      else if (state.subView === 'manage') body = renderManageView(ctx);
      else body = renderVersesView(ctx);

      return nav + body;
    },

    bindEvents(container, ctx) {
      // Sub-tab switching
      container.querySelectorAll('[data-word-sub]').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopSpeaking(false, null);
          state.subView = btn.dataset.wordSub;
          state.formOpen = false;
          state.confirmDeleteId = null;
          saveSubTab(state.subView);
          ctx.rerender();
        });
      });

      // Reload starter pack button (if empty)
      const reseedBtn = container.querySelector('#btn-word-seed-again');
      if (reseedBtn) {
        reseedBtn.addEventListener('click', async () => {
          await seedStarterDatabase(ctx, true);
          await ctx.refreshData();
          ctx.rerender();
          ctx.showToast('Starter verses and stories loaded!');
        });
      }

      container.querySelectorAll('[data-word-goto-add]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.subView = 'manage';
          saveSubTab('manage');
          state.manageKind = btn.dataset.wordGotoAdd;
          state.editingKind = state.manageKind;
          state.editingId = null;
          state.draft = { title: '', reference: '', text: '', moodTags: ['morning'], keywordsText: '' };
          state.formOpen = true;
          ctx.rerender();
        });
      });

      /* ----- Verses Tab Events ----- */
      if (state.subView === 'verses') {
        container.querySelectorAll('[data-verse-mood]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            stopSpeaking(false, null);
            state.selectedVerseMood = btn.dataset.verseMood;
            const picked = await pickNextItem(
              state.verses,
              ctx.STORES.VERSES,
              state.selectedVerseMood,
              state.currentVerseId,
              ctx
            );
            if (picked) state.currentVerseId = picked.id;
            ctx.rerender();
          });
        });

        const nextBtn = container.querySelector('#btn-next-verse');
        if (nextBtn) {
          nextBtn.addEventListener('click', async () => {
            stopSpeaking(false, null);
            const picked = await pickNextItem(
              state.verses,
              ctx.STORES.VERSES,
              state.selectedVerseMood,
              state.currentVerseId,
              ctx
            );
            if (picked) state.currentVerseId = picked.id;
            ctx.rerender();
          });
        }

        const speakBtn = container.querySelector('#btn-speak-verse');
        if (speakBtn) {
          speakBtn.addEventListener('click', () => {
            const verse = state.verses.find((v) => v.id === state.currentVerseId);
            if (verse) {
              toggleSpeak(`${verse.reference}. ${verse.text}`, `verse_${verse.id}`, ctx);
            }
          });
        }

        const rateSel = container.querySelector('#verse-tts-rate');
        if (rateSel) {
          rateSel.addEventListener('change', () => {
            state.ttsRate = Number(rateSel.value) || 0.95;
          });
        }

        const jumpStory = container.querySelector('#btn-jump-bored-story');
        if (jumpStory) {
          jumpStory.addEventListener('click', async () => {
            stopSpeaking(false, null);
            state.subView = 'stories';
            saveSubTab('stories');
            const picked = await pickNextItem(
              state.stories,
              ctx.STORES.STORIES,
              state.selectedStoryMood,
              state.currentStoryId,
              ctx
            );
            if (picked) state.currentStoryId = picked.id;
            ctx.rerender();
          });
        }
      }

      /* ----- Stories Tab Events ----- */
      if (state.subView === 'stories') {
        const pickStory = async () => {
          stopSpeaking(false, null);
          const picked = await pickNextItem(
            state.stories,
            ctx.STORES.STORIES,
            state.selectedStoryMood,
            state.currentStoryId,
            ctx
          );
          if (picked) state.currentStoryId = picked.id;
          ctx.rerender();
        };

        const boredBtn = container.querySelector('#btn-bored-pick-story');
        const anotherBtn = container.querySelector('#btn-another-story');
        if (boredBtn) boredBtn.addEventListener('click', pickStory);
        if (anotherBtn) anotherBtn.addEventListener('click', pickStory);

        container.querySelectorAll('[data-story-mood]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            state.selectedStoryMood = btn.dataset.storyMood;
            await pickStory();
          });
        });

        const speakStoryBtn = container.querySelector('#btn-speak-story');
        if (speakStoryBtn) {
          speakStoryBtn.addEventListener('click', () => {
            const story = state.stories.find((s) => s.id === state.currentStoryId);
            if (story) {
              toggleSpeak(`${story.title}. ${story.text}`, `story_${story.id}`, ctx);
            }
          });
        }

        const rateSel = container.querySelector('#story-tts-rate');
        if (rateSel) {
          rateSel.addEventListener('change', () => {
            state.ttsRate = Number(rateSel.value) || 0.95;
          });
        }
      }

      /* ----- Manage / Offline Editor Events ----- */
      if (state.subView === 'manage') {
        if (state.formOpen) {
          const syncDraft = () => {
            const t = container.querySelector('#word-title');
            const r = container.querySelector('#word-ref');
            const x = container.querySelector('#word-text');
            const k = container.querySelector('#word-keywords');
            if (t) state.draft.title = t.value;
            if (r) state.draft.reference = r.value;
            if (x) state.draft.text = x.value;
            if (k) state.draft.keywordsText = k.value;
          };

          const cancelBtn = container.querySelector('#btn-word-form-cancel');
          if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
              state.formOpen = false;
              state.editingId = null;
              state.draft = null;
              ctx.rerender();
            });
          }

          container.querySelectorAll('[data-draft-mood]').forEach((btn) => {
            btn.addEventListener('click', () => {
              syncDraft();
              const m = btn.dataset.draftMood;
              const set = new Set(state.draft.moodTags || []);
              if (set.has(m)) set.delete(m);
              else set.add(m);
              state.draft.moodTags = Array.from(set);
              ctx.rerender();
            });
          });

          const form = container.querySelector('#word-item-form');
          if (form) {
            form.addEventListener('submit', async (e) => {
              e.preventDefault();
              syncDraft();
              const isStory = state.editingKind === 'stories';
              const storeName = isStory ? ctx.STORES.STORIES : ctx.STORES.VERSES;
              const list = isStory ? state.stories : state.verses;
              const existing = state.editingId ? list.find((i) => i.id === state.editingId) : null;

              const keywords = (state.draft.keywordsText || '')
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);

              const record = {
                id: existing ? existing.id : ctx.db.generateId(isStory ? 'story' : 'verse'),
                ...(isStory ? { title: (state.draft.title || '').trim() || 'Untitled Story' } : {}),
                reference: (state.draft.reference || '').trim(),
                text: (state.draft.text || '').trim(),
                moodTags: (state.draft.moodTags && state.draft.moodTags.length) ? state.draft.moodTags : ['morning'],
                keywords,
                lastShown: existing?.lastShown || ''
              };

              await ctx.db.put(storeName, record);
              state.formOpen = false;
              state.editingId = null;
              state.draft = null;
              await ctx.refreshData();
              if (isStory) state.currentStoryId = record.id;
              else state.currentVerseId = record.id;
              ctx.rerender();
              ctx.showToast(`${isStory ? 'Story' : 'Verse'} saved offline!`);
            });
          }
          return;
        }

        container.querySelectorAll('[data-manage-kind]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.manageKind = btn.dataset.manageKind;
            state.confirmDeleteId = null;
            ctx.rerender();
          });
        });

        const addBtn = container.querySelector('#btn-word-add-new');
        if (addBtn) {
          addBtn.addEventListener('click', () => {
            state.editingKind = state.manageKind;
            state.editingId = null;
            state.draft = { title: '', reference: '', text: '', moodTags: ['morning'], keywordsText: '' };
            state.formOpen = true;
            ctx.rerender();
          });
        }

        const searchEl = container.querySelector('#word-manage-search');
        if (searchEl) {
          searchEl.addEventListener('input', () => {
            state.searchManage = searchEl.value;
            const listEl = container.querySelector('#word-manage-list');
            if (!listEl) return;
            const temp = document.createElement('div');
            temp.innerHTML = renderManageView(ctx);
            const fresh = temp.querySelector('#word-manage-list');
            if (fresh) {
              listEl.innerHTML = fresh.innerHTML;
              bindManageItemButtons(listEl, ctx);
            }
          });
        }

        bindManageItemButtons(container, ctx);
      }
    }
  };

  function bindManageItemButtons(scope, ctx) {
    const isStory = state.manageKind === 'stories';
    const storeName = isStory ? ctx.STORES.STORIES : ctx.STORES.VERSES;
    const list = isStory ? state.stories : state.verses;

    scope.querySelectorAll('[data-word-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = list.find((i) => i.id === btn.dataset.wordEdit);
        if (!item) return;
        state.editingKind = state.manageKind;
        state.editingId = item.id;
        state.draft = {
          title: item.title || '',
          reference: item.reference || '',
          text: item.text || '',
          moodTags: [...(item.moodTags || [])],
          keywordsText: (item.keywords || []).join(', ')
        };
        state.formOpen = true;
        ctx.rerender();
      });
    });

    scope.querySelectorAll('[data-word-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.confirmDeleteId = btn.dataset.wordDel;
        ctx.rerender();
      });
    });

    scope.querySelectorAll('[data-word-confirm-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.wordConfirmDel;
        await ctx.db.delete(storeName, id);
        if (state.currentVerseId === id) state.currentVerseId = null;
        if (state.currentStoryId === id) state.currentStoryId = null;
        state.confirmDeleteId = null;
        await ctx.refreshData();
        ctx.rerender();
        ctx.showToast('Deleted.');
      });
    });
  }
})();

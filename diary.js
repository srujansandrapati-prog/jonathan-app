/* ============================================================
   JONATHAN — TASK 1.3: INTERACTIVE PRAYER & BIBLE DIARY BOOK
   (Improved Touch Swipe, Quick Flick & Tappable Corner)
   ============================================================ */
(function () {
  window.JonathanModules = window.JonathanModules || {};

  const DIARY_STYLES = `
    .diary-nav-pills {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 4px;
      margin-bottom: 14px;
      box-shadow: var(--shadow);
    }

    .diary-pill-btn {
      padding: 8px 4px;
      border-radius: 9px;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-muted);
      text-align: center;
      transition: background 0.15s ease, color 0.15s ease;
    }

    .diary-pill-btn.active {
      background: var(--primary);
      color: #ffffff;
    }

    /* Book Stage & 3D Perspective */
    .book-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .book-stage {
      position: relative;
      width: 100%;
      max-width: 430px;
      height: 500px;
      perspective: 1600px;
      touch-action: pan-y;
      user-select: none;
      -webkit-user-select: none;
      margin-bottom: 14px;
    }

    /* Ribbon Bookmark */
    .book-ribbon {
      position: absolute;
      top: -6px;
      right: 22px;
      z-index: 25;
      background: linear-gradient(180deg, #b91c1c, #991b1b);
      color: #fef3c7;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.03em;
      padding: 7px 10px 12px;
      border-radius: 4px 4px 0 0;
      clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%);
      box-shadow: 0 4px 10px rgba(15, 23, 42, 0.25);
      transition: transform 0.15s ease;
    }

    .book-ribbon:active {
      transform: translateY(3px);
    }

    /* Base Sheet & Flipping Leaf */
    .book-layer {
      position: absolute;
      inset: 0;
      border-radius: 6px 16px 16px 6px;
      overflow: hidden;
    }

    .book-base {
      z-index: 1;
      box-shadow:
        4px 0 0 #efe7d5,
        7px 0 0 #e5dac3,
        10px 0 0 #dbd0b8,
        0 14px 28px rgba(15, 23, 42, 0.18);
    }

    .book-leaf {
      z-index: 10;
      transform-origin: left center;
      transform-style: preserve-3d;
      will-change: transform;
      border-radius: 6px 16px 16px 6px;
    }

    .book-leaf.animating {
      transition: transform 0.34s cubic-bezier(0.22, 0.85, 0.3, 1);
    }

    .leaf-face {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      border-radius: 6px 16px 16px 6px;
      overflow: hidden;
    }

    .leaf-back {
      transform: rotateY(180deg);
      background: linear-gradient(90deg, #f3ebda 0%, #fbf6ea 80%, #e7decb 100%);
      box-shadow: inset -14px 0 24px rgba(15, 23, 42, 0.12);
    }

    .leaf-shade {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(90deg, rgba(15, 23, 42, 0.18), rgba(15, 23, 42, 0.02));
      opacity: 0;
      transition: opacity 0.18s ease;
    }

    /* Book Cover */
    .diary-cover {
      height: 100%;
      width: 100%;
      background: linear-gradient(145deg, #172554 0%, #1e3a8a 55%, #1d4ed8 100%);
      color: #fef3c7;
      padding: 24px 22px 24px 34px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      box-shadow: inset 14px 0 18px rgba(0, 0, 0, 0.35);
    }

    .diary-cover::before {
      content: "";
      position: absolute;
      left: 16px;
      top: 0;
      bottom: 0;
      width: 2px;
      background: rgba(254, 243, 199, 0.2);
    }

    .cover-frame {
      flex: 1;
      border: 1.5px solid rgba(253, 224, 71, 0.45);
      border-radius: 10px;
      padding: 24px 18px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 12px;
    }

    .cover-emblem {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      border: 1.5px solid rgba(253, 224, 71, 0.65);
      display: grid;
      place-items: center;
      font-size: 1.6rem;
      background: rgba(255, 255, 255, 0.06);
    }

    .cover-title {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 1.65rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      line-height: 1.2;
      color: #fef9c3;
    }

    .cover-sub {
      font-size: 0.86rem;
      color: rgba(254, 249, 195, 0.82);
    }

    .cover-stats {
      margin-top: 6px;
      font-size: 0.78rem;
      padding: 4px 12px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.12);
      color: #fde68a;
    }

    .cover-open-btn {
      margin-top: 14px;
      padding: 10px 18px;
      border-radius: 999px;
      background: #facc15;
      color: #172554;
      font-weight: 700;
      font-size: 0.88rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
    }

    .cover-hint {
      font-size: 0.74rem;
      color: rgba(254, 249, 195, 0.7);
      margin-top: 8px;
    }

    /* Realistic Paper Page */
    .diary-paper {
      height: 100%;
      width: 100%;
      background-color: #fdfaf2;
      background-image:
        linear-gradient(90deg, rgba(15, 23, 42, 0.11) 0%, rgba(15, 23, 42, 0.02) 6%, transparent 14%),
        repeating-linear-gradient(
          to bottom,
          transparent 0px,
          transparent 29px,
          rgba(148, 163, 184, 0.22) 29px,
          rgba(148, 163, 184, 0.22) 30px
        );
      background-position: 0 0, 0 58px;
      color: #1e293b;
      padding: 20px 18px 28px 34px;
      display: flex;
      flex-direction: column;
      position: relative;
    }

    .diary-paper::before {
      content: "";
      position: absolute;
      left: 24px;
      top: 0;
      bottom: 0;
      width: 1px;
      background: rgba(239, 68, 68, 0.26);
    }

    .paper-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
      border-bottom: 1.5px solid rgba(30, 58, 138, 0.18);
      padding-bottom: 8px;
      margin-bottom: 10px;
    }

    .paper-date {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 0.96rem;
      font-weight: 700;
      color: #1e3a8a;
      line-height: 1.25;
    }

    .paper-time {
      font-size: 0.74rem;
      color: #64748b;
      margin-top: 2px;
    }

    .paper-edit-btn {
      font-size: 0.74rem;
      font-weight: 600;
      padding: 4px 9px;
      border-radius: 999px;
      background: rgba(30, 58, 138, 0.08);
      color: #1e3a8a;
      flex-shrink: 0;
    }

    .paper-body {
      flex: 1;
      overflow-y: auto;
      padding-right: 4px;
      font-family: "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive;
      font-size: 0.94rem;
      line-height: 30px;
      color: #1e293b;
    }

    .paper-passage {
      display: inline-block;
      font-family: Georgia, "Times New Roman", serif;
      font-style: italic;
      font-weight: 700;
      font-size: 0.88rem;
      line-height: 1.4;
      color: #1d4ed8;
      background: rgba(37, 99, 235, 0.08);
      padding: 3px 10px;
      border-radius: 6px;
      margin-bottom: 10px;
    }

    .paper-section-label {
      font-family: system-ui, sans-serif;
      font-size: 0.68rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #64748b;
      line-height: 1.4;
      margin-top: 6px;
    }

    .paper-text {
      white-space: pre-wrap;
      word-break: break-word;
      margin-bottom: 8px;
    }

    .paper-prayer {
      margin-top: 8px;
      padding: 8px 10px;
      border-left: 3px solid #93c5fd;
      background: rgba(239, 246, 255, 0.65);
      border-radius: 0 8px 8px 0;
      font-size: 0.9rem;
      line-height: 26px;
    }

    .paper-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.72rem;
      color: #94a3b8;
      padding-top: 6px;
      margin-top: auto;
    }

    .paper-cont-tag {
      font-style: italic;
      color: #64748b;
      font-weight: 600;
    }

    /* Tappable Corner Curl */
    .corner-tap-next {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 48px;
      height: 48px;
      z-index: 6;
      background: linear-gradient(135deg, transparent 52%, rgba(148, 163, 184, 0.25) 52%, #efe6d3 64%);
      border-radius: 10px 0 16px 0;
    }

    .corner-tap-prev {
      position: absolute;
      left: 0;
      bottom: 0;
      width: 44px;
      height: 44px;
      z-index: 6;
      background: transparent;
    }

    .paper-empty-today {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 10px;
      padding: 16px 8px;
      font-family: system-ui, sans-serif;
    }

    /* Book Controls Bar */
    .book-controls {
      width: 100%;
      max-width: 430px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 10px;
    }

    .book-nav-btn {
      padding: 9px 14px;
      border-radius: 10px;
      background: var(--surface);
      border: 1px solid var(--border);
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--primary);
      box-shadow: var(--shadow);
    }

    .book-nav-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .book-page-counter {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-muted);
      text-align: center;
    }

    .book-gesture-tip {
      font-size: 0.76rem;
      color: var(--text-muted);
      text-align: center;
      margin-bottom: 6px;
    }

    /* Calendar Picker */
    .cal-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }

    .cal-month-label {
      font-size: 1rem;
      font-weight: 700;
      color: var(--primary);
    }

    .cal-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 6px;
    }

    .cal-dow {
      text-align: center;
      font-size: 0.74rem;
      font-weight: 700;
      color: var(--text-muted);
      padding-bottom: 4px;
    }

    .cal-cell {
      aspect-ratio: 1;
      border-radius: 10px;
      border: 1px solid transparent;
      background: var(--surface-soft);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--text);
      position: relative;
    }

    .cal-cell.empty {
      background: transparent;
      pointer-events: none;
    }

    .cal-cell.is-today {
      border-color: var(--accent);
      color: var(--accent);
    }

    .cal-cell.has-entry {
      background: var(--accent-soft);
      color: var(--primary);
      border-color: #bfdbfe;
    }

    .cal-cell.selected {
      background: var(--primary);
      color: #ffffff;
      border-color: var(--primary);
    }

    .cal-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent);
      margin-top: 2px;
    }

    .cal-cell.selected .cal-dot {
      background: #facc15;
    }

    /* Search Results */
    .search-result-card {
      width: 100%;
      text-align: left;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px;
      margin-bottom: 10px;
      box-shadow: var(--shadow);
    }

    .search-result-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }

    .search-result-date {
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--primary);
    }

    .search-result-passage {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--accent);
    }

    .search-snippet {
      font-size: 0.86rem;
      color: var(--text-muted);
      line-height: 1.45;
      margin-top: 4px;
    }

    .diary-hl {
      background: #fef08a;
      color: #0f172a;
      padding: 0 2px;
      border-radius: 3px;
      font-weight: 600;
    }
  `;

  function injectStyles() {
    if (document.getElementById('jonathan-diary-styles')) return;
    const style = document.createElement('style');
    style.id = 'jonathan-diary-styles';
    style.textContent = DIARY_STYLES;
    document.head.appendChild(style);
  }

  /* ---------- Date & Text Utilities ---------- */
  function toLocalDateStr(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function toLocalTimeStr(d = new Date()) {
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function formatLongDate(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  function formatShortTime(time24) {
    if (!time24 || !time24.includes(':')) return '';
    const [hStr, mStr] = time24.split(':');
    let h = Number(hStr);
    const period = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${mStr} ${period}`;
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlightMatches(text, query, escapeHtml) {
    const safe = escapeHtml(text || '');
    const q = (query || '').trim();
    if (!q) return safe;
    const rx = new RegExp(`(${escapeRegex(q)})`, 'gi');
    return safe.replace(rx, '<mark class="diary-hl">$1</mark>');
  }

  /* ---------- Smart Multi-Page Pagination ---------- */
  function splitTextChunks(text, maxUnits) {
    const clean = (text || '').trim();
    if (!clean) return [];
    const tokens = clean.split(/(\s+)/);
    const chunks = [];
    let current = '';
    let units = 0;

    for (const token of tokens) {
      const nlCount = (token.match(/\n/g) || []).length;
      const tokenUnits = token.length + nlCount * 42;
      if (units + tokenUnits > maxUnits && current.trim().length > 0) {
        chunks.push(current.trim());
        current = token.trimStart();
        units = current.length;
      } else {
        current += token;
        units += tokenUnits;
      }
    }
    if (current.trim().length > 0) chunks.push(current.trim());
    return chunks;
  }

  function buildBookPages(entries) {
    const sorted = [...entries].sort((a, b) => {
      const cmp = (a.date || '').localeCompare(b.date || '');
      if (cmp !== 0) return cmp;
      return (a.time || '').localeCompare(b.time || '');
    });

    const pages = [{ type: 'cover', totalEntries: sorted.length }];
    const todayStr = toLocalDateStr();
    let hasToday = false;

    for (const entry of sorted) {
      if (entry.date === todayStr) hasToday = true;

      const msgChunks = splitTextChunks(entry.message, 420);
      const prayerChunks = splitTextChunks(entry.prayerNote, 360);
      const entryPages = [];

      if (msgChunks.length === 0 && prayerChunks.length === 0) {
        entryPages.push({
          type: 'entry',
          entry,
          messagePart: '',
          prayerPart: '',
          isContinuation: false
        });
      } else {
        msgChunks.forEach((chunk, idx) => {
          entryPages.push({
            type: 'entry',
            entry,
            messagePart: chunk,
            prayerPart: '',
            isContinuation: idx > 0
          });
        });

        if (prayerChunks.length > 0) {
          const lastPage = entryPages[entryPages.length - 1];
          const firstPrayer = prayerChunks[0];
          const canFitOnLast =
            lastPage &&
            lastPage.messagePart.length + firstPrayer.length < 370 &&
            prayerChunks.length === 1;

          if (canFitOnLast) {
            lastPage.prayerPart = firstPrayer;
          } else {
            prayerChunks.forEach((pChunk, pIdx) => {
              entryPages.push({
                type: 'entry',
                entry,
                messagePart: '',
                prayerPart: pChunk,
                isContinuation: entryPages.length > 0 || pIdx > 0
              });
            });
          }
        }
      }

      entryPages.forEach((pg, idx) => {
        pg.partNumber = idx + 1;
        pg.partTotal = entryPages.length;
        pages.push(pg);
      });
    }

    if (!hasToday) {
      pages.push({ type: 'blank-today', date: todayStr });
    }

    return pages;
  }

  /* ---------- Module State ---------- */
  const now = new Date();
  const state = {
    subView: 'book', // 'book' | 'calendar' | 'search' | 'write'
    entries: [],
    pages: [],
    pageIndex: 0,
    isFlipping: false,
    calYear: now.getFullYear(),
    calMonth: now.getMonth(),
    selectedCalDate: toLocalDateStr(),
    searchQuery: '',
    editingId: null,
    confirmDelete: false,
    draft: null
  };

  function createDraft(dateStr = toLocalDateStr()) {
    return {
      date: dateStr,
      time: toLocalTimeStr(),
      passage: '',
      message: '',
      prayerNote: ''
    };
  }

  function findPageIndexForDate(dateStr) {
    const idx = state.pages.findIndex(
      (p) => (p.type === 'entry' && p.entry.date === dateStr) || (p.type === 'blank-today' && p.date === dateStr)
    );
    return idx >= 0 ? idx : state.pages.length - 1;
  }

  function findPageIndexForEntryId(entryId) {
    const idx = state.pages.findIndex((p) => p.type === 'entry' && p.entry.id === entryId);
    return idx >= 0 ? idx : 0;
  }

  /* ---------- Render Single Page Face ---------- */
  function renderPageFace(page, pageNum, escapeHtml) {
    if (!page || page.type === 'cover') {
      const count = page?.totalEntries || 0;
      return `
        <div class="diary-cover">
          <div class="cover-frame">
            <div class="cover-emblem">✝️</div>
            <div class="cover-title">Prayer &amp; Bible<br/>Diary</div>
            <div class="cover-sub">Jonathan • Personal Journal</div>
            <div class="cover-stats">${count} ${count === 1 ? 'entry' : 'entries'} saved locally</div>
            <button type="button" class="cover-open-btn" data-diary-open-book>Open Diary →</button>
            <div class="cover-hint">Swipe left anywhere to open</div>
          </div>
        </div>
      `;
    }

    if (page.type === 'blank-today') {
      return `
        <div class="diary-paper">
          <div class="paper-header">
            <div>
              <div class="paper-date">${formatLongDate(page.date)}</div>
              <div class="paper-time">Today's page</div>
            </div>
          </div>
          <div class="paper-empty-today">
            <div style="font-size:2rem;">📖</div>
            <div style="font-weight:700;color:var(--primary);font-size:1rem;">Fresh page for today</div>
            <p class="muted" style="font-size:0.86rem;">Record the Bible passage you read, the message you received from God, and your prayer note.</p>
            <button type="button" class="btn btn-primary" data-diary-write-date="${page.date}">✍️ Write Today's Entry</button>
          </div>
          <div class="paper-footer">
            <span>Page ${pageNum}</span>
            <span>Jonathan Diary</span>
          </div>
          ${pageNum > 0 ? '<button type="button" class="corner-tap-prev" data-diary-corner-prev aria-label="Previous page"></button>' : ''}
          ${pageNum < state.pages.length - 1 ? '<button type="button" class="corner-tap-next" data-diary-corner-next aria-label="Next page"></button>' : ''}
        </div>
      `;
    }

    const e = page.entry;
    const hasMore = page.partNumber < page.partTotal;
    return `
      <div class="diary-paper">
        <div class="paper-header">
          <div>
            <div class="paper-date">
              ${formatLongDate(e.date)}
              ${page.isContinuation ? '<span style="font-weight:400;font-size:0.8rem;color:#64748b;"> (cont.)</span>' : ''}
            </div>
            <div class="paper-time">${formatShortTime(e.time)}${page.partTotal > 1 ? ` • Part ${page.partNumber} of ${page.partTotal}` : ''}</div>
          </div>
          <button type="button" class="paper-edit-btn" data-diary-edit="${e.id}">Edit</button>
        </div>

        <div class="paper-body">
          ${!page.isContinuation && e.passage ? `<div class="paper-passage">📖 ${escapeHtml(e.passage)}</div>` : ''}
          ${
            page.messagePart
              ? `${!page.isContinuation ? '<div class="paper-section-label">Message Received</div>' : ''}
                 <div class="paper-text">${escapeHtml(page.messagePart)}</div>`
              : ''
          }
          ${
            page.prayerPart
              ? `<div class="paper-section-label">Prayer Note</div>
                 <div class="paper-prayer">${escapeHtml(page.prayerPart)}</div>`
              : ''
          }
        </div>

        <div class="paper-footer">
          <span>Page ${pageNum}</span>
          ${hasMore ? '<span class="paper-cont-tag">Continued on next page →</span>' : '<span>Amen</span>'}
        </div>
        ${pageNum > 0 ? '<button type="button" class="corner-tap-prev" data-diary-corner-prev aria-label="Previous page"></button>' : ''}
        ${pageNum < state.pages.length - 1 ? '<button type="button" class="corner-tap-next" data-diary-corner-next aria-label="Next page"></button>' : ''}
      </div>
    `;
  }

  /* ---------- Sub-Views ---------- */
  function renderBookView(ctx) {
    const total = state.pages.length;
    if (state.pageIndex >= total) state.pageIndex = total - 1;
    if (state.pageIndex < 0) state.pageIndex = 0;

    const currentPage = state.pages[state.pageIndex];
    const pageLabel = state.pageIndex === 0 ? 'Cover' : `Page ${state.pageIndex} of ${total - 1}`;

    return `
      <div class="book-wrapper">
        <div class="book-stage" id="diary-book-stage">
          <button type="button" class="book-ribbon" id="diary-ribbon-today" title="Jump to Today">Today</button>
          <div class="book-layer book-base" id="diary-book-base">
            ${renderPageFace(currentPage, state.pageIndex, ctx.escapeHtml)}
          </div>
          <div class="book-layer book-leaf" id="diary-book-leaf" style="display:none;">
            <div class="leaf-face leaf-front" id="diary-leaf-front"></div>
            <div class="leaf-face leaf-back"></div>
            <div class="leaf-shade" id="diary-leaf-shade"></div>
          </div>
        </div>

        <div class="book-controls">
          <button type="button" class="book-nav-btn" id="diary-prev-btn" ${state.pageIndex === 0 ? 'disabled' : ''}>‹ Prev</button>
          <div class="book-page-counter">${pageLabel}</div>
          <button type="button" class="book-nav-btn" id="diary-next-btn" ${state.pageIndex >= total - 1 ? 'disabled' : ''}>Next ›</button>
        </div>
        <div class="book-gesture-tip">Swipe, flick, or tap the folded corner to turn • Red ribbon jumps to Today</div>
      </div>
    `;
  }

  function renderCalendarView(ctx) {
    const year = state.calYear;
    const month = state.calMonth;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthTitle = new Date(year, month, 1).toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric'
    });
    const todayStr = toLocalDateStr();

    const byDate = {};
    for (const e of state.entries) {
      byDate[e.date] = (byDate[e.date] || 0) + 1;
    }

    let cells = '';
    for (let i = 0; i < firstDay; i++) {
      cells += '<div class="cal-cell empty"></div>';
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const hasEntry = Boolean(byDate[ds]);
      const cls = [
        'cal-cell',
        ds === todayStr ? 'is-today' : '',
        hasEntry ? 'has-entry' : '',
        ds === state.selectedCalDate ? 'selected' : ''
      ]
        .filter(Boolean)
        .join(' ');
      cells += `<button type="button" class="${cls}" data-cal-date="${ds}">${d}${hasEntry ? '<span class="cal-dot"></span>' : ''}</button>`;
    }

    const selEntries = state.entries.filter((e) => e.date === state.selectedCalDate);

    return `
      <section class="card">
        <div class="cal-header">
          <button type="button" class="btn btn-soft" id="cal-prev-month">‹</button>
          <div class="cal-month-label">${monthTitle}</div>
          <button type="button" class="btn btn-soft" id="cal-next-month">›</button>
        </div>

        <div class="cal-grid">
          ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
            .map((d) => `<div class="cal-dow">${d}</div>`)
            .join('')}
          ${cells}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <h3 class="card-title">${formatLongDate(state.selectedCalDate)}</h3>
          ${selEntries.length ? `<span class="badge-ok">${selEntries.length} saved</span>` : ''}
        </div>
        ${
          selEntries.length > 0
            ? `<p class="muted" style="margin-bottom:10px;">Tap below to open this day's page in your diary book, or add another note.</p>
               <div class="btn-row">
                 <button type="button" class="btn btn-primary" data-cal-open-book="${state.selectedCalDate}">📖 Open in Diary Book</button>
                 <button type="button" class="btn btn-soft" data-diary-write-date="${state.selectedCalDate}">+ Add Another Entry</button>
               </div>`
            : `<p class="muted">No diary entry recorded for this day yet.</p>
               <div class="btn-row">
                 <button type="button" class="btn btn-primary" data-diary-write-date="${state.selectedCalDate}">✍️ Write Entry for This Day</button>
               </div>`
        }
      </section>
    `;
  }

  function renderSearchView(ctx) {
    const q = state.searchQuery.trim().toLowerCase();
    const matches = q
      ? state.entries.filter((e) => {
          const blob = `${e.passage || ''} ${e.message || ''} ${e.prayerNote || ''} ${formatLongDate(e.date)}`.toLowerCase();
          return blob.includes(q);
        })
      : [...state.entries].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    const resultsHtml =
      matches.length === 0
        ? `<section class="card empty-state">
             <div class="empty-icon">🔍</div>
             <div class="empty-title">${q ? `No entries matching "${ctx.escapeHtml(state.searchQuery)}"` : 'No diary entries yet'}</div>
             <p class="muted">${q ? 'Try searching another word or Bible book name.' : 'Tap Write above to save your first reflection.'}</p>
           </section>`
        : matches
            .map((e) => {
              const previewSource = e.message || e.prayerNote || '';
              const previewText = previewSource.length > 160 ? previewSource.slice(0, 160) + '…' : previewSource;
              return `
                <button type="button" class="search-result-card" data-search-open="${e.id}">
                  <div class="search-result-meta">
                    <span class="search-result-date">${highlightMatches(formatLongDate(e.date), state.searchQuery, ctx.escapeHtml)}</span>
                    ${e.passage ? `<span class="search-result-passage">📖 ${highlightMatches(e.passage, state.searchQuery, ctx.escapeHtml)}</span>` : ''}
                  </div>
                  ${previewText ? `<div class="search-snippet">${highlightMatches(previewText, state.searchQuery, ctx.escapeHtml)}</div>` : ''}
                  ${
                    e.prayerNote && q && e.prayerNote.toLowerCase().includes(q) && !previewText.toLowerCase().includes(q)
                      ? `<div class="search-snippet"><em>Prayer:</em> ${highlightMatches(e.prayerNote.slice(0, 140), state.searchQuery, ctx.escapeHtml)}</div>`
                      : ''
                  }
                </button>
              `;
            })
            .join('');

    return `
      <section class="card" style="padding:14px;">
        <label class="form-label" for="diary-search-input">Search by keyword or Bible book</label>
        <input
          id="diary-search-input"
          class="form-input"
          type="search"
          placeholder='Try "peace", "Psalms", "John"...'
          value="${ctx.escapeHtml(state.searchQuery)}"
        />
        <div class="muted" style="font-size:0.78rem;margin-top:6px;">
          ${q ? `Found ${matches.length} matching ${matches.length === 1 ? 'entry' : 'entries'}. Tap any result to open its page.` : `Showing all ${matches.length} entries (newest first).`}
        </div>
      </section>
      <div id="diary-search-results">${resultsHtml}</div>
    `;
  }

  function renderWriteView(ctx) {
    const draft = state.draft || createDraft();
    const isEditing = Boolean(state.editingId);

    return `
      <form id="diary-entry-form" class="card">
        <div class="card-header">
          <h3 class="card-title">${isEditing ? 'Edit Diary Entry' : 'New Diary Entry'}</h3>
          ${
            isEditing
              ? state.confirmDelete
                ? '<button type="button" id="diary-confirm-delete" class="btn btn-danger" style="padding:6px 10px;font-size:0.8rem;">Tap to Delete</button>'
                : '<button type="button" id="diary-delete-btn" class="btn btn-danger" style="padding:6px 10px;font-size:0.8rem;">Delete</button>'
              : ''
          }
        </div>

        <div class="time-grid form-group">
          <div>
            <label class="form-label" for="diary-date">Date *</label>
            <input id="diary-date" class="form-input" type="date" required value="${ctx.escapeHtml(draft.date)}" />
          </div>
          <div>
            <label class="form-label" for="diary-time">Time</label>
            <input id="diary-time" class="form-input" type="time" value="${ctx.escapeHtml(draft.time)}" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="diary-passage">What I Read (Book &amp; Chapter)</label>
          <input
            id="diary-passage"
            class="form-input"
            type="text"
            placeholder="e.g., Psalms 23, John 15:1-12"
            value="${ctx.escapeHtml(draft.passage)}"
          />
        </div>

        <div class="form-group">
          <label class="form-label" for="diary-message">Message Received from God *</label>
          <textarea
            id="diary-message"
            class="form-textarea"
            style="min-height:130px;"
            required
            placeholder="Write what stood out to you or what God spoke to your heart today..."
          >${ctx.escapeHtml(draft.message)}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label" for="diary-prayer">Prayer Note (optional)</label>
          <textarea
            id="diary-prayer"
            class="form-textarea"
            placeholder="Write a personal prayer, gratitude, or request..."
          >${ctx.escapeHtml(draft.prayerNote)}</textarea>
        </div>

        <div class="btn-row">
          <button type="button" id="diary-cancel-btn" class="btn btn-soft">Cancel</button>
          <button type="submit" class="btn btn-primary" style="flex:1;">
            ${isEditing ? 'Update Entry' : 'Save to Diary'}
          </button>
        </div>
      </form>
    `;
  }

  /* ---------- Responsive Touch & Mouse 3D Page Flip Controller ---------- */
  function attachBookFlipper(container, ctx) {
    const stage = container.querySelector('#diary-book-stage');
    const baseEl = container.querySelector('#diary-book-base');
    const leafEl = container.querySelector('#diary-book-leaf');
    const leafFront = container.querySelector('#diary-leaf-front');
    const leafShade = container.querySelector('#diary-leaf-shade');
    if (!stage || !baseEl || !leafEl || !leafFront) return;

    function finishFlip(targetIndex) {
      state.pageIndex = targetIndex;
      state.isFlipping = false;
      ctx.rerender();
    }

    function animateFlip(direction, customTarget) {
      if (state.isFlipping) return;
      const targetIndex =
        typeof customTarget === 'number'
          ? customTarget
          : direction === 'next'
          ? state.pageIndex + 1
          : state.pageIndex - 1;

      if (targetIndex < 0 || targetIndex >= state.pages.length || targetIndex === state.pageIndex) {
        return;
      }

      state.isFlipping = true;
      leafEl.style.display = 'block';
      leafEl.classList.remove('animating');

      if (direction === 'next') {
        leafFront.innerHTML = renderPageFace(state.pages[state.pageIndex], state.pageIndex, ctx.escapeHtml);
        baseEl.innerHTML = renderPageFace(state.pages[targetIndex], targetIndex, ctx.escapeHtml);
        leafEl.style.transform = 'rotateY(0deg)';
        leafShade.style.opacity = '0.24';
        leafEl.offsetWidth;
        leafEl.classList.add('animating');
        leafEl.style.transform = 'rotateY(-180deg)';
      } else {
        leafFront.innerHTML = renderPageFace(state.pages[targetIndex], targetIndex, ctx.escapeHtml);
        baseEl.innerHTML = renderPageFace(state.pages[state.pageIndex], state.pageIndex, ctx.escapeHtml);
        leafEl.style.transform = 'rotateY(-180deg)';
        leafShade.style.opacity = '0.24';
        leafEl.offsetWidth;
        leafEl.classList.add('animating');
        leafEl.style.transform = 'rotateY(0deg)';
      }

      let done = false;
      const complete = () => {
        if (done) return;
        done = true;
        finishFlip(targetIndex);
      };
      leafEl.addEventListener('transitionend', complete, { once: true });
      setTimeout(complete, 400);
    }

    // Buttons & Tappable Corners
    const prevBtn = container.querySelector('#diary-prev-btn');
    const nextBtn = container.querySelector('#diary-next-btn');
    if (prevBtn) prevBtn.addEventListener('click', () => animateFlip('prev'));
    if (nextBtn) nextBtn.addEventListener('click', () => animateFlip('next'));

    const openBookBtn = container.querySelector('[data-diary-open-book]');
    if (openBookBtn) openBookBtn.addEventListener('click', () => animateFlip('next', 1));

    container.querySelectorAll('[data-diary-corner-next]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        animateFlip('next');
      });
    });

    container.querySelectorAll('[data-diary-corner-prev]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        animateFlip('prev');
      });
    });

    // Ribbon Bookmark -> Jump to Today
    const ribbonBtn = container.querySelector('#diary-ribbon-today');
    if (ribbonBtn) {
      ribbonBtn.addEventListener('click', () => {
        const todayIdx = findPageIndexForDate(toLocalDateStr());
        if (todayIdx === state.pageIndex) {
          ctx.showToast("You're already on today's page!");
          return;
        }
        animateFlip(todayIdx > state.pageIndex ? 'next' : 'prev', todayIdx);
      });
    }

    // Shared Gesture Engine (Touch + Mouse)
    let tracking = false;
    let lockMode = null; // null | 'flip' | 'scroll'
    let dragDirection = null;
    let startX = 0;
    let startY = 0;
    let lastDx = 0;
    let startTime = 0;
    let lastProgress = 0;
    let currentAngle = 0;
    let canScrollBody = false;
    let lastTouchTime = 0;

    function startGesture(clientX, clientY, target) {
      if (state.isFlipping) return false;
      if (target.closest('button, a, input, textarea')) return false;
      const bodyEl = target.closest('.paper-body');
      canScrollBody = Boolean(bodyEl && bodyEl.scrollHeight > bodyEl.clientHeight + 4);

      tracking = true;
      lockMode = null;
      dragDirection = null;
      startX = clientX;
      startY = clientY;
      lastDx = 0;
      startTime = Date.now();
      lastProgress = 0;
      currentAngle = 0;
      return true;
    }

    function moveGesture(clientX, clientY, rawEvent) {
      if (!tracking || state.isFlipping) return;
      const dx = clientX - startX;
      const dy = clientY - startY;
      lastDx = dx;

      if (!lockMode) {
        // Only yield to vertical scrolling if the page text actually overflows
        if (canScrollBody && Math.abs(dy) > Math.abs(dx) * 1.4 && Math.abs(dy) > 10) {
          lockMode = 'scroll';
          return;
        }
        if (Math.abs(dx) < 6) return;
        if (canScrollBody && Math.abs(dx) < Math.abs(dy) * 0.7) return;

        if (dx < 0 && state.pageIndex < state.pages.length - 1) {
          dragDirection = 'next';
          leafFront.innerHTML = renderPageFace(state.pages[state.pageIndex], state.pageIndex, ctx.escapeHtml);
          baseEl.innerHTML = renderPageFace(state.pages[state.pageIndex + 1], state.pageIndex + 1, ctx.escapeHtml);
        } else if (dx > 0 && state.pageIndex > 0) {
          dragDirection = 'prev';
          leafFront.innerHTML = renderPageFace(state.pages[state.pageIndex - 1], state.pageIndex - 1, ctx.escapeHtml);
          baseEl.innerHTML = renderPageFace(state.pages[state.pageIndex], state.pageIndex, ctx.escapeHtml);
        } else {
          return;
        }

        lockMode = 'flip';
        leafEl.classList.remove('animating');
        leafEl.style.display = 'block';
      }

      if (lockMode !== 'flip') return;
      if (rawEvent && rawEvent.cancelable) rawEvent.preventDefault();

      const width = stage.clientWidth || 320;
      if (dragDirection === 'next') {
        lastProgress = Math.min(1, Math.max(0, -dx / (width * 0.85)));
        currentAngle = -lastProgress * 180;
      } else {
        lastProgress = Math.min(1, Math.max(0, dx / (width * 0.85)));
        currentAngle = -180 + lastProgress * 180;
      }

      leafEl.style.transform = `rotateY(${currentAngle}deg)`;
      leafShade.style.opacity = String(Math.sin(lastProgress * Math.PI) * 0.42);
    }

    function endGesture() {
      if (!tracking) return;
      tracking = false;

      if (lockMode !== 'flip') {
        lockMode = null;
        return;
      }
      lockMode = null;

      const elapsed = Math.max(1, Date.now() - startTime);
      const velocity = Math.abs(lastDx) / elapsed; // px per ms
      const isQuickFlick = Math.abs(lastDx) > 26 && velocity > 0.22;
      const shouldTurn = lastProgress > 0.14 || isQuickFlick;

      const target =
        dragDirection === 'next'
          ? shouldTurn
            ? state.pageIndex + 1
            : state.pageIndex
          : shouldTurn
          ? state.pageIndex - 1
          : state.pageIndex;

      const finalAngle =
        dragDirection === 'next' ? (shouldTurn ? -180 : 0) : shouldTurn ? 0 : -180;

      if (Math.abs(currentAngle - finalAngle) < 3) {
        finishFlip(target);
        return;
      }

      state.isFlipping = true;
      leafEl.classList.add('animating');
      leafEl.style.transform = `rotateY(${finalAngle}deg)`;
      leafShade.style.opacity = '0';

      let done = false;
      const complete = () => {
        if (done) return;
        done = true;
        finishFlip(target);
      };
      leafEl.addEventListener('transitionend', complete, { once: true });
      setTimeout(complete, 380);
    }

    // Native Touch Events (prevents Chrome from stealing swipes)
    stage.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        lastTouchTime = Date.now();
        startGesture(e.touches[0].clientX, e.touches[0].clientY, e.target);
      },
      { passive: true }
    );

    stage.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length !== 1) return;
        moveGesture(e.touches[0].clientX, e.touches[0].clientY, e);
      },
      { passive: false }
    );

    stage.addEventListener('touchend', endGesture, { passive: true });
    stage.addEventListener('touchcancel', endGesture, { passive: true });

    // Desktop Mouse Fallback
    stage.addEventListener('mousedown', (e) => {
      if (Date.now() - lastTouchTime < 500) return;
      if (e.button !== 0) return;
      startGesture(e.clientX, e.clientY, e.target);
    });

    const onMouseMove = (e) => {
      if (!tracking) return;
      moveGesture(e.clientX, e.clientY, e);
    };
    const onMouseUp = () => {
      if (!tracking) return;
      endGesture();
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }

  /* ---------- Public Module Interface ---------- */
  window.JonathanModules.diary = {
    async load(ctx) {
      injectStyles();
      state.entries = await ctx.db.getAll(ctx.STORES.DIARY_ENTRIES);
      state.pages = buildBookPages(state.entries);
    },

    openWriteForm(dateStr = toLocalDateStr()) {
      state.editingId = null;
      state.confirmDelete = false;
      state.draft = createDraft(dateStr);
      state.subView = 'write';
    },

    render(ctx) {
      injectStyles();
      if (!state.pages.length) state.pages = buildBookPages(state.entries);

      const nav = `
        <div class="diary-nav-pills">
          <button type="button" class="diary-pill-btn ${state.subView === 'book' ? 'active' : ''}" data-diary-sub="book">📖 Book</button>
          <button type="button" class="diary-pill-btn ${state.subView === 'calendar' ? 'active' : ''}" data-diary-sub="calendar">📅 Dates</button>
          <button type="button" class="diary-pill-btn ${state.subView === 'search' ? 'active' : ''}" data-diary-sub="search">🔍 Search</button>
          <button type="button" class="diary-pill-btn ${state.subView === 'write' ? 'active' : ''}" data-diary-sub="write">✍️ Write</button>
        </div>
      `;

      let body = '';
      if (state.subView === 'calendar') body = renderCalendarView(ctx);
      else if (state.subView === 'search') body = renderSearchView(ctx);
      else if (state.subView === 'write') body = renderWriteView(ctx);
      else body = renderBookView(ctx);

      return nav + body;
    },

    bindEvents(container, ctx) {
      container.querySelectorAll('[data-diary-sub]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.diarySub;
          if (next === 'write') {
            state.editingId = null;
            state.confirmDelete = false;
            state.draft = createDraft();
          }
          state.subView = next;
          ctx.rerender();
        });
      });

      if (state.subView === 'book') {
        attachBookFlipper(container, ctx);

        container.querySelectorAll('[data-diary-write-date]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.openWriteForm(btn.dataset.diaryWriteDate);
            ctx.rerender();
          });
        });

        container.querySelectorAll('[data-diary-edit]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const entry = state.entries.find((e) => e.id === btn.dataset.diaryEdit);
            if (!entry) return;
            state.editingId = entry.id;
            state.confirmDelete = false;
            state.draft = {
              date: entry.date,
              time: entry.time || toLocalTimeStr(),
              passage: entry.passage || '',
              message: entry.message || '',
              prayerNote: entry.prayerNote || ''
            };
            state.subView = 'write';
            ctx.rerender();
          });
        });
      }

      if (state.subView === 'calendar') {
        const prevM = container.querySelector('#cal-prev-month');
        const nextM = container.querySelector('#cal-next-month');
        if (prevM) {
          prevM.addEventListener('click', () => {
            state.calMonth -= 1;
            if (state.calMonth < 0) { state.calMonth = 11; state.calYear -= 1; }
            ctx.rerender();
          });
        }
        if (nextM) {
          nextM.addEventListener('click', () => {
            state.calMonth += 1;
            if (state.calMonth > 11) { state.calMonth = 0; state.calYear += 1; }
            ctx.rerender();
          });
        }
        container.querySelectorAll('[data-cal-date]').forEach((cell) => {
          cell.addEventListener('click', () => {
            const ds = cell.dataset.calDate;
            state.selectedCalDate = ds;
            const hasEntry = state.entries.some((e) => e.date === ds);
            if (hasEntry) {
              state.pageIndex = findPageIndexForDate(ds);
              state.subView = 'book';
            }
            ctx.rerender();
          });
        });
        container.querySelectorAll('[data-cal-open-book]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.pageIndex = findPageIndexForDate(btn.dataset.calOpenBook);
            state.subView = 'book';
            ctx.rerender();
          });
        });
        container.querySelectorAll('[data-diary-write-date]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.openWriteForm(btn.dataset.diaryWriteDate);
            ctx.rerender();
          });
        });
      }

      if (state.subView === 'search') {
        const input = container.querySelector('#diary-search-input');
        if (input) {
          input.addEventListener('input', () => {
            state.searchQuery = input.value;
            const resultsEl = container.querySelector('#diary-search-results');
            if (!resultsEl) return;
            const temp = document.createElement('div');
            temp.innerHTML = renderSearchView(ctx);
            const freshResults = temp.querySelector('#diary-search-results');
            if (freshResults) {
              resultsEl.innerHTML = freshResults.innerHTML;
              resultsEl.querySelectorAll('[data-search-open]').forEach((card) => {
                card.addEventListener('click', () => {
                  state.pageIndex = findPageIndexForEntryId(card.dataset.searchOpen);
                  state.subView = 'book';
                  ctx.rerender();
                });
              });
            }
          });
        }
        container.querySelectorAll('[data-search-open]').forEach((card) => {
          card.addEventListener('click', () => {
            state.pageIndex = findPageIndexForEntryId(card.dataset.searchOpen);
            state.subView = 'book';
            ctx.rerender();
          });
        });
      }

      if (state.subView === 'write') {
        const cancelBtn = container.querySelector('#diary-cancel-btn');
        if (cancelBtn) {
          cancelBtn.addEventListener('click', () => {
            state.editingId = null;
            state.confirmDelete = false;
            state.subView = 'book';
            ctx.rerender();
          });
        }

        const delBtn = container.querySelector('#diary-delete-btn');
        if (delBtn) {
          delBtn.addEventListener('click', () => {
            state.confirmDelete = true;
            ctx.rerender();
          });
        }

        const confirmDel = container.querySelector('#diary-confirm-delete');
        if (confirmDel) {
          confirmDel.addEventListener('click', async () => {
            await ctx.db.delete(ctx.STORES.DIARY_ENTRIES, state.editingId);
            state.editingId = null;
            state.confirmDelete = false;
            await ctx.refreshData();
            state.pageIndex = Math.max(0, state.pages.length - 1);
            state.subView = 'book';
            ctx.rerender();
            ctx.showToast('Diary entry deleted.');
          });
        }

        const form = container.querySelector('#diary-entry-form');
        if (form) {
          form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const date = container.querySelector('#diary-date').value || toLocalDateStr();
            const time = container.querySelector('#diary-time').value || toLocalTimeStr();
            const passage = container.querySelector('#diary-passage').value.trim();
            const message = container.querySelector('#diary-message').value.trim();
            const prayerNote = container.querySelector('#diary-prayer').value.trim();

            if (!message) {
              ctx.showToast('Please write the message you received.');
              return;
            }

            const existing = state.editingId
              ? state.entries.find((item) => item.id === state.editingId)
              : null;
            const nowIso = new Date().toISOString();

            const record = {
              id: existing ? existing.id : ctx.db.generateId('diary'),
              date,
              time,
              passage,
              message,
              prayerNote,
              createdAt: existing?.createdAt || nowIso,
              updatedAt: nowIso
            };

            await ctx.db.put(ctx.STORES.DIARY_ENTRIES, record);
            state.editingId = null;
            state.confirmDelete = false;
            await ctx.refreshData();
            state.pageIndex = findPageIndexForEntryId(record.id);
            state.subView = 'book';
            ctx.rerender();
            ctx.showToast('Saved to your diary!');
          });
        }
      }
    }
  };
})();

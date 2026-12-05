import './styles/main.css';
import './styles/slots.css';
import { db, STORES } from './services/db.js';
import { isNativePlatform, getPlatformName } from './services/platform.js';
import { todayView } from './views/todayView.js';

const TABS = [
  { id: 'today', label: 'Today', icon: '☀️' },
  { id: 'diary', label: 'Diary', icon: '📖' },
  { id: 'word', label: 'Word', icon: '✨' },
  { id: 'media', label: 'Media', icon: '🎵' },
  { id: 'more', label: 'More', icon: '⚙️' }
];

const state = {
  activeTab: 'today',
  sidebarCollapsed: false,
  dbReady: false,
  dbError: null,
  counts: {}
};

function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.classList.remove('visible');
  }, 2400);
}

async function refreshCounts() {
  try {
    await db.open();
    state.counts = await db.getCounts();
    state.dbReady = true;
    state.dbError = null;
  } catch (err) {
    state.dbReady = false;
    state.dbError = err?.message || 'Could not open local database';
  }
}

function switchTab(tabId) {
  state.activeTab = tabId;
  if (tabId === 'today') {
    todayView.resetToList();
  }
  render();
}

function renderTabContent() {
  switch (state.activeTab) {
    case 'today':
      return todayView.render();

    case 'diary':
      return `
        <section class="card">
          <div class="card-header">
            <h2 class="card-title">Prayer &amp; Bible Diary</h2>
            <span class="badge-ok">${state.counts.diary_entries ?? 0} entries</span>
          </div>
          <p class="muted">
            Coming next in <strong>Task 1.3</strong>: your realistic page-flip diary
            book, marked-date calendar picker, keyword search with highlights,
            and daily reflection form.
          </p>
        </section>
      `;

    case 'word':
      return `
        <section class="card">
          <div class="card-header">
            <h2 class="card-title">Verses &amp; Bible Stories</h2>
            <span class="badge-ok">${(state.counts.verses ?? 0) + (state.counts.stories ?? 0)} items</span>
          </div>
          <p class="muted">
            Coming in <strong>Phase 2</strong>: mood-tagged Bible verses,
            non-repeating rotation, and inspiring stories whenever you tap
            "I'm bored."
          </p>
        </section>
      `;

    case 'media':
      return `
        <section class="card">
          <div class="card-header">
            <h2 class="card-title">Local Media Library</h2>
            <span class="badge-ok">${state.counts.media_library ?? 0} files</span>
          </div>
          <p class="muted">
            Coming in <strong>Task 1.5</strong>: save your own exercise photos,
            videos, and songs locally and attach them directly to any daily slot.
          </p>
        </section>
      `;

    case 'more': {
      const storeCards = Object.values(STORES)
        .map(
          (name) => `
            <div class="stat-box">
              <div class="stat-label">${name}</div>
              <div class="stat-value">${state.counts[name] ?? 0}</div>
            </div>
          `
        )
        .join('');

      return `
        <section class="card">
          <div class="card-header">
            <h2 class="card-title">System &amp; Offline Storage</h2>
            <span class="badge-ok">${state.dbReady ? 'Connected' : 'Error'}</span>
          </div>
          <p class="muted">
            Platform: <strong>${getPlatformName()}</strong>
            (${isNativePlatform() ? 'Capacitor Native' : 'GitHub Pages Web Preview'})
          </p>
          ${state.dbError ? `<p style="color:var(--danger);margin-top:8px;">${state.dbError}</p>` : ''}
          <div class="status-grid">${storeCards}</div>
        </section>

        <section class="card">
          <div class="card-header">
            <h2 class="card-title">Coming Soon Here</h2>
          </div>
          <p class="muted">
            Study &amp; timer history (Task 1.4), single-file Backup Export &amp;
            Import (Task 5.1), and Android Alarm permissions (Phase 4).
          </p>
        </section>
      `;
    }

    default:
      return '';
  }
}

function renderNavButtons() {
  return TABS.map(
    (tab) => `
      <button
        class="nav-btn ${state.activeTab === tab.id ? 'active' : ''}"
        data-tab="${tab.id}"
        aria-label="${tab.label}"
      >
        <span class="nav-icon" aria-hidden="true">${tab.icon}</span>
        <span class="nav-label">${tab.label}</span>
      </button>
    `
  ).join('');
}

function render() {
  const app = document.getElementById('app');
  const platformLabel = isNativePlatform() ? 'Android App' : 'Web Preview';

  app.innerHTML = `
    <div class="app-shell ${state.sidebarCollapsed ? 'sidebar-collapsed' : ''}">
      <header class="topbar">
        <div class="brand">
          <button id="sidebar-toggle" class="sidebar-toggle" title="Toggle sidebar" aria-label="Toggle sidebar">
            ☰
          </button>
          <div class="brand-mark">J</div>
          <div>
            <div class="brand-title">Jonathan</div>
            <div class="brand-sub">Daily Companion</div>
          </div>
        </div>
        <span class="platform-pill">${platformLabel}</span>
      </header>

      <div class="workspace">
        <aside class="sidebar" aria-label="Primary navigation">
          ${renderNavButtons()}
        </aside>

        <main id="main-content" class="main-content">
          ${renderTabContent()}
        </main>
      </div>

      <nav class="bottom-nav" aria-label="Mobile navigation">
        ${renderNavButtons()}
      </nav>

      <div id="toast" class="toast" role="status" aria-live="polite"></div>
    </div>
  `;

  app.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  const toggleBtn = document.getElementById('sidebar-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      render();
    });
  }

  const mainEl = document.getElementById('main-content');
  if (state.activeTab === 'today' && mainEl) {
    todayView.bindEvents(mainEl, {
      rerender: render,
      showToast,
      switchTab,
      refreshCounts
    });
  }
}

async function init() {
  await refreshCounts();
  await todayView.load();
  render();
}

init();

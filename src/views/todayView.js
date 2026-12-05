import {
  WEEKDAYS,
  escapeHtml,
  getTodayKey,
  formatTime12h,
  formatTimeRange,
  formatDaysSummary,
  getSlotStatusToday,
  slotsService
} from '../services/slotsService.js';

const viewState = {
  mode: 'list', // 'list' | 'form' | 'detail'
  filterMode: 'day', // 'day' | 'all'
  selectedDay: getTodayKey(),
  activeSlotId: null,
  editingSlotId: null,
  confirmDelete: false,
  slots: [],
  formDraft: null
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFormattedDate() {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function createEmptyDraft() {
  return {
    name: '',
    startTime: '06:00',
    endTime: '',
    repeatDays: [...WEEKDAYS],
    notes: '',
    flags: { alarm: false, diary: false, timer: false },
    alarmConfig: { challenge: 'math', difficulty: 'medium' }
  };
}

function syncDraftFromDom(container) {
  if (!viewState.formDraft) return;
  const nameEl = container.querySelector('#slot-name');
  const startEl = container.querySelector('#slot-start');
  const endEl = container.querySelector('#slot-end');
  const notesEl = container.querySelector('#slot-notes');
  const alarmEl = container.querySelector('#flag-alarm');
  const diaryEl = container.querySelector('#flag-diary');
  const timerEl = container.querySelector('#flag-timer');
  const challengeEl = container.querySelector('#alarm-challenge');
  const difficultyEl = container.querySelector('#alarm-difficulty');

  if (nameEl) viewState.formDraft.name = nameEl.value;
  if (startEl) viewState.formDraft.startTime = startEl.value;
  if (endEl) viewState.formDraft.endTime = endEl.value;
  if (notesEl) viewState.formDraft.notes = notesEl.value;
  if (alarmEl) viewState.formDraft.flags.alarm = alarmEl.checked;
  if (diaryEl) viewState.formDraft.flags.diary = diaryEl.checked;
  if (timerEl) viewState.formDraft.flags.timer = timerEl.checked;
  if (challengeEl) viewState.formDraft.alarmConfig.challenge = challengeEl.value;
  if (difficultyEl) viewState.formDraft.alarmConfig.difficulty = difficultyEl.value;
}

function renderBadges(slot) {
  const badges = [];
  if (slot.flags?.alarm) {
    badges.push('<span class="chip chip-alarm">⏰ Alarm</span>');
  }
  if (slot.flags?.diary) {
    badges.push('<span class="chip chip-diary">📖 Diary</span>');
  }
  if (slot.flags?.timer) {
    badges.push('<span class="chip chip-timer">⏱️ Timer</span>');
  }
  return badges.length ? `<div class="slot-badges">${badges.join('')}</div>` : '';
}

function renderListMode() {
  const todayKey = getTodayKey();
  const isViewingToday =
    viewState.filterMode === 'day' && viewState.selectedDay === todayKey;

  const visibleSlots =
    viewState.filterMode === 'all'
      ? viewState.slots
      : viewState.slots.filter(
          (s) => Array.isArray(s.repeatDays) && s.repeatDays.includes(viewState.selectedDay)
        );

  let nextSlotId = null;
  if (isViewingToday) {
    const firstUpcoming = visibleSlots.find((s) => getSlotStatusToday(s) === 'upcoming');
    if (firstUpcoming) nextSlotId = firstUpcoming.id;
  }

  const dayStripHtml =
    viewState.filterMode === 'day'
      ? `
        <div class="day-strip" role="tablist" aria-label="Filter by day">
          ${WEEKDAYS.map(
            (day) => `
              <button
                class="day-pill ${viewState.selectedDay === day ? 'active' : ''}"
                data-pick-day="${day}"
              >
                ${day}${day === todayKey ? ' •' : ''}
              </button>
            `
          ).join('')}
        </div>
      `
      : '';

  const slotsHtml =
    visibleSlots.length === 0
      ? `
        <section class="card empty-state">
          <div class="empty-icon">📅</div>
          <div class="empty-title">
            ${
              viewState.slots.length === 0
                ? 'Your schedule is wide open'
                : `No slots scheduled for ${viewState.selectedDay}`
            }
          </div>
          <p class="muted">
            Create any slot you want—Wake up, Pray, Read the Bible, Exercise,
            Study, Walk, or Call family.
          </p>
          <div class="btn-row" style="justify-content:center;">
            <button id="btn-empty-new-slot" class="btn btn-primary">
              + Create a Slot
            </button>
          </div>
        </section>
      `
      : `
        <div class="slot-list">
          ${visibleSlots
            .map((slot) => {
              const status = isViewingToday ? getSlotStatusToday(slot) : null;
              const statusClass =
                status === 'now'
                  ? 'status-now'
                  : status === 'past'
                  ? 'status-past'
                  : '';

              let statusTag = '';
              if (status === 'now') {
                statusTag = '<span class="slot-status-tag now">Now</span>';
              } else if (slot.id === nextSlotId) {
                statusTag = '<span class="slot-status-tag next">Up next</span>';
              }

              return `
                <button class="slot-card ${statusClass}" data-open-slot="${slot.id}">
                  <div class="slot-time-col">
                    ${formatTime12h(slot.startTime)}
                    ${
                      slot.endTime
                        ? `<span class="slot-time-end">${formatTime12h(slot.endTime)}</span>`
                        : ''
                    }
                  </div>
                  <div class="slot-body">
                    <div class="slot-title-row">
                      <span class="slot-name">${escapeHtml(slot.name)}</span>
                      ${statusTag}
                    </div>
                    ${
                      viewState.filterMode === 'all'
                        ? `<div class="muted" style="font-size:0.78rem;margin-top:2px;">${formatDaysSummary(slot.repeatDays)}</div>`
                        : ''
                    }
                    ${
                      slot.notes
                        ? `<div class="slot-notes-preview">${escapeHtml(slot.notes)}</div>`
                        : ''
                    }
                    ${renderBadges(slot)}
                  </div>
                </button>
              `;
            })
            .join('')}
        </div>
      `;

  return `
    <section class="hero-card">
      <div class="hero-greeting">${getGreeting()}, friend</div>
      <div class="hero-date">${getFormattedDate()}</div>
    </section>

    <div class="schedule-toolbar">
      <div class="segmented">
        <button
          class="segmented-btn ${viewState.filterMode === 'day' ? 'active' : ''}"
          data-filter-mode="day"
        >
          By Day
        </button>
        <button
          class="segmented-btn ${viewState.filterMode === 'all' ? 'active' : ''}"
          data-filter-mode="all"
        >
          All (${viewState.slots.length})
        </button>
      </div>

      <button id="btn-new-slot" class="btn btn-primary">+ New Slot</button>
    </div>

    ${dayStripHtml}
    ${slotsHtml}
  `;
}

function renderFormMode() {
  const draft = viewState.formDraft || createEmptyDraft();
  const isEditing = Boolean(viewState.editingSlotId);

  return `
    <div class="back-bar">
      <button id="btn-form-cancel" class="btn-back">← Cancel</button>
      <span class="muted" style="font-weight:600;">
        ${isEditing ? 'Edit Slot' : 'New Slot'}
      </span>
    </div>

    <form id="slot-form" class="card">
      <div class="form-group">
        <label class="form-label" for="slot-name">Slot Name *</label>
        <input
          id="slot-name"
          class="form-input"
          type="text"
          required
          placeholder="e.g., Wake up, Pray & Bible, Exercise, Study"
          value="${escapeHtml(draft.name)}"
        />
      </div>

      <div class="time-grid form-group">
        <div>
          <label class="form-label" for="slot-start">Start Time *</label>
          <input
            id="slot-start"
            class="form-input"
            type="time"
            required
            value="${escapeHtml(draft.startTime)}"
          />
        </div>
        <div>
          <label class="form-label" for="slot-end">End Time (optional)</label>
          <input
            id="slot-end"
            class="form-input"
            type="time"
            value="${escapeHtml(draft.endTime)}"
          />
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Repeat Days</label>
        <div class="preset-row">
          <button type="button" class="preset-btn" data-preset="everyday">Every day</button>
          <button type="button" class="preset-btn" data-preset="weekdays">Weekdays</button>
          <button type="button" class="preset-btn" data-preset="weekends">Weekends</button>
        </div>
        <div class="day-checkbox-grid">
          ${WEEKDAYS.map((day) => {
            const selected = draft.repeatDays.includes(day);
            return `
              <button
                type="button"
                class="day-check-btn ${selected ? 'selected' : ''}"
                data-toggle-day="${day}"
              >
                ${day}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="form-group">
        <label class="form-label" for="slot-notes">Notes or Instructions</label>
        <textarea
          id="slot-notes"
          class="form-textarea"
          placeholder="Add routine notes, prayer focus, workout steps, or study goals..."
        >${escapeHtml(draft.notes)}</textarea>
      </div>

      <div class="form-group">
        <label class="form-label">Attach Features to This Slot</label>
        <div class="toggle-list">
          <label class="toggle-item">
            <div>
              <div class="toggle-title">⏰ Morning Alarm Challenge</div>
              <div class="toggle-desc">Loud alarm that stops only after solving a challenge</div>
            </div>
            <input id="flag-alarm" type="checkbox" ${draft.flags.alarm ? 'checked' : ''} />
          </label>

          ${
            draft.flags.alarm
              ? `
                <div class="sub-panel">
                  <div class="time-grid">
                    <div>
                      <label class="form-label" for="alarm-challenge">Challenge Type</label>
                      <select id="alarm-challenge" class="form-select">
                        <option value="math" ${draft.alarmConfig.challenge === 'math' ? 'selected' : ''}>Math Problems</option>
                        <option value="verse" ${draft.alarmConfig.challenge === 'verse' ? 'selected' : ''}>Type a Bible Verse</option>
                        <option value="shake" ${draft.alarmConfig.challenge === 'shake' ? 'selected' : ''}>Shake Phone</option>
                      </select>
                    </div>
                    <div>
                      <label class="form-label" for="alarm-difficulty">Difficulty</label>
                      <select id="alarm-difficulty" class="form-select">
                        <option value="easy" ${draft.alarmConfig.difficulty === 'easy' ? 'selected' : ''}>Easy</option>
                        <option value="medium" ${draft.alarmConfig.difficulty === 'medium' ? 'selected' : ''}>Medium</option>
                        <option value="hard" ${draft.alarmConfig.difficulty === 'hard' ? 'selected' : ''}>Hard</option>
                      </select>
                    </div>
                  </div>
                </div>
              `
              : ''
          }

          <label class="toggle-item">
            <div>
              <div class="toggle-title">📖 Prayer &amp; Bible Diary Form</div>
              <div class="toggle-desc">Show a quick reflection form when this slot opens</div>
            </div>
            <input id="flag-diary" type="checkbox" ${draft.flags.diary ? 'checked' : ''} />
          </label>

          <label class="toggle-item">
            <div>
              <div class="toggle-title">⏱️ Start / Stop Timer</div>
              <div class="toggle-desc">Track and save session duration for study or any activity</div>
            </div>
            <input id="flag-timer" type="checkbox" ${draft.flags.timer ? 'checked' : ''} />
          </label>
        </div>
      </div>

      <div class="btn-row">
        <button type="submit" class="btn btn-primary" style="flex:1;">
          ${isEditing ? 'Save Changes' : 'Create Slot'}
        </button>
      </div>
    </form>
  `;
}

function renderDetailMode() {
  const slot = viewState.slots.find((s) => s.id === viewState.activeSlotId);
  if (!slot) {
    viewState.mode = 'list';
    return renderListMode();
  }

  const challengeNames = {
    math: 'Math Problems',
    verse: 'Type a Bible Verse',
    shake: 'Shake Phone'
  };

  return `
    <div class="back-bar">
      <button id="btn-detail-back" class="btn-back">← Schedule</button>
      <div style="display:flex;gap:8px;">
        <button id="btn-detail-edit" class="btn btn-soft">Edit</button>
        ${
          viewState.confirmDelete
            ? `<button id="btn-detail-confirm-delete" class="btn btn-danger">Tap to Delete</button>`
            : `<button id="btn-detail-delete" class="btn btn-danger">Delete</button>`
        }
      </div>
    </div>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title" style="font-size:1.2rem;">${escapeHtml(slot.name)}</h2>
      </div>
      <p style="font-weight:600;color:var(--accent);margin-bottom:4px;">
        ${formatTimeRange(slot.startTime, slot.endTime)}
      </p>
      <p class="muted">${formatDaysSummary(slot.repeatDays)}</p>
      ${renderBadges(slot)}

      ${
        slot.notes
          ? `
            <div style="margin-top:14px;">
              <div class="form-label" style="margin-bottom:4px;">Notes &amp; Instructions</div>
              <div class="detail-notes">${escapeHtml(slot.notes)}</div>
            </div>
          `
          : ''
      }
    </section>

    ${
      slot.flags?.alarm
        ? `
          <section class="detail-module">
            <div class="card-title" style="margin-bottom:6px;">⏰ Alarm Challenge</div>
            <p class="muted">
              Challenge: <strong>${challengeNames[slot.alarmConfig?.challenge] || 'Math Problems'}</strong>
              • Difficulty: <strong style="text-transform:capitalize;">${escapeHtml(slot.alarmConfig?.difficulty || 'medium')}</strong>
            </p>
            <p class="muted" style="margin-top:6px;font-size:0.82rem;">
              Native loud alarm over lock screen activates in Phase 4 (Android build).
            </p>
          </section>
        `
        : ''
    }

    ${
      slot.flags?.diary
        ? `
          <section class="detail-module">
            <div class="card-title" style="margin-bottom:6px;">📖 Prayer &amp; Bible Diary</div>
            <p class="muted">
              Record what you read, the message you received from God, and your prayer note.
            </p>
            <div class="btn-row">
              <button id="btn-open-diary-tab" class="btn btn-primary">Open Diary Tab</button>
            </div>
          </section>
        `
        : ''
    }

    ${
      slot.flags?.timer
        ? `
          <section class="detail-module">
            <div class="card-title" style="margin-bottom:6px;">⏱️ Session Timer</div>
            <p class="muted">
              Your Start/Stop timer and automatic study history logging will attach right here in <strong>Task 1.4</strong>.
            </p>
          </section>
        `
        : ''
    }

    <section class="detail-module">
      <div class="card-title" style="margin-bottom:6px;">📎 Media Attachments</div>
      <p class="muted">
        Exercise photos, videos, and songs attached to this slot will appear here in <strong>Task 1.5</strong>.
      </p>
    </section>
  `;
}

export const todayView = {
  async load() {
    viewState.slots = await slotsService.listAll();
  },

  resetToList() {
    viewState.mode = 'list';
    viewState.confirmDelete = false;
  },

  render() {
    if (viewState.mode === 'form') return renderFormMode();
    if (viewState.mode === 'detail') return renderDetailMode();
    return renderListMode();
  },

  bindEvents(container, { rerender, showToast, switchTab, refreshCounts }) {
    // Filter mode buttons (By Day / All)
    container.querySelectorAll('[data-filter-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        viewState.filterMode = btn.dataset.filterMode;
        rerender();
      });
    });

    // Day selector pills
    container.querySelectorAll('[data-pick-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        viewState.selectedDay = btn.dataset.pickDay;
        rerender();
      });
    });

    // Open New Slot form
    const openNewForm = () => {
      viewState.editingSlotId = null;
      viewState.formDraft = createEmptyDraft();
      viewState.mode = 'form';
      rerender();
    };
    const newBtn = container.querySelector('#btn-new-slot');
    const emptyNewBtn = container.querySelector('#btn-empty-new-slot');
    if (newBtn) newBtn.addEventListener('click', openNewForm);
    if (emptyNewBtn) emptyNewBtn.addEventListener('click', openNewForm);

    // Open Slot Detail
    container.querySelectorAll('[data-open-slot]').forEach((card) => {
      card.addEventListener('click', () => {
        viewState.activeSlotId = card.dataset.openSlot;
        viewState.confirmDelete = false;
        viewState.mode = 'detail';
        rerender();
      });
    });

    // Form: Cancel
    const cancelBtn = container.querySelector('#btn-form-cancel');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        viewState.mode = viewState.editingSlotId ? 'detail' : 'list';
        viewState.editingSlotId = null;
        viewState.formDraft = null;
        rerender();
      });
    }

    // Form: Repeat day presets
    container.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncDraftFromDom(container);
        const preset = btn.dataset.preset;
        if (preset === 'everyday') {
          viewState.formDraft.repeatDays = [...WEEKDAYS];
        } else if (preset === 'weekdays') {
          viewState.formDraft.repeatDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
        } else if (preset === 'weekends') {
          viewState.formDraft.repeatDays = ['Sat', 'Sun'];
        }
        rerender();
      });
    });

    // Form: Toggle individual weekday
    container.querySelectorAll('[data-toggle-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncDraftFromDom(container);
        const day = btn.dataset.toggleDay;
        const set = new Set(viewState.formDraft.repeatDays);
        if (set.has(day)) {
          if (set.size > 1) set.delete(day);
        } else {
          set.add(day);
        }
        viewState.formDraft.repeatDays = WEEKDAYS.filter((d) => set.has(d));
        rerender();
      });
    });

    // Form: Toggle alarm options panel
    const alarmCheck = container.querySelector('#flag-alarm');
    if (alarmCheck) {
      alarmCheck.addEventListener('change', () => {
        syncDraftFromDom(container);
        rerender();
      });
    }

    // Form: Submit save
    const form = container.querySelector('#slot-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        syncDraftFromDom(container);
        const name = (viewState.formDraft.name || '').trim();
        if (!name) {
          showToast('Please enter a slot name.');
          return;
        }

        const saved = await slotsService.save({
          id: viewState.editingSlotId,
          ...viewState.formDraft
        });

        await this.load();
        await refreshCounts();
        viewState.activeSlotId = saved.id;
        viewState.editingSlotId = null;
        viewState.formDraft = null;
        viewState.mode = 'detail';
        rerender();
        showToast('Slot saved locally!');
      });
    }

    // Detail: Back
    const backBtn = container.querySelector('#btn-detail-back');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        viewState.mode = 'list';
        viewState.confirmDelete = false;
        rerender();
      });
    }

    // Detail: Edit
    const editBtn = container.querySelector('#btn-detail-edit');
    if (editBtn) {
      editBtn.addEventListener('click', () => {
        const slot = viewState.slots.find((s) => s.id === viewState.activeSlotId);
        if (!slot) return;
        viewState.editingSlotId = slot.id;
        viewState.formDraft = {
          name: slot.name,
          startTime: slot.startTime,
          endTime: slot.endTime || '',
          repeatDays: [...(slot.repeatDays || WEEKDAYS)],
          notes: slot.notes || '',
          flags: {
            alarm: Boolean(slot.flags?.alarm),
            diary: Boolean(slot.flags?.diary),
            timer: Boolean(slot.flags?.timer)
          },
          alarmConfig: {
            challenge: slot.alarmConfig?.challenge || 'math',
            difficulty: slot.alarmConfig?.difficulty || 'medium'
          }
        };
        viewState.mode = 'form';
        rerender();
      });
    }

    // Detail: Delete (two-tap safety)
    const delBtn = container.querySelector('#btn-detail-delete');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        viewState.confirmDelete = true;
        rerender();
      });
    }

    const confirmDelBtn = container.querySelector('#btn-detail-confirm-delete');
    if (confirmDelBtn) {
      confirmDelBtn.addEventListener('click', async () => {
        await slotsService.remove(viewState.activeSlotId);
        await this.load();
        await refreshCounts();
        viewState.activeSlotId = null;
        viewState.confirmDelete = false;
        viewState.mode = 'list';
        rerender();
        showToast('Slot deleted.');
      });
    }

    // Detail: Jump to Diary tab
    const openDiaryBtn = container.querySelector('#btn-open-diary-tab');
    if (openDiaryBtn) {
      openDiaryBtn.addEventListener('click', () => switchTab('diary'));
    }
  }
};

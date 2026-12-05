import { db, STORES } from './db.js';

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getTodayKey() {
  return WEEKDAYS[new Date().getDay()];
}

export function formatTime12h(time24) {
  if (!time24 || !time24.includes(':')) return '';
  const [hStr, mStr] = time24.split(':');
  let h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${mStr} ${period}`;
}

export function formatTimeRange(startTime, endTime) {
  const start = formatTime12h(startTime);
  if (!endTime) return start;
  return `${start} – ${formatTime12h(endTime)}`;
}

export function formatDaysSummary(days = []) {
  if (!days || days.length === 0) return 'No repeat days';
  if (days.length === 7) return 'Every day';
  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const weekends = ['Sat', 'Sun'];
  if (days.length === 5 && weekdays.every((d) => days.includes(d))) {
    return 'Weekdays';
  }
  if (days.length === 2 && weekends.every((d) => days.includes(d))) {
    return 'Weekends';
  }
  return WEEKDAYS.filter((d) => days.includes(d)).join(', ');
}

function toMinutes(time24) {
  if (!time24 || !time24.includes(':')) return 0;
  const [h, m] = time24.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Determines whether a slot scheduled for today is currently active,
 * upcoming, or finished.
 */
export function getSlotStatusToday(slot) {
  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const startMins = toMinutes(slot.startTime);
  const endMins = slot.endTime ? toMinutes(slot.endTime) : startMins + 30;

  if (nowMins >= startMins && nowMins < endMins) return 'now';
  if (nowMins < startMins) return 'upcoming';
  return 'past';
}

export const slotsService = {
  async listAll() {
    const slots = await db.getAll(STORES.SLOTS);
    return slots.sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
  },

  async listForDay(dayKey = getTodayKey()) {
    const all = await this.listAll();
    return all.filter(
      (slot) => Array.isArray(slot.repeatDays) && slot.repeatDays.includes(dayKey)
    );
  },

  async getById(id) {
    return db.getById(STORES.SLOTS, id);
  },

  async save(slotInput) {
    const nowIso = new Date().toISOString();
    const existing = slotInput.id ? await this.getById(slotInput.id) : null;

    const record = {
      id: existing ? existing.id : db.generateId('slot'),
      name: (slotInput.name || '').trim(),
      startTime: slotInput.startTime || '06:00',
      endTime: slotInput.endTime || '',
      repeatDays:
        Array.isArray(slotInput.repeatDays) && slotInput.repeatDays.length > 0
          ? WEEKDAYS.filter((d) => slotInput.repeatDays.includes(d))
          : [...WEEKDAYS],
      notes: (slotInput.notes || '').trim(),
      flags: {
        alarm: Boolean(slotInput.flags?.alarm),
        diary: Boolean(slotInput.flags?.diary),
        timer: Boolean(slotInput.flags?.timer)
      },
      alarmConfig: {
        challenge: slotInput.alarmConfig?.challenge || 'math',
        difficulty: slotInput.alarmConfig?.difficulty || 'medium'
      },
      createdAt: existing?.createdAt || nowIso,
      updatedAt: nowIso
    };

    await db.put(STORES.SLOTS, record);
    return record;
  },

  async remove(slotId) {
    await db.delete(STORES.SLOTS, slotId);
    // Clean up any media attachment links tied to this slot
    const attachments = await db.getByIndex(
      STORES.SLOT_ATTACHMENTS,
      'by_slot',
      slotId
    );
    for (const att of attachments) {
      await db.delete(STORES.SLOT_ATTACHMENTS, att.id);
    }
  }
};

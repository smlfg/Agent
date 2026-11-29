// Deterministic in-memory mock adapter for Stage 3 live-slot preparation.
// Never reads external calendars or exposes private event details.

import { normalizeSlot, validateBookingRequest, validateListSlotsInput } from './booking-contract.js';

const DEFAULT_NOW = () => new Date('2026-12-01T08:00:00.000Z');
const SLOT_HOURS_UTC = [9, 13, 15]; // 10:00, 14:00, 16:00 CET in winter
const SLOT_MINUTES_UTC = [0, 0, 30];
const MAX_RETURNED_SLOTS = 12;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Create a deterministic in-memory booking adapter for local tests & dry runs.
 * @param {{timezone?: string, durationMinutes?: number, now?: () => Date}} [options]
 */
export function createMockBookingAdapter({
  timezone = 'Europe/Berlin',
  durationMinutes = 30,
  now = DEFAULT_NOW,
} = {}) {
  const reservedSlots = new Map();
  let bookingSeq = 0;

  function buildCandidateSlots({ from, to, tz, duration }) {
    const fromMs = Date.parse(from);
    const toMs = Date.parse(to);
    const slots = [];
    const cursor = new Date(fromMs);
    cursor.setUTCHours(0, 0, 0, 0);

    for (let dayOffset = 0; dayOffset <= 31 && slots.length < MAX_RETURNED_SLOTS; dayOffset += 1) {
      const day = new Date(cursor.getTime() + dayOffset * DAY_MS);
      const weekday = day.getUTCDay();
      if (weekday === 0 || weekday === 6) continue;

      const dateSlug = day.toISOString().slice(0, 10);
      for (let i = 0; i < SLOT_HOURS_UTC.length && slots.length < MAX_RETURNED_SLOTS; i += 1) {
        const start = new Date(Date.UTC(
          day.getUTCFullYear(),
          day.getUTCMonth(),
          day.getUTCDate(),
          SLOT_HOURS_UTC[i],
          SLOT_MINUTES_UTC[i],
          0,
          0,
        ));
        const end = new Date(start.getTime() + duration * 60 * 1000);
        const startMs = start.getTime();
        const endMs = end.getTime();
        if (startMs < fromMs || endMs > toMs) continue;

        const hh = String(SLOT_HOURS_UTC[i]).padStart(2, '0');
        const mm = String(SLOT_MINUTES_UTC[i]).padStart(2, '0');
        const id = `mock_${dateSlug}_${hh}${mm}_${duration}m`;
        const normalized = normalizeSlot({
          id,
          start: start.toISOString(),
          end: end.toISOString(),
          timezone: tz,
          available: !reservedSlots.has(id),
          bookingUrl: null,
        });
        if (normalized) slots.push(normalized);
      }
    }

    return slots;
  }

  return {
    id: 'mock',

    async listSlots(query = {}) {
      const validated = validateListSlotsInput(
        query,
        { timezone, duration_minutes: durationMinutes },
        { now },
      );
      if (!validated.ok) {
        return { ok: false, code: 'invalid_request', error: validated.error };
      }

      const { from, to, timezone: tz, durationMinutes: duration } = validated.value;
      const candidates = buildCandidateSlots({ from, to, tz, duration });
      const available = candidates.filter((slot) => slot.available);

      return {
        ok: true,
        provider: 'mock',
        mode: 'preview',
        timezone: tz,
        slots: available,
      };
    },

    async createBooking(request) {
      const validated = validateBookingRequest(request);
      if (!validated.ok) {
        return { ok: false, code: 'invalid_request', error: validated.error };
      }

      const { slotId, timezone: tz } = validated.value;
      if (reservedSlots.has(slotId)) {
        return { ok: false, code: 'slot_unavailable', error: 'Slot is no longer available.' };
      }

      const windowCheck = validateListSlotsInput(
        { timezone: tz },
        { timezone, duration_minutes: durationMinutes, horizon_days: 30 },
        { now },
      );
      if (!windowCheck.ok) {
        return { ok: false, code: 'invalid_request', error: windowCheck.error };
      }

      const candidates = buildCandidateSlots({
        from: windowCheck.value.from,
        to: windowCheck.value.to,
        tz: windowCheck.value.timezone,
        duration: windowCheck.value.durationMinutes,
      });
      const match = candidates.find((slot) => slot.id === slotId);
      if (!match) {
        return { ok: false, code: 'slot_not_found', error: 'Slot was not found.' };
      }

      bookingSeq += 1;
      const bookingId = `mock-booking-${bookingSeq}`;
      const bookedSlot = { ...match, available: false };
      reservedSlots.set(slotId, { bookingId, slot: bookedSlot });

      return {
        ok: true,
        provider: 'mock',
        mode: 'preview',
        status: 'pending_confirmation',
        bookingId,
        slot: bookedSlot,
      };
    },
  };
}

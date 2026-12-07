// Provider-neutral booking contract and strict input validation (Stage 3 prep).
// Server-only module: never copied into deploy/agentfaehig-site/public/.

export const BOOKING_CONTRACT_VERSION = 'booking/v1';

const EMAIL_RE = /^[^\s@<>,"'\\]+@[^\s@<>,"'\\]+\.[^\s@<>,"'\\]+$/;
const DAY_MS = 24 * 60 * 60 * 1000;

function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

/**
 * Validate a plain email address without display names or whitespace.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidEmail(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 254) return false;
  return EMAIL_RE.test(trimmed);
}

/**
 * Validate an absolute http(s) URL (never relative, javascript:, data:, or mailto:).
 * @param {unknown} value
 * @returns {string|null}
 */
export function safeHttpUrl(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? trimmed : null;
  } catch {
    return null;
  }
}

/**
 * Normalize and validate a single booking slot.
 * @param {unknown} raw
 * @returns {{id: string, start: string, end: string, timezone: string, available: boolean, bookingUrl: string|null}|null}
 */
export function normalizeSlot(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  if (!id || id.length > 120) return null;

  const startMs = Date.parse(String(raw.start ?? ''));
  const endMs = Date.parse(String(raw.end ?? ''));
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs >= endMs) return null;

  const timezone = typeof raw.timezone === 'string' && raw.timezone.trim()
    ? raw.timezone.trim().slice(0, 80)
    : 'Europe/Berlin';
  const bookingUrl = raw.bookingUrl !== undefined ? safeHttpUrl(raw.bookingUrl) : null;

  return {
    id,
    start: new Date(startMs).toISOString(),
    end: new Date(endMs).toISOString(),
    timezone,
    available: Boolean(raw.available),
    bookingUrl,
  };
}

/**
 * Validate and normalize slot-listing query parameters.
 * @param {Record<string, unknown>} [input]
 * @param {Record<string, unknown>} [config]
 * @param {{now?: () => Date}} [options]
 */
export function validateListSlotsInput(input = {}, config = {}, options = {}) {
  const nowFn = typeof options.now === 'function' ? options.now : () => new Date();
  const baseNow = nowFn();
  const baseMs = Number.isFinite(baseNow?.getTime?.()) ? baseNow.getTime() : Date.now();

  const horizonDays = clampInt(config?.horizon_days, 1, 30, 14);
  const defaultDuration = clampInt(config?.duration_minutes, 15, 120, 30);
  const defaultTimezone = typeof config?.timezone === 'string' && config.timezone.trim()
    ? config.timezone.trim().slice(0, 80)
    : 'Europe/Berlin';

  let fromMs = baseMs;
  if (input?.from !== undefined && input.from !== null && String(input.from).trim() !== '') {
    const parsedFrom = Date.parse(String(input.from));
    if (!Number.isFinite(parsedFrom)) {
      return { ok: false, error: 'Invalid "from" timestamp.' };
    }
    fromMs = parsedFrom;
  }

  const maxToMs = fromMs + horizonDays * DAY_MS;
  let toMs = maxToMs;
  if (input?.to !== undefined && input.to !== null && String(input.to).trim() !== '') {
    const parsedTo = Date.parse(String(input.to));
    if (!Number.isFinite(parsedTo)) {
      return { ok: false, error: 'Invalid "to" timestamp.' };
    }
    if (parsedTo <= fromMs) {
      return { ok: false, error: '"to" must be after "from".' };
    }
    toMs = Math.min(parsedTo, maxToMs);
  }

  const durationRaw = input?.durationMinutes ?? input?.duration_minutes;
  let durationMinutes = defaultDuration;
  if (durationRaw !== undefined && durationRaw !== null && String(durationRaw).trim() !== '') {
    const n = Number(durationRaw);
    if (!Number.isFinite(n)) {
      return { ok: false, error: 'Invalid "duration_minutes" value.' };
    }
    durationMinutes = clampInt(n, 15, 120, defaultDuration);
  }

  const timezone = typeof input?.timezone === 'string' && input.timezone.trim()
    ? input.timezone.trim().slice(0, 80)
    : defaultTimezone;

  return {
    ok: true,
    value: {
      from: new Date(fromMs).toISOString(),
      to: new Date(toMs).toISOString(),
      timezone,
      durationMinutes,
    },
  };
}

/**
 * Validate a booking reservation payload. Requires explicit visitor confirmation.
 * @param {unknown} payload
 */
export function validateBookingRequest(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, error: 'Booking payload must be a JSON object.' };
  }

  if (payload.confirmed !== true) {
    return { ok: false, error: 'Explicit visitor confirmation is required.' };
  }

  const slotId = typeof payload.slotId === 'string' ? payload.slotId.trim() : '';
  if (!slotId || slotId.length > 120) {
    return { ok: false, error: 'A valid slotId is required.' };
  }

  const visitorName = typeof payload.visitorName === 'string' ? payload.visitorName.trim() : '';
  if (visitorName.length < 2 || visitorName.length > 120) {
    return { ok: false, error: 'visitorName must be between 2 and 120 characters.' };
  }

  const rawEmail = typeof payload.visitorEmail === 'string' ? payload.visitorEmail.trim() : '';
  if (!isValidEmail(rawEmail)) {
    return { ok: false, error: 'A valid visitorEmail is required.' };
  }

  const note = typeof payload.note === 'string' ? payload.note.trim().slice(0, 500) : '';
  const timezone = typeof payload.timezone === 'string' && payload.timezone.trim()
    ? payload.timezone.trim().slice(0, 80)
    : 'Europe/Berlin';

  return {
    ok: true,
    value: {
      slotId,
      visitorName,
      visitorEmail: rawEmail,
      note,
      timezone,
      confirmed: true,
    },
  };
}

/**
 * Verify that an object satisfies the BookingAdapter interface.
 * @param {unknown} adapter
 */
export function assertBookingAdapter(adapter) {
  if (!adapter || typeof adapter !== 'object') {
    throw new TypeError('Booking adapter must be an object.');
  }
  if (typeof adapter.id !== 'string' || !adapter.id.trim()) {
    throw new TypeError('Booking adapter requires a non-empty string id.');
  }
  if (typeof adapter.listSlots !== 'function') {
    throw new TypeError(`Booking adapter "${adapter.id}" must implement listSlots().`);
  }
  if (typeof adapter.createBooking !== 'function') {
    throw new TypeError(`Booking adapter "${adapter.id}" must implement createBooking().`);
  }
  return adapter;
}

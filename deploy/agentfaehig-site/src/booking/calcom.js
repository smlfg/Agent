import { normalizeSlot } from './booking-contract.js';

const event = { username: 'human-agent-interface', eventTypeSlug: 'agent-check' };
const failed = { ok: false, code: 'provider_error', error: 'Calendar service unavailable.' };

export function createCalcomAdapter(config, apiKey, { now, fetchImpl = fetch } = {}) {
  const timezone = config.timezone;
  async function call(path, version, options = {}) {
    const response = await fetchImpl('https://api.cal.com/v2/' + path, {
      ...options, redirect: 'error', signal: AbortSignal.timeout(8000),
      headers: { Authorization: 'Bearer ' + apiKey, 'cal-api-version': version, 'Content-Type': 'application/json' },
    });
    if (!response.ok) return { status: response.status };
    const body = await response.json();
    return { data: body.status === 'success' ? body.data : undefined };
  }
  async function listSlots(query) {
    const start = Math.max(Date.parse(query.from), (now?.() ?? new Date()).getTime());
    const end = Math.min(Date.parse(query.to), (now?.() ?? new Date()).getTime() + config.horizon_days * 86400000);
    if (!(start < end)) return { ok: false, code: 'invalid_request', error: 'Outside booking window.' };
    const params = new URLSearchParams({ ...event, start: new Date(start).toISOString(), end: new Date(end).toISOString(), timeZone: timezone, format: 'range' });
    try {
      const { data } = await call('slots?' + params, '2024-09-04');
      if (!data || typeof data !== 'object' || Array.isArray(data) || !Object.values(data).every(Array.isArray)) return failed;
      const slots = Object.values(data).flat().map(row => normalizeSlot({
        id: row.start, start: row.start, end: row.end, timezone, available: true,
      })).filter(slot => slot && Date.parse(slot.start) >= start && Date.parse(slot.start) <= end);
      return { ok: true, mode: 'live', provider: 'calcom', timezone, slots };
    } catch { return failed; }
  }
  return { id: 'calcom', listSlots, async createBooking(request) {
    const start = Date.parse(request.slotId);
    if (!request.confirmed || !Number.isFinite(new Date(start + 86400000).getTime())) return { ok: false, code: 'invalid_request' };
    const available = await listSlots({ from: request.slotId, to: new Date(start + 86400000).toISOString() });
    if (!available.ok) return available;
    const slot = available.slots.find(item => Date.parse(item.start) === start);
    if (!slot) return { ok: false, code: 'slot_unavailable' };
    try {
      const { data, status } = await call('bookings', '2026-02-25', { method: 'POST', body: JSON.stringify({
        ...event, start: slot.start,
        attendee: { name: request.visitorName, email: request.visitorEmail, timeZone: timezone },
      }) });
      if (status === 409) return { ok: false, code: 'slot_unavailable' };
      if (!data?.uid || !['accepted', 'pending'].includes(data.status)) return failed;
      return { ok: true, mode: 'live', provider: 'calcom', bookingId: data.uid, status: data.status, slot: { ...slot, available: false } };
    } catch { return failed; }
  } };
}

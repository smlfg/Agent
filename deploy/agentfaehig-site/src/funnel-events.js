// Server-seitige Funnel-Messung für agentfähig.de.
// Ohne Cookies, ohne Client-Beacon, ohne personenbezogene Daten: Es werden nur
// Ereignisname, Verkehrsart, ein technischer Grund und die Antwortsprache gezählt.
// Keine Prompts, keine IP, kein User-Agent, keine Referrer, keine IDs.
//
// Ziel: Workers Analytics Engine (Binding FUNNEL_EVENTS), falls gebunden;
// sonst eine strukturierte Log-Zeile (Workers Observability).

export const FUNNEL_EVENTS = Object.freeze([
  'agent_request',
  'need_detected',
  'contact_card_shown',
  'fit_call_click',
  'agent_fallback',
]);

export const TRAFFIC_KINDS = Object.freeze(['real', 'test', 'synthetic']);

export const TRAFFIC_HEADER = 'x-agentfaehig-traffic';
export const TEST_MARKER = 'TEST-AUDIT';

const PRODUCTION_HOSTS = new Set(['www.xn--agentfhig-02a.de', 'xn--agentfhig-02a.de']);
const NEED_REASONS = new Set(['keyword', 'talk', 'need', 'followup']);

function explicitKind(value) {
  const kind = String(value || '').trim().toLowerCase();
  return kind === 'test' || kind === 'synthetic' ? kind : null;
}

/**
 * Verkehrsart eines Requests:
 * - Header x-agentfaehig-traffic oder Query ?traffic= mit test|synthetic (Evals/CI: synthetic)
 * - Prompt enthält TEST-AUDIT -> test
 * - Host ist nicht die Produktionsdomain (lokal, workers.dev, Preview) -> test
 * - sonst real
 * "real" lässt sich von außen nicht erzwingen; Kennzeichen können nur herabstufen.
 */
export function classifyTraffic({ request = null, url = null, prompt = '' } = {}) {
  const fromHeader = explicitKind(request?.headers?.get?.(TRAFFIC_HEADER));
  if (fromHeader) return fromHeader;
  const parsed = url || (request?.url ? new URL(request.url) : null);
  const fromQuery = explicitKind(parsed?.searchParams?.get('traffic'));
  if (fromQuery) return fromQuery;
  if (String(prompt || '').includes(TEST_MARKER)) return 'test';
  if (parsed && !PRODUCTION_HOSTS.has(parsed.hostname)) return 'test';
  return 'real';
}

function clean(value) {
  return String(value ?? '').replace(/[^a-z0-9_.-]/gi, '').slice(0, 40);
}

/** Schreibt genau ein Ereignis. Wirft nie; Messung darf keine Antwort verhindern. */
export function recordFunnelEvent(env, name, { traffic = 'real', reason = '', lang = '' } = {}) {
  if (!FUNNEL_EVENTS.includes(name)) return null;
  const event = {
    event: name,
    traffic: TRAFFIC_KINDS.includes(traffic) ? traffic : 'test',
    reason: clean(reason),
    lang: lang === 'en' || lang === 'de' ? lang : '',
  };
  try {
    const dataset = env?.FUNNEL_EVENTS;
    if (dataset && typeof dataset.writeDataPoint === 'function') {
      dataset.writeDataPoint({
        indexes: [event.event],
        blobs: [event.event, event.traffic, event.reason, event.lang],
        doubles: [1],
      });
    } else {
      console.log('funnel_event', JSON.stringify(event));
    }
  } catch {
    // bewusst still
  }
  return event;
}

/**
 * Ereignisse eines fertigen Agent-Zuges aus der Antwort ableiten
 * (funnelMeta ist nicht aufzählbar und geht nie an den Browser).
 */
export function recordAgentTurn(env, payload, { traffic = 'real', lang = '' } = {}) {
  if (!payload || typeof payload !== 'object') return [];
  const meta = payload.funnelMeta || {};
  const events = [recordFunnelEvent(env, 'agent_request', { traffic, reason: payload.provider || '', lang })];
  if (NEED_REASONS.has(meta.contactReason)) {
    events.push(recordFunnelEvent(env, 'need_detected', { traffic, reason: meta.contactReason, lang }));
  }
  if (payload.contact_card === true) {
    events.push(recordFunnelEvent(env, 'contact_card_shown', { traffic, reason: meta.contactReason || '', lang }));
  }
  if (payload.fallback === true) {
    events.push(recordFunnelEvent(env, 'agent_fallback', { traffic, reason: payload.fallback_reason || '', lang }));
  }
  return events.filter(Boolean);
}

export const FIT_CALL_PATH = '/api/go/fit-call';

/** Kontakt-Link über den zählenden Weiterleitungs-Endpunkt, wenn contact.track_clicks aktiv ist. */
export function trackedContact(payload, { origin, traffic = 'real', contactConfig } = {}) {
  if (!payload?.contact?.booking_url || contactConfig?.track_clicks !== true || !origin) return payload;
  const target = new URL(FIT_CALL_PATH, origin);
  if (traffic !== 'real') target.searchParams.set('traffic', traffic);
  payload.contact = { ...payload.contact, booking_url: target.toString() };
  return payload;
}

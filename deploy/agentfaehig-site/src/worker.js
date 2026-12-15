// agentfähig.de worker: Living Surface as homepage (static assets) + POST /api/agent
// (MiniMax → OpenAI-kompatibel → Workers AI als letzte, schlüsselfreie Stufe).
// Agent endpoint code taken from DeepSeek agent D1 (tested in deploy/site/test/agent-endpoint.test.mjs).

import { upgradeVoice } from './voice-socket.js';
import { readMiniMaxText } from './minimax-stream.js';
import { isPhoneHomePhrase, phoneHomeReply } from '../../../src/agent/phone-home.js';
import { search } from './search.js';
import siteConfig from './site-config.json' with { type: 'json' };
import persona from '../../../src/agent/persona.json' with { type: 'json' };
import { buildServerPrompt } from '../../../src/agent/prompt.js';
import { createAgentEvent, formatSseFrame, turnIdFor } from '../../../src/state/agent-events.js';
import {
  assertBookingAdapter,
  isValidEmail,
  safeHttpUrl,
  validateBookingRequest,
  validateListSlotsInput,
} from './booking/booking-contract.js';
import {
  BookingProviderNotConfiguredError,
  createBookingAdapter,
} from './booking/booking-registry.js';
import { hasColorIntent } from '../../../src/surface/color-lexicon.js';
import { detectContactIntent, mentionsContactCard, stripCardReferences } from '../../../src/agent/contact-intent.js';
import { FIT_CALL_PATH, classifyTraffic, recordAgentTurn, recordFunnelEvent, trackedContact } from './funnel-events.js';
import { isEnglish } from '../../../src/voice/speech-text.js';

const MINIMAX_BASE_URL = "https://api.minimax.io/v1";
const MINIMAX_ANTHROPIC_BASE_URL = "https://api.minimax.io/anthropic";
const DEFAULT_MINIMAX_MODEL = "MiniMax-M3.1-Flash";
// Zweiter, echter Anbieter über die OpenAI-kompatible Schnittstelle (OpenRouter).
// Bleibt optional: ohne OPENAI_API_KEY und OPENAI_MODEL wird er übersprungen.
const DEFAULT_OPENAI_BASE_URL = "https://api.openai.com/v1";
// Dritte Stufe: Workers AI über das native Binding. Braucht keinen Schlüssel und
// kein Guthaben; läuft auf dem freien Neuronen-Kontingent. Modell per Var änderbar.
const DEFAULT_WORKERS_AI_MODEL = "@cf/zai-org/glm-4.7-flash";
const AGENT_SYSTEM_DEFAULT = "You are the presence on agentfähig.de, the public embodiment of the Human-Agent Interface (HAI) built by Samuel — an interface where human and agent work as one system and the website itself is experienced as an agent rather than a document with a separate chatbot. Answer in one to three short sentences. React to what the visitor says. Never say 'How can I help'. Be warm, curious and honest. No lists, no markdown.";
const AGENT_TIMEOUT_MS = 4000; // pro Anbieter; Responsiveness-Vorgabe: Gesamtzeit klein halten
const AGENT_TOTAL_BUDGET_MS = 9000; // Gesamtbudget aller Stufen; Client bricht bei 10 s ab
const AGENT_MIN_STAGE_MS = 1500;
const AGENT_MAX_TOKENS = 2048; // M3.1-Flash always reasons; 2048 prevents max_tokens truncation before final text
const AGENT_TEMPERATURE = 0.8;
const AGENT_PROMPT_MAX = 600;
const AGENT_HISTORY_MAX = 6;
const AGENT_HISTORY_ITEM_MAX = 600;
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

const ALLOWED_ORIGIN_HOSTS = new Set([
  "www.xn--agentfhig-02a.de",
  "xn--agentfhig-02a.de",
]);

const agentRateBuckets = new Map();

export function wantsEventStream(request, payload) {
  if (Boolean(payload?.stream)) return true;
  return (request.headers.get('accept') || '').toLowerCase().includes('text/event-stream');
}

export async function runWorkerTools(tools, context, emitEvent) {
  const emit = (partial) => {
    if (typeof emitEvent === 'function') {
      try {
        emitEvent(partial);
      } catch {
        /* ignore */
      }
    }
  };

  const runOne = async (tool, idx) => {
    const name = String(tool?.name ?? `tool-${idx}`);
    const action_id = `tool-${name}-${idx}`;
    const maxRetries = Number.isFinite(tool?.maxRetries) ? tool.maxRetries : 0;
    const retryDelayMs = Number.isFinite(tool?.retryDelayMs) ? tool.retryDelayMs : 50;
    let attempt = 0;

    emit({
      type: 'tool.started',
      action_id,
      metadata: { tool: name, attempt: 1 },
    });

    for (;;) {
      attempt += 1;
      const startedAt = Date.now();
      try {
        await tool.run(context, { attempt });
        emit({
          type: 'tool.completed',
          action_id,
          duration_ms: Math.max(0, Date.now() - startedAt),
          metadata: { tool: name, attempt },
        });
        return;
      } catch (error) {
        if (attempt <= maxRetries) {
          emit({
            type: 'tool.retry',
            action_id,
            metadata: {
              tool: name,
              attempt: attempt + 1,
              reason: error?.code || error?.name || 'error',
            },
          });
          await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
          continue;
        }
        const isTimeout = error?.name === 'TimeoutError';
        emit({
          type: 'tool.failed',
          action_id,
          status: isTimeout ? 'timeout' : 'error',
          duration_ms: Math.max(0, Date.now() - startedAt),
          metadata: { tool: name, reason: error?.code || error?.name || 'error' },
        });
        throw error;
      }
    }
  };

  await Promise.all(tools.map((tool, idx) => runOne(tool, idx)));
}

function buildFinalPayload(result, provider, retrieved, contactConfig = siteConfig.contact, liveBooking = false) {
  const raw = String(result.text || '');
  const markers = [...raw.matchAll(/\[\[([^\]]+)\]\]/g)].map((match) => match[1]);
  const allowed = new Map(retrieved.hits.map((hit) => [hit.id, hit]));
  const validIds = [...new Set(markers.filter((id) => allowed.has(id)))];
  let text = raw.replace(/\[\[[^\]]+\]\]/g, '').replace(/\s{2,}/g, ' ').trim();
  const sources = validIds.map((id) => ({ id, title: allowed.get(id).title, link: allowed.get(id).link ?? null }));
  const coverage = retrieved.coverage;
  if (coverage === 'GIVEN' && !validIds.length) {
    console.warn('agent_uncited', JSON.stringify({ coverage, hit_count: retrieved.hits.length }));
  }
  let contact = retrieved.business ? buildContactPayload(contactConfig) : null;
  let contactReason = contact ? (retrieved.contactReason || 'keyword') : null;
  // Nie auf eine Karte verweisen, die nicht angezeigt wird: Verweist das Modell
  // trotzdem darauf, erscheint der Kontakt-Zustand; ohne freigegebenen Kontakt
  // wird der Verweis-Satz entfernt.
  if (!contact && mentionsContactCard(text)) {
    contact = buildContactPayload(contactConfig);
    if (contact) contactReason = 'card_reference';
    else text = stripCardReferences(text);
  }
  const waypoint = !contact ? buildWaypointPayload(retrieved, validIds) : null;
  const payload = {
    text,
    sources,
    contact_card: Boolean(contact),
    ...(contact ? { contact: liveBooking ? { ...contact, live_slots: true } : contact } : {}),
    waypoint_card: Boolean(waypoint),
    ...(waypoint ? { waypoint } : {}),
    coverage,
    ...(coverage === 'GIVEN' && !validIds.length ? { uncited: true } : {}),
    provider,
    model: result.model,
  };
  return withFunnelMeta(payload, { contactReason });
}

// Interne Funnel-Metadaten: nicht aufzählbar, gehen also nie ins JSON an den Browser.
function withFunnelMeta(payload, meta) {
  Object.defineProperty(payload, 'funnelMeta', { value: meta, enumerable: false });
  return payload;
}

function providerFailureReason(error, response) {
  if (error?.name === 'AbortError' || error?.name === 'TimeoutError') return 'timeout';
  if (response) return `http_${response.status}`;
  return 'network';
}

function openAiProviderLabel(env) {
  const base = String(env.OPENAI_BASE_URL || DEFAULT_OPENAI_BASE_URL).replace(/\/+$/, '');
  return env.OPENAI_PROVIDER || (base.includes('openrouter.ai') ? 'openrouter' : 'openai');
}

export async function executeAgentTurn({ input, env, emitEvent, turnStartMs, config = siteConfig, liveBooking = false, voice = null }) {
  const emit = (partial) => {
    if (typeof emitEvent === 'function') {
      try {
        emitEvent(partial);
      } catch {
        /* ignore */
      }
    }
  };

  emit({
    type: 'turn.received',
    action_id: 'turn-001',
    status: 'running',
    metadata: { has_history: input.history.length > 0 },
  });

  emit({
    type: 'context.prepared',
    action_id: 'context-001',
    status: 'success',
    duration_ms: 0,
    metadata: {
      history_items: input.history.length,
      param_keys: Object.keys(input.params).length,
      anchor_sources: input.lastSourceIds.length,
    },
  });

  const searched = await search({
    query: input.prompt,
    history: input.history,
    lastSourceIds: input.lastSourceIds,
    turnId: input.turnId,
    onEvent: emitEvent,
    embedQuery: env.AI
      ? async (text) => {
          const result = await withTimeout(env.AI.run('@cf/baai/bge-m3', { text: [text] }), 1500);
          return result?.data?.[0] || result?.embeddings?.[0] || result?.result?.data?.[0] || null;
        }
      : null,
  });

  // Intent-Flag aus der Konversation ergänzt die Stichwortliste aus search.js.
  const intent = detectContactIntent({ text: input.prompt, history: input.history });
  const business = Boolean(searched.business) || intent.business;
  const retrieved = {
    ...searched,
    business,
    contactReason: searched.business ? 'keyword' : intent.reason,
  };
  const contactShown = business && Boolean(buildContactPayload(config.contact));

  voice?.retrieved();
  if (voice?.signal.aborted) {
    return { ok: false, status: 499, errorPayload: { error: 'cancelled' } };
  }

  if (Array.isArray(env?.AGENT_TOOLS) && env.AGENT_TOOLS.length > 0) {
    await runWorkerTools(env.AGENT_TOOLS, { retrieved, params: input.params }, emitEvent);
  }

  const messages = buildAgentMessages(input, retrieved, {
    shown: contactShown,
    offer: contactOfferText(config.contact, input.prompt),
  });
  const attempted = [];
  const startedAt = Date.now();
  const stageMs = () => Math.min(AGENT_TIMEOUT_MS, AGENT_TOTAL_BUDGET_MS - (Date.now() - startedAt));
  const hasTime = () => stageMs() >= AGENT_MIN_STAGE_MS;

  const tryStage = async ({ stageKey, eventProvider, resolvedModel, call }) => {
    const attemptNum = attempted.length + 1;
    if (attempted.length > 0) {
      const from = attempted[attempted.length - 1];
      emit({
        type: 'provider.switched',
        action_id: `provider-${attemptNum}`,
        metadata: { from, to: eventProvider, attempt: attemptNum },
      });
    }

    emit({
      type: 'provider.started',
      action_id: `provider-${attemptNum}`,
      metadata: { provider: eventProvider, attempt: attemptNum },
    });

    emit({
      type: 'generation.started',
      action_id: `gen-${attemptNum}`,
      metadata: { provider: eventProvider, model: resolvedModel },
    });

    attempted.push(stageKey);
    const stageStart = Date.now();
    const result = await call();
    const stageDurationMs = Math.max(0, Date.now() - stageStart);

    if (result.ok) {
      const finalProviderName = result.provider || eventProvider;
      const payload = buildFinalPayload(result, finalProviderName, retrieved, config.contact, liveBooking);
      emit({
        type: 'generation.completed',
        action_id: `gen-${attempted.length}`,
        duration_ms: stageDurationMs,
        metadata: {
          provider: finalProviderName,
          model: result.model,
          cited_sources: payload.sources.length,
        },
      });
      return { ok: true, payload };
    }

    emit({
      type: 'provider.failed',
      action_id: `provider-${attempted.length}`,
      status: result.reason === 'timeout' ? 'timeout' : 'error',
      duration_ms: stageDurationMs,
      metadata: {
        provider: eventProvider,
        reason: result.reason || 'failed',
        ...(result.status ? { http_status: result.status } : {}),
      },
    });
    return null;
  };

  if (env.MINIMAX_API_KEY) {
    const model = env.MINIMAX_MODEL || DEFAULT_MINIMAX_MODEL;
    const outcome = await tryStage({
      stageKey: 'minimax',
      eventProvider: 'minimax',
      resolvedModel: model,
      call: () => callMiniMax(messages, env, voice ? AGENT_TOTAL_BUDGET_MS - 1000 : stageMs(), voice),
    });
    if (outcome) return outcome;
  }

  // Voice uses one model attempt (MiniMax streaming); no fallback providers.
  if (voice) {
    return { ok: false, status: 503, errorPayload: { error: 'voice_model_unavailable' } };
  }

  if (env.OPENAI_API_KEY && env.OPENAI_MODEL && hasTime()) {
    const eventProvider = openAiProviderLabel(env);
    const outcome = await tryStage({
      stageKey: 'openai',
      eventProvider,
      resolvedModel: env.OPENAI_MODEL,
      call: () => callOpenAI(messages, env, stageMs()),
    });
    if (outcome) return outcome;
  }

  if (env.AI && hasTime()) {
    const model = env.WORKERS_AI_MODEL || DEFAULT_WORKERS_AI_MODEL;
    const outcome = await tryStage({
      stageKey: 'workers-ai',
      eventProvider: 'workers-ai',
      resolvedModel: model,
      call: () => callWorkersAI(messages, env, stageMs()),
    });
    if (outcome) return outcome;
  }

  const errCode = !attempted.length ? 'no_provider' : 'providers_unavailable';
  emit({
    type: 'system.error',
    action_id: 'system-001',
    status: 'error',
    metadata: { code: errCode, attempts_count: attempted.length, attempts: attempted },
  });

  // Statt 503: feste, ehrliche Antwort (kein erfundener Inhalt) mit Kontakt-Zustand.
  return {
    ok: true,
    payload: buildFallbackPayload({
      prompt: input.prompt,
      contactConfig: config.contact,
      liveBooking,
      reason: errCode,
      attempts: attempted,
    }),
  };
}

const FALLBACK_TEXT = Object.freeze({
  de: {
    contact: 'Mein Sprachmodell antwortet gerade nicht, deshalb kann ich dir jetzt keine inhaltliche Antwort geben. Wenn du mit Samuel über ein Vorhaben sprechen willst: Direkt unter dieser Antwort geht es zum kostenlosen 20-Minuten-Fit-Call.',
    plain: 'Mein Sprachmodell antwortet gerade nicht. Versuch es gleich noch einmal.',
  },
  en: {
    contact: "My language model isn't responding right now, so I can't give you a real answer. If you'd like to talk to Samuel about a project: the free 20-minute fit call is right below this answer.",
    plain: "My language model isn't responding right now. Please try again in a moment.",
  },
});

/**
 * Feste Antwort, wenn kein Modell antwortet (alle Stufen gescheitert, kein Anbieter
 * konfiguriert oder Zeitbudget aufgebraucht). Deutsch, außer der Besucher schreibt
 * erkennbar Englisch. Schließt den Kontakt-Zustand ein, sofern freigegeben.
 */
export function buildFallbackPayload({ prompt = '', contactConfig = siteConfig.contact, liveBooking = false, reason = 'providers_unavailable', attempts = [] } = {}) {
  const copy = isEnglish(String(prompt)) ? FALLBACK_TEXT.en : FALLBACK_TEXT.de;
  const contact = buildContactPayload(contactConfig);
  const payload = {
    text: contact ? copy.contact : copy.plain,
    sources: [],
    contact_card: Boolean(contact),
    ...(contact ? { contact: liveBooking ? { ...contact, live_slots: true } : contact } : {}),
    waypoint_card: false,
    coverage: 'NOT_COVERED',
    fallback: true,
    fallback_reason: reason,
    ...(attempts.length ? { attempts: [...attempts] } : {}),
    provider: 'fallback',
    model: null,
  };
  return withFunnelMeta(payload, { contactReason: contact ? 'fallback' : null, fallback: reason });
}

export function buildContactPayload(contactConfig) {
  if (!contactConfig || contactConfig.approved !== true) return null;
  const bookingUrl = safeHttpUrl(contactConfig.booking_url);
  const email = isValidEmail(contactConfig.email) ? contactConfig.email.trim() : null;
  if (!bookingUrl && !email) return null;
  return {
    ...(bookingUrl ? { booking_url: bookingUrl } : {}),
    ...(email ? { email } : {}),
  };
}

export function createWorkerHandler(config = siteConfig, { bookingAdapter = null, now = null } = {}) {
  const effectiveConfig = config && typeof config === "object" ? config : siteConfig;
  let cachedBookingAdapter = bookingAdapter ? assertBookingAdapter(bookingAdapter) : null;
  const adapterResolver = (env) => {
    if (!cachedBookingAdapter) {
      cachedBookingAdapter = createBookingAdapter(effectiveConfig.booking_slots, env, { now });
    }
    return cachedBookingAdapter;
  };
  return {
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
      const liveBooking = effectiveConfig.booking_slots?.enabled === true &&
        effectiveConfig.booking_slots.provider === 'calcom' &&
        Boolean(env.CALCOM_API_KEY && env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY);
      if (url.pathname === '/api/agent/voice') {
        return upgradeVoice(request, env, {
          allowed: isAllowedOrigin(request, url),
          limited: () => isRateLimited(clientIp(request)),
          answer: (payload, voice) => agentAnswer(payload, env, effectiveConfig, liveBooking, voice, { request, url }),
        });
      }
      if (url.pathname === FIT_CALL_PATH) return handleFitCallRedirect(request, url, env, effectiveConfig);
      if (url.pathname === "/api/agent") return handleAgent(request, env, ctx, effectiveConfig, liveBooking);
      if (effectiveConfig.booking_slots?.enabled === true) {
        if (url.pathname === "/api/booking/slots") {
          return handleBookingSlots(request, env, effectiveConfig, { resolveAdapter: adapterResolver, now });
        }
        if (url.pathname === "/api/booking/reserve") {
          return handleBookingReserve(request, env, effectiveConfig, { resolveAdapter: adapterResolver, now });
        }
      }
      if (url.pathname.startsWith("/api/")) return json({ error: "not_found" }, 404);
      return env.ASSETS.fetch(request);
    },
  };
}

export default createWorkerHandler();

function resolveBookingAdapter(config, env, options) {
  if (typeof options.resolveAdapter === "function") return options.resolveAdapter(env);
  if (options.bookingAdapter) return assertBookingAdapter(options.bookingAdapter);
  return createBookingAdapter(config.booking_slots, env, { now: options.now });
}

async function handleBookingSlots(request, env, config, options) {
  if (request.method !== "GET") {
    return json({ error: "Only GET requests are accepted." }, 405, { Allow: "GET" });
  }

  const url = new URL(request.url);
  if (!isAllowedOrigin(request, url)) {
    return json({ error: "Origin not allowed." }, 403);
  }

  if (isRateLimited(clientIp(request))) {
    return json({ error: "Too many requests." }, 429);
  }

  const queryInput = {
    from: url.searchParams.get("from"),
    to: url.searchParams.get("to"),
    timezone: url.searchParams.get("timezone"),
    duration_minutes: url.searchParams.get("duration_minutes"),
  };
  const validated = validateListSlotsInput(queryInput, config.booking_slots, { now: options.now });
  if (!validated.ok) {
    return json({ error: validated.error }, 400);
  }

  if (config.booking_slots.provider === 'calcom' &&
      !(env.CALCOM_API_KEY && env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY)) {
    return json({ error: 'booking_provider_unavailable' }, 503);
  }

  let adapter;
  try {
    adapter = resolveBookingAdapter(config, env, options);
  } catch (error) {
    if (error instanceof BookingProviderNotConfiguredError) {
      return json({ error: "booking_provider_unavailable" }, 503);
    }
    throw error;
  }

  const result = await adapter.listSlots(validated.value);
  if (!result?.ok) {
    return json({ error: result?.error || "booking_slots_failed" }, result?.code === "invalid_request" ? 400 : 502);
  }

  return json({
    enabled: true,
    ...(result.mode === "live" ? { siteKey: env.TURNSTILE_SITE_KEY } : {}),
    provider: result.provider,
    mode: result.mode ?? "preview",
    timezone: result.timezone,
    slots: Array.isArray(result.slots) ? result.slots : [],
  });
}

async function handleBookingReserve(request, env, config, options) {
  if (request.method !== "POST") {
    return json({ error: "Only POST requests are accepted." }, 405, { Allow: "POST" });
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return json({ error: "Requests must be JSON." }, 415);
  }

  const url = new URL(request.url);
  if (!isAllowedOrigin(request, url)) {
    return json({ error: "Origin not allowed." }, 403);
  }

  if (isRateLimited(clientIp(request))) {
    return json({ error: "Too many requests." }, 429);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "JSON could not be read." }, 400);
  }

  const validated = validateBookingRequest(payload);
  if (!validated.ok) {
    return json({ error: validated.error }, 400);
  }

  if (config.booking_slots.provider === 'calcom' &&
      !(env.CALCOM_API_KEY && env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SITE_KEY)) {
    return json({ error: 'booking_provider_unavailable' }, 503);
  }

  let adapter;
  try {
    adapter = resolveBookingAdapter(config, env, options);
  } catch (error) {
    if (error instanceof BookingProviderNotConfiguredError) {
      return json({ error: "booking_provider_unavailable" }, 503);
    }
    throw error;
  }

  if (adapter.id === 'calcom') {
    const token = payload.botToken;
    if (typeof token !== 'string' || !token || token.length > 2048) return json({ error: 'challenge_required' }, 403);
    try {
      const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST', signal: AbortSignal.timeout(5000),
        body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
      });
      const check = response.ok && await response.json();
      if (!check.success || check.action !== 'booking' || check.hostname !== url.hostname) {
        return json({ error: 'challenge_failed' }, 403);
      }
    } catch { return json({ error: 'challenge_unavailable' }, 503); }
  }
  const result = await adapter.createBooking(validated.value);
  if (!result?.ok) {
    const status = result?.code === "slot_unavailable"
      ? 409
      : result?.code === "slot_not_found"
        ? 404
        : result?.code === "invalid_request"
          ? 400
          : 502;
    return json({ error: result?.code || "booking_failed", message: result?.error || "Booking failed." }, status);
  }

  return json({
    ok: true,
    provider: result.provider,
    mode: result.mode ?? "preview",
    status: result.status,
    bookingId: result.bookingId,
    slot: result.slot,
  }, 201);
}

// Kontakt-Link (optional über den Zähl-Endpunkt) und Funnel-Ereignisse eines fertigen Zuges.
function finishTurn(outcomePayload, env, config, { request, url, prompt }) {
  const traffic = classifyTraffic({ request, url, prompt });
  const lang = isEnglish(String(prompt || '')) ? 'en' : 'de';
  trackedContact(outcomePayload, { origin: url?.origin, traffic, contactConfig: config.contact });
  recordAgentTurn(env, outcomePayload, { traffic, lang });
  return outcomePayload;
}

// GET /api/go/fit-call: zählt den Klick (ohne Cookies, ohne personenbezogene Daten)
// und leitet auf den freigegebenen Buchungslink weiter.
function handleFitCallRedirect(request, url, env, config) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return json({ error: 'Only GET requests are accepted.' }, 405, { Allow: 'GET, HEAD' });
  }
  const target = buildContactPayload(config.contact)?.booking_url;
  if (!target) return json({ error: 'not_found' }, 404);
  if (request.method === 'GET') {
    recordFunnelEvent(env, 'fit_call_click', { traffic: classifyTraffic({ request, url }), reason: 'redirect' });
  }
  return new Response(null, {
    status: 302,
    headers: {
      Location: target,
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

async function agentAnswer(payload, env, config, liveBooking, voice, visit = {}) {
  const input = normalizeAgentInput(payload, config);
  if (!input.ok) return json({ error: input.error }, 400);
  if (isPhoneHomePhrase(input.value.prompt) && config.contact?.approved === true) {
    const phone = phoneHomeReply(env.PUBLIC_CONTACT_PHONE);
    if (phone) return json(phone);
  }
  const outcome = await executeAgentTurn({
    input: input.value, env, emitEvent: null, turnStartMs: Date.now(), config, liveBooking, voice,
  });
  if (outcome.ok) {
    return json(finishTurn(outcome.payload, env, config, { ...visit, prompt: input.value.prompt }), 200);
  }
  return json(outcome.errorPayload, outcome.status);
}

async function handleAgent(request, env, ctx, config = siteConfig, liveBooking = false) {
  if (request.method !== "POST") {
    return json({ error: "Only POST requests are accepted." }, 405, { Allow: "POST" });
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return json({ error: "Requests must be JSON." }, 415);
  }

  const url = new URL(request.url);
  if (!isAllowedOrigin(request, url)) {
    return json({ error: "Origin not allowed." }, 403);
  }

  if (isRateLimited(clientIp(request))) {
    return json({ error: "Too many requests." }, 429);
  }

  let payload;
  try {
    payload = await request.json();
  } catch (error) {
    return json({ error: "JSON could not be read." }, 400);
  }

  const input = normalizeAgentInput(payload, config);
  if (!input.ok) {
    return json({ error: input.error }, 400);
  }

  if (isPhoneHomePhrase(input.value.prompt) && config.contact?.approved === true) {
    const phone = phoneHomeReply(env.PUBLIC_CONTACT_PHONE);
    if (phone) return json(phone);
  }

  const turnStartMs = Date.now();
  const streaming = wantsEventStream(request, payload);

  if (!streaming) {
    const outcome = await executeAgentTurn({
      input: input.value,
      env,
      emitEvent: null,
      turnStartMs,
      config,
      liveBooking,
    });
    if (outcome.ok) return json(finishTurn(outcome.payload, env, config, { request, url, prompt: input.value.prompt }), 200);
    return json(outcome.errorPayload, outcome.status);
  }

  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();
  let writeChain = Promise.resolve();

  const emitEvent = (partial) => {
    let ev;
    try {
      ev = createAgentEvent({ ...partial, turn_id: input.value.turnId }, { turnStartMs });
    } catch {
      return;
    }
    writeChain = writeChain
      .then(() => writer.write(encoder.encode(formatSseFrame('agent.event', ev))))
      .catch(() => {});
  };

  const streamTask = (async () => {
    try {
      const outcome = await executeAgentTurn({
        input: input.value,
        env,
        emitEvent,
        turnStartMs,
        config,
        liveBooking,
      });

      if (outcome.ok) {
        finishTurn(outcome.payload, env, config, { request, url, prompt: input.value.prompt });
        writeChain = writeChain
          .then(() => writer.write(encoder.encode(formatSseFrame('agent.result', outcome.payload))))
          .catch(() => {});
        emitEvent({
          type: 'turn.completed',
          action_id: 'turn-001',
          status: 'success',
          duration_ms: Math.max(0, Date.now() - turnStartMs),
          metadata: {
            provider: outcome.payload.provider,
            coverage: outcome.payload.coverage,
            sources: outcome.payload.sources.length,
          },
        });
      } else {
        writeChain = writeChain
          .then(() =>
            writer.write(
              encoder.encode(
                formatSseFrame('agent.error', { ...outcome.errorPayload, status: outcome.status }),
              ),
            ),
          )
          .catch(() => {});
      }

      await writeChain;
      try {
        await writer.close();
      } catch {
        /* client may have disconnected */
      }
    } catch {
      try {
        await writer.close();
      } catch {
        /* ignore */
      }
    }
  })();

  if (typeof ctx?.waitUntil === 'function') {
    ctx.waitUntil(streamTask);
  }

  return new Response(readable, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
    },
  });
}

function normalizeAgentInput(payload, config = siteConfig) {
  const prompt = trimMax(payload?.prompt, AGENT_PROMPT_MAX);
  if (!prompt) {
    return { ok: false, error: "A prompt is required." };
  }

  let history = [];
  if (Array.isArray(payload?.history)) {
    history = payload.history
      .slice(-AGENT_HISTORY_MAX)
      .map((item) => ({
        role: item?.role === "assistant" ? "assistant" : "user",
        content: trimMax(item?.content, AGENT_HISTORY_ITEM_MAX),
      }))
      .filter((item) => item.content);
  }

  const params = clampParams(payload?.params, config);
  const lastSourceIds = Array.isArray(payload?.last_source_ids)
    ? payload.last_source_ids.filter((id) => typeof id === 'string').slice(0, 5)
    : [];
  const turnId = turnIdFor(payload?.turn_id ?? 1);
  const stream = Boolean(payload?.stream);
  return { ok: true, value: { prompt, history, params, lastSourceIds, turnId, stream } };
}

function clampParams(value, config = siteConfig) {
  const out = {};
  if (!value || typeof value !== 'object') return out;
  for (const [key, spec] of Object.entries(config?.persona_params || {})) {
    if (!Number.isFinite(Number(value[key]))) continue;
    const number = Number(value[key]);
    out[key] = Math.min(Number(spec.max), Math.max(Number(spec.min), number));
  }
  return out;
}

function contactOfferText(contactConfig, prompt) {
  if (!contactConfig || contactConfig.approved !== true) return '';
  const offer = contactConfig.offer;
  if (!offer || typeof offer !== 'object') return '';
  return String((isEnglish(String(prompt ?? '')) ? offer.en : offer.de) || offer.de || '').trim();
}

function buildAgentMessages({ prompt, history, params }, retrieved, contact = null) {
  const messages = [];
  const hasEarlierReply = history.some((item) => item.role === 'assistant');
  const visitorSetsLook = /\b(warmer|cooler|softer|sharper|shorter|longer|wärmer|kühler|weicher|schärfer|kürzer|ausführlicher)\b/i.test(prompt)
    || /(?<![\p{L}\p{N}_])bunt(?:er|es|e)?(?![\p{L}\p{N}_])/iu.test(prompt)
    || hasColorIntent(prompt);
  messages.push({ role: "system", content: buildServerPrompt({ persona, params, retrieved, fallback: FALLBACK_DE, hasEarlierReply: hasEarlierReply || visitorSetsLook, contact }) });
  for (const item of history) {
    messages.push({ role: item.role, content: item.content });
  }
  messages.push({ role: "user", content: prompt });
  return messages;
}

const FALLBACK_DE = 'Dazu habe ich nichts Belegtes. Ich kann dir erklären, was HAI ist, woran Samuel arbeitet oder wie diese Seite funktioniert.';

function buildWaypointPayload(retrieved, validIds = []) {
  if (retrieved?.coverage !== 'GIVEN' || !Array.isArray(retrieved?.hits)) return null;
  const byId = new Map(retrieved.hits.map((hit) => [hit.id, hit]));
  const ordered = [];
  const seen = new Set();
  for (const id of validIds) {
    if (byId.has(id) && !seen.has(id)) {
      seen.add(id);
      ordered.push(byId.get(id));
    }
  }
  for (const hit of retrieved.hits) {
    if (hit && !seen.has(hit.id)) {
      seen.add(hit.id);
      ordered.push(hit);
    }
  }
  for (const hit of ordered) {
    const url = safeHttpUrl(hit.link);
    if (!url) continue;
    const waypoint = Array.isArray(hit.waypoints)
      ? hit.waypoints.find((w) => typeof w === 'string' && w.trim() && w.trim() !== '*')
      : null;
    if (!waypoint) continue;
    return {
      kind: 'read_more',
      id: hit.id,
      waypoint: waypoint.trim(),
      title: String(hit.title || hit.id || '').trim(),
      url,
    };
  }
  return null;
}

function finalizeResponse(result, provider, retrieved, contactConfig = siteConfig.contact, liveBooking = false) {
  return json(buildFinalPayload(result, provider, retrieved, contactConfig, liveBooking));
}

async function callMiniMax(messages, env, timeoutMs = AGENT_TIMEOUT_MS, voice) {
  // MiniMax keys from Samuel's Token/Coding plan work on the Anthropic-compatible
  // endpoint (same as Hermes: https://api.minimax.io/anthropic, model MiniMax-M3.1-Flash).
  const model = env.MINIMAX_MODEL || DEFAULT_MINIMAX_MODEL;
  const base = env.MINIMAX_BASE_URL || MINIMAX_ANTHROPIC_BASE_URL;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
  const turns = messages.filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => ({ role: m.role, content: m.content }));

  try {
    const response = await fetch(`${base}/v1/messages`, {
      method: "POST",
      headers: {
        "x-api-key": env.MINIMAX_API_KEY,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        system,
        messages: turns,
        ...(voice?.onText ? { stream: true } : {}),
        max_tokens: AGENT_MAX_TOKENS,
        temperature: AGENT_TEMPERATURE,
      }),
      signal: voice ? AbortSignal.any([controller.signal, voice.signal]) : controller.signal,
    });

    if (!response.ok) {
      // Diagnose ohne Secrets und ohne Nutzerinhalt: nur Status, Fehlertyp, Providermeldung, Rate-Limit-Header.
      let detail = null;
      try {
        const body = await response.json();
        detail = {
          type: body?.error?.type ?? body?.type ?? null,
          message: String(body?.error?.message ?? body?.base_resp?.status_msg ?? "").slice(0, 200),
          code: body?.base_resp?.status_code ?? null,
        };
      } catch {}
      const rl = {};
      for (const [k, v] of response.headers) if (/ratelimit|retry-after/i.test(k)) rl[k] = v;
      console.warn("agent_provider_status", "minimax", response.status, JSON.stringify(detail), JSON.stringify(rl));
      return {
        ok: false,
        status: response.status,
        detail,
        reason: providerFailureReason(null, response),
      };
    }

    if (voice?.onText) {
      const streamed = stripThinking(await readMiniMaxText(response.body, voice.onText));
      return { ok: Boolean(streamed), text: streamed, model };
    }
    const data = await response.json();
    const text = stripThinking((data?.content || [])
      .filter((block) => block?.type === "text" && typeof block.text === "string")
      .map((block) => block.text)
      .join("")
      .trim());
    if (!text) {
      console.warn("agent_provider_empty", "minimax", data?.stop_reason ?? null);
      return { ok: false, reason: 'empty' };
    }

    return { ok: true, text, model };
  } catch (error) {
    console.warn("agent_provider_error", "minimax", error?.name ?? "error");
    return { ok: false, reason: providerFailureReason(error, null) };
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAI(messages, env, timeoutMs = AGENT_TIMEOUT_MS) {
  const model = env.OPENAI_MODEL;
  const base = String(env.OPENAI_BASE_URL || DEFAULT_OPENAI_BASE_URL).replace(/\/+$/, "");
  const provider = env.OPENAI_PROVIDER || (base.includes("openrouter.ai") ? "openrouter" : "openai");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  // OpenRouter empfiehlt Herkunfts-Header; ohne sie funktioniert der Aufruf,
  // die Zuordnung im Dashboard fehlt aber.
  const headers = {
    "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
    "Content-Type": "application/json",
  };
  if (base.includes("openrouter.ai")) {
    headers["HTTP-Referer"] = "https://www.xn--agentfhig-02a.de/";
    headers["X-Title"] = "agentfaehig.de";
  }

  try {
    const response = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        messages,
        max_tokens: AGENT_MAX_TOKENS,
        temperature: AGENT_TEMPERATURE,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      // Nur Status und Fehlertyp protokollieren, nie Schlüssel oder Besucherinhalt.
      let detail = null;
      try {
        const body = await response.json();
        detail = {
          type: body?.error?.type ?? body?.type ?? null,
          message: String(body?.error?.message ?? "").slice(0, 200),
        };
      } catch {}
      console.warn("agent_provider_status", provider, response.status, JSON.stringify(detail));
      return {
        ok: false,
        status: response.status,
        reason: providerFailureReason(null, response),
      };
    }

    const data = await response.json();
    const text = stripThinking(extractChatText(data));
    if (!text) return { ok: false, reason: 'empty' };

    return { ok: true, text, provider, model };
  } catch (error) {
    console.warn("agent_provider_error", provider, error?.name ?? "error");
    return { ok: false, reason: providerFailureReason(error, null) };
  } finally {
    clearTimeout(timer);
  }
}

function extractChatText(data) {
  const content = data?.choices?.[0]?.message?.content;
  return typeof content === "string" ? content.trim() : "";
}

async function callWorkersAI(messages, env, timeoutMs = AGENT_TIMEOUT_MS) {
  const model = env.WORKERS_AI_MODEL || DEFAULT_WORKERS_AI_MODEL;
  try {
    // AI.run kennt kein AbortSignal; die Zeitgrenze wird deshalb um das Promise gelegt.
    const run = env.AI.run(model, {
      messages,
      max_tokens: AGENT_MAX_TOKENS,
      temperature: AGENT_TEMPERATURE,
    });
    const data = await withTimeout(run, timeoutMs);
    const text = stripThinking(workersAiText(data));
    if (!text) {
      console.warn("agent_provider_empty", "workers-ai", model);
      return { ok: false, reason: 'empty' };
    }
    return { ok: true, text, model };
  } catch (error) {
    console.warn("agent_provider_error", "workers-ai", error?.name ?? "error");
    return { ok: false, reason: providerFailureReason(error, null) };
  }
}

// Workers AI liefert je nach Modell { response } oder { choices: [...] }.
function workersAiText(data) {
  if (typeof data === "string") return data;
  if (typeof data?.response === "string") return data.response;
  const content = data?.choices?.[0]?.message?.content;
  return typeof content === "string" ? content : "";
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(`timed out after ${ms}ms`);
      error.name = "TimeoutError";
      reject(error);
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function stripThinking(text) {
  return String(text || "")
    .replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi, " ")
    .replace(/<think\b[^>]*>[\s\S]*$/gi, " ")
    .replace(/<\/?think\b[^>]*>/gi, " ")
    .trim();
}

function isAllowedOrigin(request, url) {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  let originHost;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch (error) {
    return false;
  }

  if (originHost === url.host.toLowerCase()) return true;
  return ALLOWED_ORIGIN_HOSTS.has(originHost);
}

function clientIp(request) {
  return (
    request.headers.get("cf-connecting-ip") ||
    (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    "unknown"
  );
}

function isRateLimited(ip) {
  const now = Date.now();
  const bucket = agentRateBuckets.get(ip);

  if (agentRateBuckets.size > 5000) {
    for (const [key, value] of agentRateBuckets) {
      if (now - value.windowStart >= RATE_LIMIT_WINDOW_MS) {
        agentRateBuckets.delete(key);
      }
    }
  }

  if (!bucket || now - bucket.windowStart >= RATE_LIMIT_WINDOW_MS) {
    agentRateBuckets.set(ip, { windowStart: now, count: 1 });
    return false;
  }

  bucket.count += 1;
  return bucket.count > RATE_LIMIT_MAX;
}

function json(payload, status = 200, extraHeaders = {}) {
  return new Response(status === 204 ? null : JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}
function trimMax(value, max) {
  return String(value || "").trim().slice(0, max);
}

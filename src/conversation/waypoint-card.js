// Calm Stage 1 "Reinlesen" (Read more) waypoint card rendered below a finished answer.
// Server sends { kind: 'read_more', id, waypoint, title, url }; all fields are
// treated as untrusted data. Only http(s) URLs are accepted, and all text is
// written exclusively via textContent.

function safeHttpUrl(link) {
  if (typeof link !== 'string') return null;
  const trimmed = link.trim();
  if (!trimmed) return null;
  try {
    // No base URL on purpose: relative and protocol-relative links throw.
    const { protocol } = new URL(trimmed);
    return protocol === 'http:' || protocol === 'https:' ? trimmed : null;
  } catch {
    return null;
  }
}

const COPY = Object.freeze({
  de: {
    ariaLabel: 'Reinlesen',
    label: 'Reinlesen',
    waypointLabels: {
      'what-this-is': 'Was ist das?',
      creator: 'Über Samuel',
      'product-for-x': 'Praxis & Projekte',
    },
  },
  en: {
    ariaLabel: 'Read more',
    label: 'Read more',
    waypointLabels: {
      'what-this-is': 'What this is',
      creator: 'About Samuel',
      'product-for-x': 'Practice & projects',
    },
  },
});

/**
 * @param {unknown} raw `waypoint` from the agent result
 * @returns {{kind: 'read_more', id: string|null, waypoint: string|null, title: string, url: string}|null}
 */
export function normalizeWaypoint(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const url = safeHttpUrl(raw.url ?? raw.link);
  if (!url) return null;
  const title = typeof raw.title === 'string' && raw.title.trim()
    ? raw.title.trim()
    : url;
  const waypoint = typeof raw.waypoint === 'string' && raw.waypoint.trim()
    ? raw.waypoint.trim()
    : null;
  const id = typeof raw.id === 'string' && raw.id.trim()
    ? raw.id.trim()
    : null;
  return {
    kind: 'read_more',
    id,
    waypoint,
    title,
    url,
  };
}

/**
 * @param {Document} doc
 * @param {unknown} raw
 * @param {{lang?: 'de'|'en'}} [options]
 * @returns {HTMLElement|null} null when no valid read-more URL exists
 */
export function renderWaypointCard(doc, raw, { lang = 'de' } = {}) {
  const item = normalizeWaypoint(raw);
  if (!item) return null;

  const copy = COPY[lang === 'en' ? 'en' : 'de'];

  const card = doc.createElement('aside');
  card.className = 'waypoint-card';
  card.setAttribute('aria-label', copy.ariaLabel);

  const header = doc.createElement('div');
  header.className = 'waypoint-card-header';

  const label = doc.createElement('span');
  label.className = 'waypoint-card-label';
  const topic = item.waypoint && copy.waypointLabels[item.waypoint];
  label.textContent = topic ? `${copy.label} · ${topic}` : copy.label;
  header.append(label);

  const actions = doc.createElement('div');
  actions.className = 'waypoint-card-actions';

  const link = doc.createElement('a');
  link.className = 'waypoint-card-action';
  link.setAttribute('href', item.url);
  link.setAttribute('target', '_blank');
  link.setAttribute('rel', 'noopener noreferrer');
  link.textContent = item.title;
  actions.append(link);

  card.append(header, actions);
  return card;
}

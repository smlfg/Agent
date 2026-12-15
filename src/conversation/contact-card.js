import { mountBooking } from '../booking.js';

// Calm Stage 1 contact & booking card rendered below a finished answer.
// Server sends { booking_url, email }; both are treated as untrusted data.
// Only http(s) booking URLs and plain email addresses are accepted, and all text
// is written exclusively via textContent.

const EMAIL_RE = /^[^\s@<>,"'\\]+@[^\s@<>,"'\\]+\.[^\s@<>,"'\\]+$/;

function safeBookingHref(link) {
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

function safeEmail(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 254) return null;
  return EMAIL_RE.test(trimmed) ? trimmed : null;
}

const COPY = Object.freeze({
  de: {
    ariaLabel: 'Kontakt',
    label: 'Direkt zu Samuel',
    previewBadge: 'Vorschau',
    bookAction: 'Kostenloser Fit-Call · 20 Min',
    previewNote: 'Lokale Vorschau — noch kein echter Buchungslink aktiv.',
  },
  en: {
    ariaLabel: 'Contact',
    label: 'Reach Samuel directly',
    previewBadge: 'Preview',
    bookAction: 'Free fit call · 20 min',
    previewNote: 'Local preview — no live booking link configured yet.',
  },
});

/**
 * @param {unknown} raw `contact` from the agent result
 * @returns {{bookingUrl: string|null, email: string|null, preview: boolean}|null}
 */
export function normalizeContact(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const bookingUrl = safeBookingHref(raw.booking_url ?? raw.bookingUrl);
  const email = safeEmail(raw.email);
  if (!bookingUrl && !email) return null;
  return {
    bookingUrl,
    email,
    preview: Boolean(raw.preview),
  };
}

/**
 * @param {Document} doc
 * @param {unknown} raw
 * @param {{lang?: 'de'|'en'}} [options]
 * @returns {HTMLElement|null} null when no valid contact action exists
 */
export function renderContactCard(doc, raw, { lang = 'de' } = {}) {
  if (typeof raw?.phone === 'string' && /^\+[1-9]\d{6,14}$/.test(raw.phone)) {
    const card = doc.createElement('aside');
    card.className = 'contact-card phone-home';
    card.setAttribute('aria-label', 'Telefonkontakt');
    const link = doc.createElement('a');
    link.className = 'phone-home-call';
    link.setAttribute('href', 'tel:' + raw.phone);
    const handset = doc.createElement('span');
    handset.className = 'phone-home-handset';
    handset.setAttribute('aria-hidden', 'true');
    handset.textContent = '☎︎';
    const details = doc.createElement('span');
    const label = doc.createElement('span');
    label.className = 'contact-card-label';
    label.textContent = raw.preview ? 'Anrufen · Testnummer' : 'Samuel anrufen';
    const number = doc.createElement('span');
    number.className = 'phone-home-number';
    number.textContent = raw.phone;
    details.append(label, number);
    link.append(handset, details);
    card.append(link);
    return card;
  }
  const contact = normalizeContact(raw);
  if (!contact) return null;

  const copy = COPY[lang === 'en' ? 'en' : 'de'];

  const card = doc.createElement('aside');
  card.className = 'contact-card';
  card.setAttribute('aria-label', copy.ariaLabel);

  const header = doc.createElement('div');
  header.className = 'contact-card-header';

  const label = doc.createElement('span');
  label.className = 'contact-card-label';
  label.textContent = copy.label;
  header.append(label);

  if (contact.preview) {
    const badge = doc.createElement('span');
    badge.className = 'contact-card-badge';
    badge.textContent = copy.previewBadge;
    header.append(badge);
  }

  const actions = doc.createElement('div');
  actions.className = 'contact-card-actions';

  card.append(header, actions);
  const hasSlots = raw.live_slots === true && !contact.preview;
  if (hasSlots) {
    const live = doc.createElement('button');
    live.type = 'button';
    live.className = 'contact-card-action contact-card-action--primary';
    live.setAttribute('aria-expanded', 'false');
    live.textContent = lang === 'en' ? 'Show available times' : 'Freie Zeiten anzeigen';
    const panel = doc.createElement('section');
    panel.className = 'booking-panel';
    panel.hidden = true;
    live.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      live.setAttribute('aria-expanded', String(!panel.hidden));
      if (!panel.hidden && !panel.hasChildNodes()) mountBooking(panel, lang);
    });
    card.append(panel);
    actions.append(live);
  }

  if (contact.bookingUrl) {
    const bookLink = doc.createElement('a');
    bookLink.className = hasSlots ? 'contact-card-action' : 'contact-card-action contact-card-action--primary';
    bookLink.setAttribute('href', contact.bookingUrl);
    bookLink.setAttribute('target', '_blank');
    bookLink.setAttribute('rel', 'noopener noreferrer');
    bookLink.textContent = hasSlots ? 'Cal.com' : copy.bookAction;
    actions.append(bookLink);
  }

  if (contact.email) {
    const mailLink = doc.createElement('a');
    mailLink.className = 'contact-card-action';
    mailLink.setAttribute('href', `mailto:${contact.email}`);
    mailLink.textContent = contact.email;
    actions.append(mailLink);
  }


  if (contact.preview) {
    const note = doc.createElement('p');
    note.className = 'contact-card-note';
    note.textContent = copy.previewNote;
    card.append(note);
  }

  return card;
}

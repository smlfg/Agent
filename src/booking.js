const en = new URLSearchParams(location.search).get('lang') === 'en';
const t = (de, english) => en ? english : de;
const el = selector => document.querySelector(selector);
const form = el('form');
const submit = el('button');
const status = el('#status');
const select = el('#slot');
document.documentElement.lang = en ? 'en' : 'de';
el('#notice').textContent = t(
  'Beim Bestätigen übermittelt Agentfähig deinen Namen, deine E-Mail-Adresse und die gewählte Zeit an Cal.com, damit Samuel den Termin mit dir vereinbaren kann. Cloudflare Turnstile prüft den Browser zum Schutz vor automatisierten Buchungen.',
  'When you confirm, Agentfähig sends your name, email and selected time to Cal.com so Samuel can arrange your appointment. Cloudflare Turnstile checks your browser to prevent automated bookings.');
el('#privacy').textContent = t('Datenschutz', 'Privacy');
el('#fallback').textContent = t('Direkt bei Cal.com buchen', 'Book directly on Cal.com');
el('#time').textContent = t('Freie Termine (Berliner Zeit)', 'Available times (Berlin time)');
submit.textContent = t('Ausgewählten Termin verbindlich buchen', 'Confirm and book selected time');
status.textContent = t('Freie Zeiten werden geladen …', 'Loading available times …');
let token = '';
let submitting = false;

async function load() {
  const result = await fetch('/api/booking/slots', { cache: 'no-store' });
  if (!result.ok) throw new Error();
  const data = await result.json();
  if (data.mode !== 'live' || !data.siteKey) throw new Error();
  const format = new Intl.DateTimeFormat(en ? 'en-GB' : 'de-DE', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin',
  });
  for (const slot of data.slots) {
    if (slot.available) select.add(new Option(format.formatRange(new Date(slot.start), new Date(slot.end)), slot.id));
  }
  if (!select.length) {
    status.textContent = t('Zurzeit sind keine Zeiten frei.', 'There are currently no available times.');
    return;
  }
  select.selectedIndex = -1;
  form.hidden = false;
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  await new Promise((resolve, reject) => {
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  const invalidate = () => { token = ''; submit.disabled = true; };
  window.turnstile.render('#challenge', { sitekey: data.siteKey, action: 'booking',
    callback: value => { token = value; submit.disabled = submitting; },
    'expired-callback': invalidate, 'error-callback': invalidate,
  });
  status.textContent = '';
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitting || !token || !form.reportValidity()) return;
  submitting = true;
  submit.disabled = true;
  const selected = select.selectedOptions[0].textContent;
  const body = JSON.stringify({ slotId: select.value, visitorName: el('#name').value,
    visitorEmail: el('#email').value, confirmed: true, botToken: token });
  form.hidden = true;
  status.textContent = t('Buchung wird übermittelt …', 'Sending booking …');
  try {
    const response = await fetch('/api/booking/reserve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    if (response.status === 409) {
      status.textContent = t('Dieser Termin wurde inzwischen belegt. Lade die Seite für aktuelle Zeiten neu.', 'This time is no longer available. Reload for current times.');
      return;
    }
    if (response.status === 403 || response.status === 429) {
      status.textContent = t('Buchung abgewiesen. Bitte versuche es später erneut.', 'Booking declined. Please try again later.');
      return;
    }
    const data = await response.json();
    if (!response.ok || !data.ok || data.mode !== 'live') throw new Error();
    form.reset();
    status.textContent = (data.status === 'accepted' ? t('Termin bestätigt · ', 'Booking confirmed · ') :
      t('Termin angefragt · ', 'Booking awaiting confirmation · ')) + selected;
  } catch {
    status.textContent = t('Buchungsstatus unklar. Prüfe deine E-Mails, bevor du erneut buchst.', 'Booking status unknown. Check your email before booking again.');
  }
});
load().catch(() => {
  form.hidden = true;
  status.textContent = t('Live-Buchung derzeit nicht verfügbar.', 'Live booking is currently unavailable.');
});

let loadingChallenge;
function challengeAPI() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!loadingChallenge) {
    loadingChallenge = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload = () => resolve(window.turnstile);
      script.onerror = () => { loadingChallenge = null; reject(new Error('Turnstile unavailable')); };
      document.head.append(script);
    });
  }
  return loadingChallenge;
}

function calendarDownload(booking, doc, label) {
  if (booking.status !== 'accepted' || !/^[a-zA-Z0-9_-]{1,50}$/.test(booking.bookingId ?? '')) return null;
  const start = new Date(booking.slot?.start);
  const end = new Date(booking.slot?.end);
  if (!booking.slot?.start || !booking.slot?.end || !(end > start)) return null;

  const utc = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const calendar = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Agentfaehig//Agent-Check//DE',
    'BEGIN:VEVENT', 'UID:' + booking.bookingId + '@agentfaehig.de',
    'DTSTAMP:' + utc(new Date()), 'DTSTART:' + utc(start), 'DTEND:' + utc(end),
    'SUMMARY:Agent-Check mit Samuel', 'STATUS:CONFIRMED', 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
  const link = doc.createElement('a');
  link.className = 'contact-card-action';
  link.download = 'agent-check.ics';
  link.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(calendar);
  link.textContent = label;
  return link;
}

export function mountBooking(panel, lang = 'de') {
  const en = lang === 'en';
  panel.innerHTML = `<p role="status" data-status></p>
    <form hidden>
      <label><span data-time></span><select data-slot required></select></label>
      <fieldset hidden>
        <div class="booking-person"><label>Name<input data-name required minlength="2" maxlength="120" autocomplete="name"></label>
        <label>E-Mail<input data-email type="email" required maxlength="254" autocomplete="email"></label></div>
        <p class="contact-card-note"><span data-notice></span> <a data-privacy href="https://www.human-agent-interface.com/datenschutz/" target="_blank" rel="noopener noreferrer"></a></p>
        <div data-challenge></div><button class="contact-card-action contact-card-action--primary" disabled></button>
      </fieldset>
    </form>`;
  const t = (de, english) => en ? english : de;
  const el = selector => panel.querySelector(selector);
  const form = el('form');
  const submit = el('button');
  const status = el('[data-status]');
  const select = el('[data-slot]');

  el('[data-notice]').textContent = t(
    'Beim Bestätigen übermittelt Agentfähig deinen Namen, deine E-Mail-Adresse und die gewählte Zeit an Cal.com, damit Samuel den Termin mit dir vereinbaren kann. Cloudflare Turnstile prüft den Browser zum Schutz vor automatisierten Buchungen.',
    'When you confirm, Agentfähig sends your name, email and selected time to Cal.com so Samuel can arrange your appointment. Cloudflare Turnstile checks your browser to prevent automated bookings.');
  el('[data-privacy]').textContent = t('Datenschutz', 'Privacy');

  el('[data-time]').textContent = t('Freie Termine (Berliner Zeit)', 'Available times (Berlin time)');
  submit.textContent = t('Termin verbindlich buchen', 'Confirm booking');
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
    select.add(new Option(t('Zeit wählen …', 'Choose a time …'), '', true, true), 0);
    select.options[0].disabled = true;
    status.textContent = '';
    form.hidden = false;
    select.addEventListener('change', () => { el('fieldset').hidden = false; });

    await new Promise(resolve => select.addEventListener('change', resolve, { once: true }));
    const api = await challengeAPI();
    if (!panel.isConnected) return;
    const invalidate = () => { token = ''; submit.disabled = true; };
    api.render(el('[data-challenge]'), { sitekey: data.siteKey, action: 'booking', size: 'flexible',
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
    const body = JSON.stringify({ slotId: select.value, visitorName: el('[data-name]').value,
      visitorEmail: el('[data-email]').value, confirmed: true, botToken: token });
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
      const download = calendarDownload(data, panel.ownerDocument, t('Zum Kalender hinzufügen', 'Add to calendar'));
      if (download) status.after(download);
    } catch {
      status.textContent = t('Buchungsstatus unklar. Prüfe deine E-Mails, bevor du erneut buchst.', 'Booking status unknown. Check your email before booking again.');
    }
  });
  load().catch(() => {
    form.hidden = true;
    status.textContent = t('Live-Buchung derzeit nicht verfügbar.', 'Live booking is currently unavailable.');
  });
}

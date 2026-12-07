# ADR-0008 — Terminbuchung in Stufen: Kontaktkarte (Stufe 1) & anbieterneutrales Slot-Gerüst (Stufe 3)

- **Status:** Stufe 1 freigeschaltet (`approved: true`, 29.11.2026); Stufe 3 als anbieterneutrales Adapter-Gerüst lokal vorbereitet (`booking_slots.enabled: false`)
- **Datum:** 29.11.2026
- **Bezieht sich auf:** [`ADR-0002`](ADR-0002-agent-als-interface.md), [`ADR-0007`](ADR-0007-wissen-per-pre-retrieval.md), [`EXECUTION_PLAN-M0-M5.md`](../EXECUTION_PLAN-M0-M5.md) (`R2b`), [`site-config.json`](../../deploy/agentfaehig-site/src/site-config.json)

## Kontext

In der Live-Oberfläche lehnt der Agent Termin- und Verfügbarkeitsfragen aktuell bewusst ab (`persona.json`: `"promise a date"`, `safety.limits.no_promises_about_availability: true`). Gleichzeitig existiert in `deploy/agentfaehig-site/src/site-config.json` bereits das vorbereitete Feld `contact` (`booking_url: null`, `email: null`, `approved: false`) sowie in `worker.js` das `contact_card`-Flag.

Samuel möchte am 29.11.2026 beide Wege lokal vorbereiten, **ohne** bereits live zu schalten:
1. **Stufe 1** (Kontakt-/Buchungskarte) heute lokal komplett baubar und testbar.
2. **Stufe 3** (Hybrid Live-Slots: freie Zeitfenster lesen + explizite Buchung mit Bestätigung) über ein **anbieterneutrales Adapter-Interface** und einen deterministischen Mock-Adapter vorbereiten, ohne sich vorab auf ein Kalender-Tool (Cal.com, Google Calendar o. Ä.) festzulegen.

## Entscheidung

### 1. Stufe 1 — Deterministische Kontakt- und Buchungskarte (lokal fertig, produktiv AUS)

- **Server (`worker.js`):** `buildContactPayload(config.contact)` liefert genau dann `{ booking_url?, email? }`, wenn `retrieved.business === true`, `contact.approved === true` und mindestens eine gültige `http(s)`-`booking_url` oder eine gültige `email` konfiguriert ist. Solange `contact.approved` `false` bleibt, sendet `/api/agent` weiterhin `contact_card: false` und keinen `contact`-Block.
- **Frontend (`src/conversation/contact-card.js`, `src/styles/contact-card.css`, `src/conversation/conversation.js`):** Rendert eine ruhige Kontaktkarte unterhalb der abgeschlossenen Antwort (und eventueller Quellen-Chips), strikt mit `textContent`, `http(s)`-/`mailto:`-Validierung, maximal einer Karte pro aktivem Gesprächspaar und sauberem Auflösen beim nächsten Turn.
- **Lokale Vorschau (`src/main.js`):** Nur außerhalb von Produktions-Hosts und nur mit `?preview-contact` ergänzt der Dev-Adapter lokal ein Vorschau-Objekt (`preview: true`, `example.invalid`), damit Layout, Kontrast und Mobile/Reduced-Motion vor der Live-Freigabe geprüft werden können.

### 2. Stufe 3 — Anbieterneutrales Adapter-Gerüst (Feature-Flag AUS)

- **Feature-Flag in `site-config.json`:** `booking_slots.enabled` ist standardmäßig `false`. Solange es `false` ist, liefern `/api/booking/slots` und `/api/booking/reserve` unverändert `404 not_found`.
- **Vertrag (`deploy/agentfaehig-site/src/booking/booking-contract.js`):**
  - `BookingAdapter` mit `{ id, listSlots(query), createBooking(request) }`.
  - `validateListSlotsInput` clampt Zeitraum (`horizon_days`, max. 30 Tage) und Termindauer (`15..120` min).
  - `normalizeSlot` liefert ausschließlich freie/verfügbare Zeitfenster (`id`, `start`, `end`, `timezone`, `available`, optional `bookingUrl`) — **niemals** private Kalendertitel oder fremde Termindetails.
  - `validateBookingRequest` erzwingt `confirmed === true`, gültige `slotId`, `visitorName` und `visitorEmail`.
- **Mock-Adapter & Registry (`mock-booking-adapter.js`, `booking-registry.js`):**
  - Deterministischer In-Memory-Mock-Adapter für lokale Integrationstests (inkl. Doppelbuchungsschutz `409 slot_unavailable`).
  - Nicht konfigurierte Produktiv-Provider (z. B. `calcom`, `google-calendar`) werfen gezielt `BookingProviderNotConfiguredError` (`503 booking_provider_unavailable`).

## Sicherheits- und Privacy-Invarianten

1. **Kein blindes Schreiben durch das LLM:** Schreibende Buchungen laufen niemals autonom durch Modelltext, sondern nur über einen deterministischen Endpunkt mit zwingendem `confirmed === true` nach expliziter Besucher-Bestätigung.
2. **Keine privaten Kalenderdaten:** `listSlots` gibt ausschließlich Zeitfenster ohne Termintitel, Notizen oder Teilnehmer aus.
3. **Keine Server-Module im Client-Bundle:** Alle `booking/`-Dateien liegen unter `deploy/agentfaehig-site/src/booking/` und sind zusätzlich in `deploy/agentfaehig-site/build.sh` gegen Auslieferung in `public/` abgesichert.
4. **Keine echten URLs, E-Mails oder Secrets im Repo-Default:** Produktive Kontaktdaten und Provider-Keys bleiben bis zur ausdrücklichen Owner-Freigabe deaktiviert bzw. in Cloudflare Secrets.

## Gates vor Live-Aktivierung

### Für Stufe 1 (am 29.11.2026 durch Samuel freigeschaltet):
1. Reale `booking_url` (`https://cal.com/human-agent-interface/agent-check`) und Business-`email` (`hallo@samuelfleig.com`) in `site-config.json` eingetragen und `contact.approved = true` gesetzt.
2. Live-Deploy via `deploy.sh --prod` + `verify-live.sh`.

### Für Stufe 3 (nachgelagerter Slice):
1. Auswahl des konkreten Kalender-Backends (z. B. Cal.com API v2 oder Google Calendar) + Implementierung des Adapters hinter `booking-registry.js`.
2. Worker-Secrets setzen und `booking_slots.enabled = true` freigeben.
3. Datenschutzhinweis (`D7`) für Name/E-Mail-Erfassung sowie Spam-/Bot-Schutz (z. B. `requires_confirmation` / Turnstile) ergänzen.
4. Bestätigungs-UI (Slot-Auswahl + Name/E-Mail + expliziter Klick) sowie Prompt-/Persona-Update („nur Server-Slots nennen, nie erfinden“) inkl. `npm run eval` umsetzen.
5. Vorher-/Nachher-Browser-QA und explizite Owner-Deploy-Freigabe.

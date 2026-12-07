# ADR-0009 — Geführte Pfade V1 (`Reinlesen` & `Kontakt`) im Single-Call-Worker

- **Status:** Vorgeschlagen für `R2b` (30.11.2026)
- **Datum:** 30.11.2026
- **Bezieht sich auf:** [`EXECUTION_PLAN-M0-M5.md`](../EXECUTION_PLAN-M0-M5.md) (`R2b`), [`ADR-0007`](ADR-0007-wissen-per-pre-retrieval.md), [`ADR-0008`](ADR-0008-terminbuchung-stufen-und-adapter.md), [`worker.js`](../../deploy/agentfaehig-site/src/worker.js)

## Kontext

Im ratifizierten Rebaseline-Plan ([`EXECUTION_PLAN-M0-M5.md`](../EXECUTION_PLAN-M0-M5.md)) folgt auf `R2a` unmittelbar `R2b` (**Geführte Pfade V1: `Reinlesen` & `Kontakt`**).
- Der **`Kontakt`**-Endpunkt ist seit `ADR-0008` (Stufe 1) aktiv: Bei geschäftlichen Anfragen (`retrieved.business === true`) und freigegebener Konfiguration liefert `POST /api/agent` `contact_card: true` samt `contact`-Objekt; das Frontend rendert darunter eine ruhige Kontaktkarte.
- Für **`Reinlesen`** fehlt noch der deterministische Pfad im bestehenden Single-Call-Worker und eine passende, ruhige Karte im Frontend.

Gemäß Owner-Vorgabe (30.11.2026) soll die `Reinlesen`-Karte bei jeder belegten Wissensantwort (`coverage === 'GIVEN'`) mit passendem `waypoint` und gültigem Link erscheinen — zusätzlich zu den kleinen `[[id]]`-Quellen-Chips, jedoch unter strikter Einhaltung der **1-Card-Invariante** (maximal eine Waypoint-Card pro aktivem Gesprächspaar).

## Entscheidung

### 1. Architektur ohne DPPM / Hintergrund-Agenten
Das Routing bleibt vollständig im bestehenden Single-Call-Worker (`deploy/agentfaehig-site/src/worker.js`) und im Pre-Retrieval (`deploy/agentfaehig-site/src/search.js`). Kein Durable Object, keine Hintergrund-Agenten, keine autonomen LLM-Entscheidungen über Links.

### 2. Deterministisches Endpunkt-Routing & Priorität
`finalizeResponse` in `worker.js` ermittelt genau einen optionalen Endpunkt nach fester Priorität:
1. **`Kontakt` (Priorität 1):** Wenn `retrieved.business === true` und `buildContactPayload(contactConfig)` gültig ist → `contact_card: true`, `contact: { booking_url?, email? }`, **kein** `waypoint_card`.
2. **`Reinlesen` (Priorität 2):** Nur wenn kein `contact` aktiv ist, `retrieved.coverage === 'GIVEN'` gilt und mindestens ein Treffer in `retrieved.hits` sowohl
   - einen gültigen `http(s)`-`link` (geprüft über `safeHttpUrl`) als auch
   - mindestens einen konkreten `waypoint` (`what-this-is`, `creator`, `product-for-x`, d. h. nicht nur `'*'`) besitzt.
   - Auswahlreihenfolge: zuerst der erste tatsächlich vom Modell zitierte Treffer (`validIds`), sonst der höchstbewertete Treffer in `retrieved.hits`.
   - Ausgabe im Response-JSON: `waypoint_card: true` und `waypoint: { kind: 'read_more', id, waypoint, title, url }`.
3. **Kein Endpunkt:** Bei Smalltalk, reinen Farbwünschen oder `NOT_COVERED` wird weder `contact_card` noch `waypoint_card` gesendet.

### 3. Frontend-Darstellung (`src/conversation/`)
- [`src/conversation/waypoint-card.js`](../../src/conversation/waypoint-card.js) (und [`src/styles/waypoint-card.css`](../../src/styles/waypoint-card.css)) rendert die ruhige `Reinlesen`-Karte im gleichen visuellen System wie [`contact-card.js`](../../src/conversation/contact-card.js):
  - Ausschließlich `textContent`, strikte `http(s)`-Validierung der URL, `target="_blank" rel="noopener noreferrer"`.
  - Sprache (`de` / `en`) folgt `detectCardLanguage(prompt, text)`.
- [`src/conversation/conversation.js`](../../src/conversation/conversation.js) erzwingt die **1-Card-Invariante**: Wenn `contact_card` gerendert wird, wird keine `waypoint_card` gerendert (und umgekehrt). Beim nächsten Turn löst sich die Karte mit dem Paar auf.

## Konsequenzen
- **Sicherheit:** Keine vom LLM erfundenen URLs; nur geprüfte Chunk-Links aus `chunks.json`.
- **Ruhe:** Maximal eine Karte unter der Antwort; Smalltalk und Aussehensfragen bleiben kartenfrei.
- **Erweiterbarkeit:** Weitere Waypoints oder Stufe-3-Buchungsslots können später in denselben 1-Card-Slot einrasten.

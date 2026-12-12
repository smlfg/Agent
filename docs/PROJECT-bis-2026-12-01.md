# Historie bis 01.12.2026

Frühere Prüfungen und Planungen, unverändert ab der nächsten Überschrift. Heute gilt [PROJECT.md](PROJECT.md).

# Projektstand — Agentfähig

Stand: 01.12.2026 (Nachtrag UX/Legal-Footer + Classic-CTA; zuvor Live-Deploy `fecec98c` — 140 Vektor-Embeddings, `R2b` `Reinlesen` & `Kontakt`, `ADR-0007`-Prüfbericht, Basis `1d084af`).

## Nachtrag 01.12.2026

- **Living Surface · Fußzeile:** Rechtliche Labels auf Deutsch (`Impressum · Datenschutz · Gebaut von Samuel` in [`src/living-surface.html`](../src/living-surface.html)); hrefs unverändert (`/impressum/`, `/datenschutz/`).
- **Classic `/classic/`:** Defekten `/api/explain/`-Erklär-Agent in [`deploy/agentfaehig-site/classic-source/agentfaehig-classic-2026-10-08.html`](../deploy/agentfaehig-site/classic-source/agentfaehig-classic-2026-10-08.html) entfernt; stattdessen fester Link „Zum Live-Agenten“ nach `/`. Kein Deploy in diesem Änderungsblock.

## Nachtrag 01.12.2026

- **Living Surface · KI-Transparenzhinweis (DSGVO / EU AI Act Art. 50):** In [`src/living-surface.html`](../src/living-surface.html) steht im `.site-footer` ein deutscher Hinweis „Du sprichst mit einer KI …“ inkl. absolutem Link `https://www.human-agent-interface.com/datenschutz/#ki-chat`; Styling in [`src/styles/footer.css`](../src/styles/footer.css) (`.site-ai-notice`). Kein Deploy in diesem Nachtrag.

## English voice — local implementation · 01.12.2026

A full-response path, B sentence streaming and C ten-word chunking are present
in the isolated worktree on branch `codex/english-voice-latency`.
The real MiniMax and Andromeda paths produced audio packets. A valid acoustic
measurement is blocked because the app-scoped recording was silent even for
a test tone. Two-person listening, the 20-pair comparison, reconciliation
with the other spatial worktree and release approval remain open. The
Workers-Free receipt expires after 24 hours. Measurements and browser checks
are recorded in [the voice report](../tech/ENGLISH-VOICE-2026-12-01.md).

## Telefon-Easter-Egg · lokale Umsetzung

„Nach Hause telefonieren“ oder „E.T. telefonieren nach Hause“ öffnet eine animierte
Telefonkarte. Der Worker prüft die aktuelle Eingabe, die Kontaktfreigabe und die
optionale Bindung `PUBLIC_CONTACT_PHONE` (internationales Format). Eine angezeigte
Nummer ist öffentlich und kopierbar. Lokal aktiviert `?preview-phone` eine Testnummer.
Echte Nummer, Freigabe zur Veröffentlichung und Gerätetest stehen aus.


## Terminbuchung in der Living Surface

Die Kontaktkarte öffnet die freien Zeiten innerhalb des laufenden Gesprächs.
Nach der Zeitwahl erscheinen Name, E-Mail und Bestätigung. Die lokale Vorschau
mit simulierten Slots wurde in Chrome bei 390 und 1280 Pixeln geprüft.
Nach einer bestätigten Buchung bietet die Kontaktkarte eine iCalendar-Datei mit Beginn und Ende in UTC an.
Die Integration liegt in `src/conversation/contact-card.js`, `src/booking.js`
und `src/styles/contact-card.css`.



## Terminbuchung Stufe 3 · lokal am 30.11.2026

Für den bestehenden Agent-Check ist Cal.com API v2 im Worker hinter der Registry angebunden.
Der lokale Schalter ist aktiv. Die Kontaktkarte zeigt die zusätzlichen Zeiten erst mit
CALCOM_API_KEY, TURNSTILE_SECRET_KEY und TURNSTILE_SITE_KEY. Der letzte Wert ist öffentlich.
D7-Hinweis, explizite Bestätigung und Bot-Prüfung stehen in src/booking.html,
src/booking.js und deploy/agentfaehig-site/src/worker.js. Prompt und Persona verweisen auf
die Karte. Verifikation mit synthetischem Anbieter und Chrome bei 390 und 1280 Pixeln.
Keine echte Buchung. Offen sind die Bereitstellung der Bindings, die Prüfung des tatsächlichen
Event-Typs, die D7-Abnahme und die Deployment-Freigabe. Der Modell-Eval ist offen:
Die automatische Freigabeprüfung hat die Übermittlung von Prompt, Persona und möglichem
Retrieval-Kontext an MiniMax abgelehnt. Der neue Buchungsfall steht in
evals/promptfoo/cases-regression.yaml.

## Nachtrag 01.12.2026

- **Mikrofon — Rechtliches & Konsistenz (nur Quellcode, kein Deploy):** [`src/voice/mic.js`](../src/voice/mic.js) zeigt beim ersten Sprachstart eine deutsche Einwilligungszeile mit Link **Datenschutz** (`#ki-chat` auf human-agent-interface.com); Spracherkennung nutzt `navigator.language` mit Fallback `de-DE`. [`src/llms.txt`](../src/llms.txt) beschreibt das optionale Browser-Mikro korrekt (kein Backend-Voice-Pfad; TTS weiterhin nicht freigegeben). Tests in [`tests/mic.test.js`](../tests/mic.test.js).

## Nachtrag 30.11.2026

- **Live-Stand 30.11.2026 (`agentfähig.de`, aktuell):** Version `fecec98c-5a9e-4ec0-9e77-cd1cb6704e40` (Commit `1d084af` auf `spatial_depth_embodiment`, `Embeddings complete: 140 vectors`), auf Samuels Auftrag deployt (`bash deploy/agentfaehig-site/deploy.sh --prod`). Erster `verify-live.sh`-Lauf direkt nach Deploy lieferte für `/api/agent` transient `HTTP 503` (`providers_unavailable`: `minimax`, `openai`); unmittelbare Wiederholung von `verify-live.sh` war vollständig grün (`HTTP 200`). Rücksprung: `wrangler rollback 1feabcbb-4884-430c-a920-ed81ca650abc --name agentfaehig`.
- **15 Linktree-Wissens-Chunks (`web-linktree-*`, 140 Chunks gesamt):** Aus `9daf82f` (`integration/spatial-depth-error-state`) übernommen, jeweils auf **einen klaren semantischen Satz** (*was das Profil/der Link ist*) geschärft, `approved_hash` neu berechnet, `tests/knowledge.test.js` (`140` Chunks / `33` Web-Chunks) angepasst und alle **140 Vektor-Embeddings** in `embeddings.json` erzeugt (`Embeddings complete: 140 vectors`). `npm test` **368/368** grün; `npm run eval` (3×) **21/21 (100 %)** bestanden, 0 Fehler, 0 instabil.
- **`R2a`-Restpunkte abgearbeitet (30.11.2026):**
  - **4-s-Timeout gemessen:** Auswertung aller 54 Turns im 3×-Eval (`d19b306`): `min 859 ms`, `median 1701 ms`, `p90 9378 ms`, `max 12934 ms`; **10/54 (18,5 %)** > 4000 ms.
  - **[`evals/promptfoo/baseline.md`](../evals/promptfoo/baseline.md) befüllt** (`d19b306`, 15/15 Regression, 21/21 gesamt, 0 leere Antworten; wartet auf `abgenommen von: Samuel`).
  - **Unabhängiger Prüfbericht nach `ADR-0007`** erstellt: [`ADR-0007-PRUEFBERICHT-2026-11-30.md`](ADR-0007-PRUEFBERICHT-2026-11-30.md) (`28/28` Wissens-/Retrieval-/Quellen-Tests grün, Ranking-Quote 88 %).
- **`R2b` Geführte Pfade V1 (`Reinlesen` & `Kontakt`) live:**
  - [`ADR-0009`](adr/ADR-0009-gefuehrte-pfade-v1.md) dokumentiert das deterministische Endpunkt-Routing im Single-Call-Worker und die **1-Card-Invariante** (`Kontakt` hat Vorrang vor `Reinlesen`).
  - [`deploy/agentfaehig-site/src/search.js`](../deploy/agentfaehig-site/src/search.js) reicht `waypoints` je Hit durch; [`deploy/agentfaehig-site/src/worker.js`](../deploy/agentfaehig-site/src/worker.js) ergänzt `buildWaypointPayload` (`waypoint_card: true`, `waypoint: { kind: 'read_more', id, waypoint, title, url }`) bei `coverage === 'GIVEN'` mit gültigem `http(s)`-Link und konkretem `waypoint` (außer `*`), sofern keine `contact_card` aktiv ist.
  - [`src/conversation/waypoint-card.js`](../src/conversation/waypoint-card.js), [`src/styles/waypoint-card.css`](../src/styles/waypoint-card.css), [`src/agent/remoteAgent.js`](../src/agent/remoteAgent.js), [`src/conversation/conversation.js`](../src/conversation/conversation.js), [`src/main.js`](../src/main.js) (`?preview-waypoint` lokal) und [`src/living-surface.html`](../src/living-surface.html) rendern die ruhige `Reinlesen`-Karte über `textContent` im gemeinsamen 1-Card-Slot.
  - Prüfungen lokal: `bash scripts/validate.sh` grün, `npm test` **367/367** grün (inkl. [`tests/waypoint-card.test.js`](../tests/waypoint-card.test.js) und Worker-Tests in `agent-endpoint.test.mjs`), `bash deploy/agentfaehig-site/deploy.sh` Dry-Run ok; Browser-QA (`http://127.0.0.1:5173/living-surface.html?preview-waypoint`) auf Desktop (`1280×800`), Mobile (`390×844`) und Reduced-Motion (`Pause motion`) ohne Konsolenfehler und mit direkter Sichtprüfung des Screenshots bestanden (CSS-`prefers-reduced-motion`-Emulation wird im Webview nicht unterstützt, daher über den eingebauten `Pause motion`-Schalter geprüft). Offen: Commit- und Deploy-Freigabe durch Samuel.
- **Live-Stand 30.11.2026 (`agentfähig.de`):** Version `93eefe32-c6f8-4a87-8f87-b793a3e81257` (Commit `dab4a21` auf `spatial_depth_embodiment`, inklusive `a75ff5f` Terminbuchung Stufe 1 + Stufe-3-Gerüst), auf Samuels Auftrag deployt (`bash deploy/agentfaehig-site/deploy.sh --prod`, `verify-live.sh` vollständig grün inkl. `/api/agent` HTTP 200). Rücksprung: `wrangler rollback e42171c7-d6cf-4839-b671-fb815d7a9e1b --name agentfaehig`.
- **Änderungen in `dab4a21`:** `deploy/agentfaehig-site/src/worker.js` erkennt Farbwünsche (`hasColorIntent` + `bunt`) für `visitorSetsLook`; `src/agent/prompt.js` bestätigt benannte Farben und Farbwünsche statt sie abzulehnen (nur nicht darstellbare Wünsche wie Bilder, Formen oder Ton bleiben ausgeschlossen).
- **Verifikation vor Commit & Deploy:** `bash scripts/validate.sh` grün, `npm test` **361/361** grün, `npm run eval` (3×): **21/21 (100 %)** bestanden, 0 Fehler, 7 Wiederholungsgruppen, 0 instabil.

## Nachtrag 29.11.2026

- **Live-Stand 29.11.2026 (`agentfähig.de`):** Version `2235b53f-8cdf-4314-854f-fd924b6d679a` (Commit `18ef85c` auf `spatial_depth_embodiment`), auf Samuels Auftrag deployt (`deploy.sh --prod`, `verify-live.sh` vollständig grün inkl. `/api/agent` HTTP 200 und Live-DE-Smoke „Wer hat dich gebaut?“). Rücksprung: `wrangler rollback 9e28c8d1-3b1f-4c97-b009-2fe08b3e4e21 --name agentfaehig`.
- **Terminbuchung Stufe 1 freigeschaltet & Stufe 3 vorbereitet (29.11.2026):** **Stufe 1** (Kontakt-/Buchungskarte in `src/conversation/contact-card.js`, `src/styles/contact-card.css`, `conversation.js`, `remoteAgent.js` sowie `buildContactPayload` in `worker.js`) von Samuel mit `booking_url: https://cal.com/human-agent-interface/agent-check` und `email: hallo@samuelfleig.com` (`contact.approved = true` in `site-config.json`) zum Live-Deploy freigegeben; **Stufe 3** (Hybrid Live-Slots) als [`ADR-0008`](adr/ADR-0008-terminbuchung-stufen-und-adapter.md) und anbieterneutrales Server-Gerüst (`deploy/agentfaehig-site/src/booking/`, inkl. deterministischem Mock-Adapter und `booking_slots.enabled = false`) vorbereitet. Offene Owner-Gates für Stufe 3 (Anbieterwahl, Secrets, `D7`-Datenschutz, Spam-Schutz, Bestätigungs-UI und `npm run eval`) in `ADR-0008` festgehalten.
- **R2a-Teil 1 umgesetzt & per 3×-Eval geprüft:** Fester Identitätskern (inkl. Samuel Fleig als Erbauer), DE/EN-Besuchersprache im Systemprompt ([`src/agent/prompt.js`](../src/agent/prompt.js)), [`src/agent/persona.json`](../src/agent/persona.json) auf `APPROVED` inkl. gesparrter DE/EN-Exemplare, `AGENT_MAX_TOKENS = 2048` ([`deploy/agentfaehig-site/src/worker.js`](../deploy/agentfaehig-site/src/worker.js), behebt leere Antworten bei `max_tokens`), deterministischer Aussehensfragen-Gate (`hasEarlierReply || visitorSetsLook`). `npm test` `341/341` grün; `npm run eval` (3×): **20/21 bestanden (95,24 %)**, **0 leere Antworten**, 14/15 Regression (einziger roter Fall: 1× `"I'm here"` auf `"thanks"`), 6/6 Capability. Weiter offen in R2a: 4-s-Provider-Timeout gegen reale MiniMax-Latenz, `baseline.md`-Abnahme durch Samuel, `ADR-0007`-Prüfbericht.
- **Plan-Ratifizierung & nächster Slice (`EXECUTION_PLAN-M0-M5.md`):**
  - Der Rebaseline-Plan in [`EXECUTION_PLAN-M0-M5.md`](EXECUTION_PLAN-M0-M5.md) ist durch Samuel als **einziger Gesamtplan** ratifiziert (`PROJECT_CONTRACT.md` und `tech/EXECUTION_PLAN-M1-MESSLAUF.md` bleiben historische Dokumente).
  - **R2-Sequenz festgelegt (`R2a → R2b`):** Zuerst **`R2a`** (K1-Stabilität + Identitätskern: leere Eval-Antworten, 4-s-Timeout, „wer hat dich gemacht“-Fallback, Text-Sprache folgt Besucher DE/EN, `persona.json`-Freigabe, 3×-Eval-Baseline, fehlender `ADR-0007`-Prüfbericht); direkt danach **`R2b`** (Geführte Pfade V1: `Reinlesen` & `Kontakt` inkl. Kontakt-Karte).
  - **Fremdtest-Gate (`R3`):** Verbindlich vor **Stable / öffentlicher Expansion**, kein pauschaler Blocker für `R2a`/`R2b` (die 2 Fremdtests vom 26.11. werden kurz nachprotokolliert).
  - **Voice S3–S5 & DPPM (`R4`):** Getrennt geparkt bis nach `R2` + `R3` (mit eigenen Gates D7/D8, 20-Turn-Messlauf und Architektur-Entscheidung zu Hintergrund-Agenten).
- **Notlage-Bereinigung erledigt (`a2d4a3b`):** Alles zu Notlage/Distress aus Code, Prompt, Persona, Eval-Sets und Doku entfernt (verbleibend nur 4 Lexikon-Einträge in `src/metrics/lexicons/afinn.js`).
- **Owner-Prioritäten (Samuel, 26.11.2026):** Thema 1 (Identität/Stimme) = **wichtig**; Thema 4 (Geführte Pfade / Embodiment / DPPM) = **sehr wichtig**.
- **Thema 5 (Voice · Audio-Ausgabe S1 + S2 im Wireframe-Prototyp):**
  - Owner-Entscheidung festgehalten in [`DESIGN-DECISIONS.md`](DESIGN-DECISIONS.md) und [`PLAN-AUDIO-AUSGABE.md`](wireframes/PLAN-AUDIO-AUSGABE.md): Opt-in (Default `speech=OFF` nach DD:14); **Sprache der Stimme folgt der Sprache der Antwort (Deutsch oder Englisch je nach Besucher)** — ersetzt die frühere Englisch-Einschränkung (A-01).
  - Konzept & interaktive Browser-TTS-Demo umgesetzt in [`agentfaehig-wireframe.html`](wireframes/agentfaehig-wireframe.html) (v0.3) und [`wireframe-prototype-interactive.md`](wireframes/wireframe-prototype-interactive.md): 9. Dimension `speech`, 14. Frame `AGENT_SPEAKING`, 4 Motion-Zeilen, Abnahmekriterium L10, satzweise Browser-TTS (`speechSynthesis`) mit DE/EN-Umschaltung, Pause/Stop, Unterbrechung (`Esc`/Tippen/Stop/Mikro), `BLOCKED`/`UNAVAILABLE`-Zuständen und `Pause motion`-Unabhängigkeit; Audit-Nachbesserungen **B1–B6** am 29.11.2026 eingearbeitet und per Browser-QA (Desktop, Mobile, Reduced Motion) geprüft. **Kein Produktivcode (`src/`, `deploy/`).**
  - **Weiterhin offen (S3–S5):** Finale Design-Abnahme von S1/S2 durch Samuel (inkl. Commit-Freigabe), Provider-/Kostenentscheidung (D8) sowie der 20-Turn-Messlauf für Cloud-Voice (`first_audio_ms`).

Stand (vorheriger Konsolidierungs-Basisstand 26.11.2026): Konsolidierung von `spatial_depth_embodiment` + `integration/spatial-depth-error-state` auf Branch `spatial_depth_embodiment`, Basis-Merge mit `62685ad`, uncommitted zur Abnahme.
- **Konsolidiertes Fundament:** Vereint die 5-Ebenen-Raumtiefe und 3D-Augenkinematik (`cf2a608`), den ruhigen `error`-Zustand (`a6a8a00`), das Pre-Retrieval-Wissenssystem mit `[[id]]`-Quellen-Chips (`ADR-0007`, `d539fe1` / `513e70d`), sichere klickbare Prosa-Links (`linkify.js`), bereinigte Prompt-/History-/Tag-Hygiene sowie die Bereinigung von `deploy/agentfaehig-site/build.sh` (keine Server-Dateien mehr im öffentlichen `public/`-Bundle).
- **Vorheriger Spatial-Depth-Stand (25.11.2026):** 5-Ebenen-Raumtiefe (`Z = -3` bis `+2`), 3D-Blickorientierung (`eye-motion-engine.js`), `data-spatial-mood` (`neutral`, `quiet`, `alive`, `focused`) über `surface-adapter.js` und `surface-projector.js`.
- **Vorheriger Integrationsstand (25.11.2026):** Reality Sync auf dem integrierten Spatial-/Error-State-Stand. Die Produktvision bleibt gültig; diese Datei unterscheidet ab hier nachweisbaren Ist-Stand, Dokumentationswissen und offene Nachweise.

## Nachtrag 29.11.2026 — Link-Reparatur (deployed)

Der Quellen-Chip **„Über Samuel“** verweist im Branch
`integration/spatial-depth-error-state` seit Commit `1ea92e5` auf
`https://www.samuelfleig.com/`. Version
`f0e6d9f4-d91d-4750-9096-d30bc4893a4f` ist produktiv. `verify-live.sh` und
der Abruf von `/knowledge/chunks.json` waren grün; der ausgelieferte Link ist
`https://www.samuelfleig.com/`. Die Tests liefen mit 318/318 grün.

## Nachtrag 26.11.2026 (bisheriger Stand)

Die Abschnitte darunter bleiben der Stand vom 25.11.; wo sie abweichen, gilt
dieser Nachtrag.

**Live seit 26.11. (Abend, aktualisiert):** Version `9e28c8d1-3b1f-4c97-b009-2fe08b3e4e21` (Commit `61e8570` auf `spatial_depth_embodiment`), auf Samuels Auftrag deployt. Rücksprung:
`wrangler rollback d032e235-388a-41af-a7b6-b4016c7f3c72 --name agentfaehig`.
`verify-live.sh` vollständig grün (Living Surface, Classic, HAI-Pages, `/api/agent` HTTP 200). Enthält konsolidierte 5-Ebenen-Raumtiefe, Error-State, Link-Audit für alle 125 Wissens-Chunks (70 repariert), gehärtete Link-Auflösung, bereinigten Build-Ausschluss (keine Server-Dateien in `public/`), Linkify-Prosa-Links und Think-Tag-Sanitizing.

**Im Branch `integration/spatial-depth-error-state`** (nicht nach `main`
gemergt):

- `513e70d`: wiederkehrende Floskeln aus Stil, Prompt und Persona entfernt; der
  Agent soll höchstens einmal nach seinem Aussehen fragen; die Oberfläche zeigt
  die Quellen einer Antwort.
- `a633910`: festes Eval-Set mit `npm run eval`
  ([`evals/promptfoo/README.md`](../evals/promptfoo/README.md)).
- **Link-Audit & Deterministische Reparatur (26.11.):** Vollständiger Audit aller
  125 Chunks. 70 Chunks deterministisch korrigiert (25 GitHub-Mismatches, 27
  fehlende GitHub-Links, 17 fehlende Web-Links, 1 Normalisierung). Ingestion-Pipeline
  gehärtet (`scripts/chunks/check.mjs`, `condense.mjs`, `prompt.md`, `repair-links.mjs`);
  Hash-basierte Owner-Freigabe; Tests in `tests/knowledge.test.js` und `tests/chunks.test.js`.
- `npm test`: **339/339** grün.

**Nachweise:**

- Fremdtests: laut Samuel **2** am 26.11.; Befund: „I hear you“ und „No rush“
  wiederholen sich. Wer getestet hat und weitere Beobachtungen sind noch nicht
  festgehalten.
- Probelauf des Eval-Sets (1 Wiederholung, Zeitlimit 30 s): 6 von 8 Fällen
  bestanden; in beiden roten Fällen kam eine leere Antwort. Die
  Vergleichsbasis ([`baseline.md`](../evals/promptfoo/baseline.md)) ist leer.
- Lokaler MiniMax-Vergleich: etwa ein Drittel der Aufrufe dauerte länger als
  die 4 s, die der Worker je Anbieter erlaubt.

**Offen (vor dem Deploy nicht erledigt):**

1. Leere Antworten untersuchen.
2. 4-s-Zeitlimit gegen die gemessene Latenz prüfen.
3. Eval-Lauf mit 3 Wiederholungen von Samuel als Vergleichsbasis abnehmen lassen.
4. ~~Verhalten bei not needed festlegen~~ — not needed (Samuel, 26.11.2026).
5. „wer hat dich gemacht“ über den Rückfall-Anbieter beantwortet den Erbauer nicht.

**Owner-Entscheidungen (Stand 29.11.2026):**

- ~~Sprache des Text-Agenten~~ — **entschieden (29.11.2026):** folgt der Sprache des Besuchers (DE/EN, wie Audio-Ausgabe).
- ~~Fester Identitätskern im Systemprompt & Persona-Status~~ — **Auftrag erteilt (29.11.2026):** Identitätskern schärfen und `persona.json` von `DRAFT` freigeben (Umsetzung in `R2a`).
- ~~Reihenfolge von Sprachausgabe und Pfaden~~ — **entschieden (29.11.2026):** `R2a` → `R2b` (`Reinlesen` & `Kontakt`), danach `R3` (Fremdtest vor Stable), danach `R4` (Voice S3–S5 & DPPM).
- **Noch offen:**
  - Finale S1/S2-Abnahme im Wireframe & Commit-Freigabe.
  - Konkrete Kontakt-Adresse/URL für `site-config.json` + ADR für geführte Pfade (vor `R2b`).
  - Wissensstück zum Embodiment: Entwurf, nicht freigegeben und nicht im Repo; vor der Prüfung an die Aussehensfrage anpassen und in Aussehen und Funktion teilen.
  - D7 (Datenschutz), D8 (Kosten/TTS-Provider) und Entscheidung zu Hintergrund-Agenten vs. Single-Call (vor `R4`).

**Ungeprüft:** der unabhängige Prüfbericht nach ADR-0007 wurde nicht gefunden.

## Verifizierter Produktstand (VERIFIED)

- Aktueller Integrations-HEAD während dieses Syncs: `ea3bd2e` auf
  `integration/spatial-depth-error-state`. Er verbindet die adaptive Living
  Surface, den ruhigen `error`-Zustand und die aktivierte 2.5D-Spatial-Depth-
  Erweiterung.
- Die Anwendung besteht aus Vanilla-ES-Modulen für Gesprächszustand, Typewriter,
  reaktive Augen, validierte Surface-Anpassung, kontextuelle Regler, Metriken,
  Provider-Fallbacks und räumliche Tiefe. Es gibt keine WebGL-/Three.js-Welt.
- **279/279 Node-Tests** laufen auf dem Integrations-HEAD grün; die gezielten
  Slice-A-Tests laufen mit **43/43** grün.
- Der lokale Browser-Smoke belegt den echten `error`-Zustand, Fehlermeldung und
  `aria-live`, Wiedereinstieg und Reduced Motion. Der erweiterte Spatial-Browser-
  Test läuft für Default-Desktop, Bones-Desktop, Mobile und Reduced Motion grün.
- Die öffentliche UI beantwortet einen realen Browser-Turn mit `PONG` vom Provider
  `minimax`; das `DEV-DATA`-Badge bleibt verborgen. `verify-live.sh` ist grün.
- Cloudflare ist mit Worker `agentfaehig`, Assets, Workers-AI-Binding und den
  Provider-Variablen konfiguriert. Die aktive Version zum Prüfzeitpunkt ist
  `9e0c8e7f-777f-4981-9f37-98c6f1679a52` (Version 20, 25.11.2026).
- `bash scripts/validate.sh` ist nach der inhaltserhaltenden Umbenennung des
  Talk-Transkripts nach `docs/ai-avatare.txt` grün.

Belege: [`tech/REALITY-SYNC-2026-11-25.md`](../tech/REALITY-SYNC-2026-11-25.md),
[`README.md`](../README.md), [`src/README.md`](../src/README.md) und
[`tests/README.md`](../tests/README.md).

## Dokumentierte Zielrichtung und Historie (DOCUMENTED)

- Die bestätigte Produktvision und Designentscheidungen stehen in
  [`VISION-samuel.md`](VISION-samuel.md) und
  [`DESIGN-DECISIONS.md`](DESIGN-DECISIONS.md).
- Die Abschnitte ab „Historischer Planungsstand“ beschreiben die Entscheidungs-
  und Messlage vom 19./20.11.2026. Sie bleiben als Geschichte erhalten, sind aber
  keine Aussage über den heutigen Implementierungsstand.
- Der M1-Bericht und die Messprotokolle bleiben historische Belege. Sie werden
  durch den Reality Sync weder gelöscht noch rückwirkend mit neuen Ergebnissen
  versehen.

## Offene Nachweise (UNVERIFIED / EVIDENCE DEBT)

- **Voice:** kein erneuter 20-Turn-Latenzmesslauf in diesem Sync; keine aktuelle
  Bestätigung der STT-Stabilität und kein neuer `first_audio_ms`-Wert.
- **Fremdtest:** Stand 25.11. waren es 0; zum 26.11. siehe Nachtrag oben. Die
  vorhandenen Pläne sind keine Nutzerbelege.
- **DPPM/On-Demand-Agenten, serverautoritative Zwei-Tab-Synchronisation und
  langfristige Evolution:** in diesem Sync nicht als End-to-End-Verhalten geprüft.
- **Öffentlicher Spatial-Depth-Lauf:** die öffentliche UI und echte Antwort sind
  verifiziert; die vollständige Spatial-Browser-Matrix wurde lokal, nicht erneut
  auf der Produktions-URL ausgeführt.
- Kleinbefund: lokal erscheint ein `favicon.ico`-404; kein Pageerror und kein
  nachgewiesener Zusammenhang mit Slice A oder Spatial Depth.

## Execution Rebaseline (ratifiziert am 29.11.2026)

- [`EXECUTION_PLAN-M0-M5.md`](EXECUTION_PLAN-M0-M5.md) ist der **einzige ratifizierte
  Gesamtplan** für den aktuellen Stand (ratifiziert durch Samuel am 29.11.2026).
- [`../tech/EXECUTION_PLAN-M1-MESSLAUF.md`](../tech/EXECUTION_PLAN-M1-MESSLAUF.md)
  ist ausschließlich das historische Task-Protokoll für den Voice-Messlauf und
  kein konkurrierender Gesamtplan mehr.
- Alte Gates werden nicht rückwirkend bestanden. Unverändert gelten Owner-Gates
  für Commits, Deploys und Secrets, Upstream-First, unabhängige Plan-Annahme vor
  neuen Build-Lanes und Continuous Authorize.
- Voice-Latenz und Fremdtests sind **Evidence Debt**, aber keine pauschale
  Blockade für `R2a` oder `R2b`. Das Fremdtest-Gate gilt verbindlich vor
  Stable / öffentlicher Expansion (`R3`).
- Slice A besitzt `ACCEPT` in [`PLAN_VALIDATION_REPORT.md`](../PLAN_VALIDATION_REPORT.md)
  und eine zusätzliche unabhängige mcode-Validierung
  ([`PLAN-VALIDATION-REPORT-mcode-reality-sync-2026-11-25.md`](../PLAN-VALIDATION-REPORT-mcode-reality-sync-2026-11-25.md)).

**Ratifizierter nächster Implementierungsschritt:** **`R2a`** (K1-Stabilität + Identitätskern + Text-Sprache DE/EN + `persona.json`-Freigabe + 3×-Eval-Baseline + `ADR-0007`-Prüfbericht), gefolgt von **`R2b`** (Geführte Pfade V1: `Reinlesen` & `Kontakt`); keine Voice-S3–S5- oder DPPM-Arbeit in diese Slices mischen.

## Real-Time Agent Embodiment V1 (25.11.2026)

- **Umgesetzt:** Typisierter `AgentEvent`-Contract & Event-Bus
  (`src/state/agent-events.js`, `ADR-0008`), inkrementeller Echtzeit-SSE-Stream
  aus `POST /api/agent` während `search()` läuft — **bevor** die Modellantwort
  vorliegt —, Streaming-SSE-Client, lokales Pre-Retrieval, deklarative
  Verhaltensprofile **P01–P09** (`src/presence/behavior-profiles.js`) über die
  15 vorhandenen Ausdruckskanäle, Milestone-Hold für Grounded gegen
  `generation.started`, temporäre Surface-Atmosphäre ohne Store-Drift,
  Embodiment-Orchestrator, Owner-Panels `?dev=1` / `?eval=1`.
- **Verifikation:** `bash scripts/validate.sh` grün; **`npm test` 354/354**;
  AT-01…AT-07 in `tests/embodiment-v1-acceptance.test.js` und
  `tests/retrieval-sse-acceptance.test.js`; Browser-AT-07
  (`tests/embodiment-perceptibility-browser.py`) unterscheidet Searching /
  Grounded / Uncovered ohne Statuslabels an CSS-Boosts und `data-agent-intent`.
- **Owner-Abnahme:** Preview über Branch/PR; Production unverändert bis Freigabe.

## Historischer Planungsstand (19./20.11.2026)

Was ich vorhabe, in meinen eigenen Worten: [`VISION-samuel.md`](VISION-samuel.md).

Ein unabhängiges Zweitgutachten (Argon/Gemini und ich) zur Frage „WOW oder zum
Scheitern verurteilt" mit drei Produktfallen und der fehlenden Teststufe:
[`GUTACHTEN-wow-oder-scheitern.md`](GUTACHTEN-wow-oder-scheitern.md).

Der Bauplan steht in [`PLAN-STUFEN-0-5.md`](PLAN-STUFEN-0-5.md): fünf Stufen von der
Planung bis zum Erstbau, mit Wenn-Dann-Diagramm, Mess-Gates und fünf ADRs in
[`adr/`](adr/). Der nächste Schritt ist der Messlauf (Stufe 1), kein
Anwendungscode.

Der Scope-Vertrag liegt als [`PROJECT_CONTRACT.md`](PROJECT_CONTRACT.md) vor, ist
aber **nicht genehmigt**: Status `VORSCHLAG`, O1–O11 unbeantwortet, Sign-off leer.
Bis zur Signatur sind D1–D5 Empfehlungen; D2–D5 sind durch `F4` gesperrt.
Ausführbar ist allein D1 (Messlauf).

Der UI-Implementierungsplan (Wireframe → Code) steht als Kapitel 10 in
[`EXECUTION_PLAN-M0-M5.md`](EXECUTION_PLAN-M0-M5.md). Er ist ein Vorschlag und derzeit
blockiert durch D4/D5/D6 sowie die offenen Designentscheidungen OD-00 bis OD-17
(davon sieben P0) und die fehlende Lane.

Der Messlauf ist angelaufen und in Laufversuch 1 **gescheitert**: Der Klon läuft,
der Free-Account trägt das Default-Modell des Beispiels nicht
(`AI_APICallError 5035`, 5 User- und 0 Assistant-Nachrichten, keine
`turn_metrics`). Die 5/0 gelten für das Fenster 17:47–17:50; später enthält
dieselbe Tabelle eine nicht zugeordnete Session mit fünf Assistant-Antworten
(Gegenprüfung in [`tech/MESSPROTOKOLL-2026-11-19.md`](../tech/MESSPROTOKOLL-2026-11-19.md),
Abschnitt „Gegenprüfung der Laufversuch-1-Zahlen"). Beleg und Konsequenz:
[`tech/MESSPROTOKOLL-2026-11-19.md`](../tech/MESSPROTOKOLL-2026-11-19.md).

**Vorprüfung 19:57** hat den Modellpfad geklärt: Mit dem in einer Zeile
getauschten Modell `@cf/zai-org/glm-4.7-flash` antwortet der Free-Plan — zwei
Text-Turns, keine Konsolenfehler (Beleg ebd., Abschnitt „Vorprüfung 19:57").
Damit ist der Modellpfad für die Messung belegt. Der Voice-Pfad ist dagegen
**instabil**: Sprach-Turns gelangen 19:44–19:47, danach scheiterte der Start der
Spracherkennung fünfmal (`Flux STT WebSocket upgrade failed`, ebd. „Messversuch
20:01–20:04"). Ein Turn hat vier Metrikwerte, aber die zwei von `AC-D1-2`
geforderten Stage-Timings fehlen. Offen sind damit zwei Entscheidungen: der
Erfassungsweg ([`UNSOLVED-TECHNIK.md`](UNSOLVED-TECHNIK.md) U1) und der Umgang mit der
STT-Instabilität (U12).

Vergleichbare Projekte wurden gesucht:
[`UPSTREAM-SEARCH-vergleichbare-projekte.md`](../UPSTREAM-SEARCH-vergleichbare-projekte.md).
Für Augen mit Präsenz gibt es einen übernehmbaren Baustein (`EyeFace.js`, MIT);
für die live erzeugte Oberfläche gibt es Muster, aber keinen belastbaren Code.
Das Kernversprechen — der Agent verhandelt seine eigene Präsenz — bleibt
Eigenbau. Die technische
Muster-Ebene (Präsenz-Zustände, Streaming-Typografie, Turn-Taking, stille
Hintergrundarbeit) steht in
[`research/EMBODIMENT-RECHERCHE.md`](../research/EMBODIMENT-RECHERCHE.md); sie
stützt ADR-0002/0004 und ändert keine Entscheidung.

<!-- Merge 19.11.: Stand 13.11. aus origin/main, von dort uebernommen:
Stand: 13.11.2026. Phase: Idee und Design strukturieren (Grilling & Spezifikation).
-->

## Kanonische Ablage der Spezifikationen

Samuels lokales Transkript in `IDEA-TRANSKRIPT.txt` beschreibt die Reihenfolge Planen, Malen,
Strukturieren und Bauen. Ziel ist ein Embodiment des Human-Agent Interface auf
Agentfähig, mit Voice, Text, Kontext und Skills. Cloudflare ist die genannte
technische Richtung; eine konkrete Implementierung ist noch nicht festgelegt.

Damit Ziele, Entscheidungen und Belege nicht auseinanderlaufen, gilt im Repo:

| Datei | Kanonische Rolle |
| --- | --- |
| `docs/PROJECT.md` (diese Datei) | **Smarte Projektziele (v1-Scope)**, aktueller Stand und verbleibende Entscheidungen vor dem Build |
| [`docs/DESIGN-DECISIONS.md`](DESIGN-DECISIONS.md) | **Bestätigte Designentscheidungen** aus dem Grilling mit Samuel |
| [`research/SCOUT-SYNTHESIS.md`](../research/SCOUT-SYNTHESIS.md) | **Prior Art & verifizierte Fakten** (interne Vorarbeiten + OpenCode-Scouts) |
| [`tech/CLOUDFLARE-MACHBARKEIT-VORPRUEFUNG-2026-11-12.md`](../tech/CLOUDFLARE-MACHBARKEIT-VORPRUEFUNG-2026-11-12.md) & [`tech/ABGLEICH-DESIGN-TECHNIK.md`](../tech/ABGLEICH-DESIGN-TECHNIK.md) | **Technische Machbarkeit** auf Cloudflare und Abgleich gegen das Design |
| [`docs/notes/2026-11-13-nightly-status.md`](notes/2026-11-13-nightly-status.md) | **Nächtlicher Plaud-Zwischenstand (13.11.2026)** mit Fokus auf Pathways, DPPM, Voice-Modul und HAI-Slidern |
| [`sketches/2026-11-12-agentfaehig.md`](../sketches/2026-11-12-agentfaehig.md) | **Unveränderte Primärquelle** der gezeichneten Skizze |
| [`docs/missions/INTEGRATION-FIRST-WHAT-THIS-IS.md`](missions/INTEGRATION-FIRST-WHAT-THIS-IS.md) | **HAI-Missionsvorschlag** zur Integration des ersten Besucherablaufs; DRAFT, keine Build-Freigabe |
| [`docs/missions/SECONDARY-EVIDENCE-BASED-ML-FLYWHEEL.md`](missions/SECONDARY-EVIDENCE-BASED-ML-FLYWHEEL.md) | **Abhängige Secondary-Mission (COLD)**: Evidenz-basiertes Optimierungs-Flywheel erst nach erfolgreicher Integration und separatem Owner-GO |

## Bestehende Produktziele für V1 (Zielrichtung, kein Ist-Nachweis)

> **Wichtige Leitplanke (aus Plaud 13.11.2026):** Heute Nacht wird **nicht** mehr gebaut.
> Es gibt **keine mehreren Wegwerf-Prototypen**, sondern **eine** saubere Version mit
> echtem Ownership, die als starker Cloudflare-Agents-SDK-Showcase überzeugt.

1. **Kommunikations-Pathways mit klaren Determined End Waypoints:**
   - Einstiegs-User-Story: Besucher fragt z. B. *„Was bist du?“* → Der **Front-Worker**
     antwortet kurz, lebendig und nicht-bevormundend (*„Hey, ich bin ein Agent — dynamisch,
     adaptiv. Was möchtest du wissen?“*), ohne sofort einen Monolog abzuladen.
   - Der Mensch bestimmt die Richtung über die Pathways (`What this is`, `creator`,
     `product for X`) bis zu klaren **Determined End Waypoints** (Buchen, Informieren,
     Reinlesen, Installieren).
2. **Front-Worker + On-Demand Agents nach DPPM mit Caching-First:**
   - Der **Front-Worker** hält das unmittelbare Gespräch; dahinter liegen **On-Demand Agents**,
     die nur bei Bedarf aktiviert werden.
   - Nach dem **DPPM-Muster** (*Plan, Dispatch, Parallelize, Merge* aus `HAI-DPPM` / `SelfAI`)
     wird eine bereits vorhandene/gecachte Antwort **sofort zuerst ausgegeben**, und die
     tiefere **Synthese** fließt danach dynamisch nach.
3. **Starke, polierte reaktive Augen (kein wörtliches Abmalen der Handskizze):**
   - Die Handskizze gibt nur die Idee vor; die Umsetzung nutzt **hochwertige, stark
     aussehende reaktive Augen** mit maximaler Außenwirkung (State-Machine & Timings aus
     `CX-ArtLab/BoopFace`), die sofort zeigen, worauf der Agent achtet.
4. **Voice als eigenes Kern-Modul + Reaktivität (Text vor TTS):**
   - Text-Deltas (`transcript_start` / `transcript_delta`) starten den pulsierenden
     Typewriter sofort ab dem ersten Token; Voice folgt asynchron satzweise.
   - Das Voice-System wird als **eigenes Modul** gekapselt (unter Wiederverwendung von
     `smlfg/hai-voice-builder`: deutsche Text-Guards + 140-Zeichen-Satz-Chunking sowie
     der Durable-Object-/TTS-Erfahrung aus `smlfg/MonesterAG-ent-`).
5. **Die max. 3 Slider koppeln live CSS Visual Style × HAI Interaction Experience:**
   - Jeder Regler steuert gleichzeitig die **visuelle CSS-Oberfläche** (Custom Properties +
     Variable Fonts) und die **Interaktions-Parameter des H.A.I.** (vgl. `BIO-HAI` Cognitive-Load-Slider):
     1. **`warm ↔ cold` (Atmosphäre & Nähe):**
        - *CSS Visual Style:* Warmer Papier-/Holzton & Serif-Wärme ↔ kühles, klares Tech-Blau.
        - *HAI Interaction:* Nahbarer, persönlicher Gesprächston ↔ nüchtern-präziser Fakten-Ton.
     2. **`soft ↔ sharp` / `knapp ↔ ausführlich` (Form & Cognitive Load):**
        - *CSS Visual Style:* Weiche Radien, sanfte Striche, luftiger Raum ↔ scharfe Kanten, kompakte Dichte.
        - *HAI Interaction:* Sanft-ausführliche Erklärung ↔ radikal knapp und direkt auf den Punkt.
     3. **`still ↔ alive` / `schnell ↔ tief` (Bewegung & Initiative/Tiefe):**
        - *CSS Visual Style:* Ruhiges Feld, langsame Atmung ↔ lebendiger Puls, dynamischer Typewriter.
        - *HAI Interaction:* Ruhige Sofort-Antwort ohne Nachfragen ↔ aktive DPPM-Synthese + 2 weiterführende Fäden.

## Ursprüngliche Anti-Scope-Creep-Slices (19.11., historische Planungsgrundlage)

Am 19.11.2026 mit Samuel geklärt ([Entscheidungen](DESIGN-DECISIONS.md)):

1. Erster Besucherablauf: text-erster Ablauf — Ankommen, Augen wachen nach
   etwa 5 Sekunden auf, eine Textnachricht, Typewriter-Antwort im Fokus;
   Hintergrund-Ergebnisse erscheinen still über State-Sync.
2. Eingabemodalität: Text zuerst, Mikrofon nach Klick. Voice ist damit Teil
   des Erstbaus.
3. Regler: erste Version mit einem Regler, dessen Belegung im Gespräch entsteht
   (Agent erfragt sein Aussehen); Ausbaupfad 1 → 2/3 → max 3.
4. Backend-Aufrufe: Front-Agent als schneller echter Duplex-Sprachagent;
   dahinter echte schlaue Agenten (Analysing, Looking-up).
5. Prüfung: Messlauf als Gate vor dem Erstbau — `examples/voice-agent` lokal,
   20 englische Sprach-Wechsel (Sprach-Entscheidung vom 19.11., 2. Runde;
   ursprünglich deutsch geplant), Auswertung von `first_audio_ms`; benötigt
   Plan-Modus und Owner-Freigabe.

Nächster Schritt: Der Messlauf-Plan liegt ausgearbeitet vor
([MESSLAUF-PLAN.md](../tech/MESSLAUF-PLAN.md)) — nach Samuels Sprach-Entscheidung
(Voice auf Englisch) **einstufig und ohne externe Keys**: 20 englische
Sprach-Wechsel auf dem unveränderten Beispiel, Auswertung von `first_audio_ms`
und Stage-Timings. Die deutsche Pipeline bleibt wünschbares Feature und ist
näher dran als gedacht: deutsches STT via `nova-3` ist SDK-seitig belegt
([CLOUDFLARE-MACHBARKEIT-AUDIT-2026-11-19.md](CLOUDFLARE-MACHBARKEIT-AUDIT-2026-11-19.md), Missions-Artefakt vom
19.11., Audit `A-20261119T161858-753a2d1e`); die Turn-Erkennung ist allerdings
strittig (U26). Nur TTS braucht einen externen Provider — Kostenrecherche läuft.
Freigabe für Klon und Lauf ist erteilt (mit Plan-Validator); der Modellpfad auf
dem Free-Plan ist in Laufversuch 2 belegt, die STT-Stufe ist instabil. Offen
sind Erfassungsweg (U1) und STT-Entscheidung (U12). Danach entscheidet die
Build-Freigabe. Noch keine abschließende gemeinsame Designabnahme: offen sind
die Fokusregel für Hintergrund-Ergebnisse, Fehler-UX und die Sprache des
Text-Kanals neben dem englischen Voice-Kanal.

**Addendum 19.11., ~20:30 (Messlauf-Slice, BLOCKED):** Der deployte Lauf
(https://voice-agent.smlflg.workers.dev, von Samuel freigegebene Abweichung)
ist am **4006-Neuronen-Limit** gescheitert: Tageskontingent durch offene
Mikro-Sessions verbraucht, Reset 00:00 UTC. Wiederholung nach Reset, Mikrofon
nur beim Sprechen. Details: [MESSPROTOKOLL-2026-11-19.md](../tech/MESSPROTOKOLL-2026-11-19.md)
und U32 in [UNSOLVED-TECHNIK.md](UNSOLVED-TECHNIK.md).

## Prüfstand 19.11.2026 (HCI-Review, keine Messung)

| Gate | Urteil | Basis |
|---|---|---|
| UX | **NOT TESTED** | Living Surface live, aber Agent-Pfad ohne Provider: `POST /api/agent` → `503 no_provider`, Antworten aus `DEV DATA`; 0 Fremdtests |
| VOICE | **NOT TESTED** | 0 von 20 Messzeilen; Voice laut `README.md` nicht freigeschaltet |
| CONTROL | **NOT TESTED** | „Pause motion" und Mikrofon-Knopf vorhanden; nicht geprüft |
| EVIDENCE | **FAIL** | keine Testbelege; „FAIL" heißt nicht belegt, nicht widerlegt |

Daraus ist keine Freigabe ableitbar. „NOT TESTED" ist kein „bestanden".

**Live-Stand ≠ messbarer Agent (Befund 19.11., 22:57 UTC).** `agentfähig.de`
liefert jetzt die Living Surface (Textfeld, Augen, Typewriter, „Pause motion",
Mikrofon-Knopf); die frühere Seite liegt unter `/classic/` (HTTP 200). Ein
Testturn antwortet sichtbar mit **DEV DATA**. Ursache ist nicht ein fehlender
Key — `MINIMAX_API_KEY` ist gesetzt — sondern der Provider: MiniMax antwortet
**429** (Rate-Limit/Guthaben), der Worker meldet daraufhin `503
{"error":"no_provider"}` und die Fallback-Kette nimmt deterministische
Antworten. `verify-live.sh` akzeptierte bisher auch diesen Fehler als „ok" und
ist jetzt auf echte Agentenantwort (`text`) verschärft. Ein 20-Sekunden-Test
würde heute die Hülle messen, nicht den Agenten. Vor jeder Sitzung prüfen:
`/api/agent` liefert 200 mit `text` und im DOM steht kein „DEV DATA" (→
[`UNSOLVED-TECHNIK.md`](UNSOLVED-TECHNIK.md) U29,
[`FREMDTEST-PLAN.md`](../tech/FREMDTEST-PLAN.md) §3).

Prüfprotokoll der ersten Runde: [`FREMDTEST-PLAN.md`](../tech/FREMDTEST-PLAN.md)
(Vorschlag, n = 5).

## Aktuell vorhanden

- Ursprüngliche Idee als Sprachtranskript in `IDEA-TRANSKRIPT.txt`.
- Versionierte Skizze mit PDF, PNG, Ausschnitten und Rohdaten.
- Low-Fidelity-Wireframe-System für V1 als **Vorschlag zur Owner-Abnahme**
  (kein Build): [`wireframes/README.md`](wireframes/README.md). Es enthält
  WF-01…WF-12, Zustandsmatrix, Komponenten und die offenen
  Designentscheidungen OD-00…OD-17.
- Interaktiver Lo-Fi-Prototyp als **visuelle und zeitliche Ergänzung** dazu
  (kein Produktivcode, keine Abhängigkeiten):
  [`wireframes/agentfaehig-wireframe.html`](wireframes/agentfaehig-wireframe.html)
  mit 20-Sekunden-Storyboard, **vierzehn** Zustandskompositionen (inkl. `AGENT_SPEAKING`),
  9-dimensionaler Zustandsmaschine (inkl. `speech`), Motion- und Typografieregeln sowie
  Voice-Eingangs- und opt-in Browser-TTS-Ausgabe-Demo (**v0.3** auf Anatomie des Live-Stands);
  Spezifikation und ehrliche Simulationsliste in
  [`wireframes/wireframe-prototype-interactive.md`](wireframes/wireframe-prototype-interactive.md).
  Die **Audio-Ausgabe des Agenten** ist als Konzept & Prototyp-Demo (`S1` + `S2`) darin
  umgesetzt: [`wireframes/PLAN-AUDIO-AUSGABE.md`](wireframes/PLAN-AUDIO-AUSGABE.md)
  (opt-in, Default stumm nach DD:14, A-01 entschieden; S3–S5 geparkt bis Design-Abnahme & D8).
- **Visual Exploration** (13.11.2026, Scope: nur visuelles und Motion-Design,
  kein Code): die ausgearbeitete Beschreibung des Kernkonzepts — wie aus dem
  Gekritzel Augen werden, wie der Blick folgt, wie der Pathway-Fluss läuft.
  - [`visual-exploration/01-idle-presence.md`](visual-exploration/01-idle-presence.md)
    — der Ruhezustand: atmende Textur, die zu zwei weichen Augen coalesziert
  - [`visual-exploration/02-active-conversation-ui.md`](visual-exploration/02-active-conversation-ui.md)
    — die Oberfläche im Gespräch
  - [`visual-exploration/03-pathway-flow.md`](visual-exploration/03-pathway-flow.md)
    — die drei Pathways und ihre Fäden
- Projektanweisungen und Ablage für die nächsten Arbeitsschritte.

Um Scope Creep („1 Task → 5 Schichten“) auszuschließen, wird die EINE Ownership-Version
in **drei strikt getrennten vertikalen Slices** gebaut — jeder Slice hat ein eigenes
`Not included`-Gate und muss Ende-zu-Ende laufen, bevor der nächste startet:
| Slice | Was gebaut & verifiziert wird | Explizit `Not included` (Scope-Parkplatz) |
| --- | --- | --- |
| **Slice 1 — Core Vertical Slice (`What this is`)** | Polierte reaktive Augen (`BoopFace`-Mechanik) + 3 Dual-Channel-Slider (CSS Custom Properties + Prompt-Steuerung) + pulsierender Typewriter + Front-Agent (Text + Voice-Modul) + **1 Pathway (`What this is`)** mit „Bridge + max. 2 Fäden“ und **3 statischen JSON-Waypoints** (`What is HAI`, `hai-mcp`, `Website-Agent als Produkt`). | Keine mehrstufige DPPM-Hintergrund-Kaskade, noch nicht alle 8 Domains im Katalog, kein Bild-Upload. |
| **Slice 2 — On-Demand DPPM & voller Portfolio-Katalog** | Caching-First + asynchrone On-Demand-Agents (DPPM-Synthese nachliefern) + Freischaltung der Pathways `creator` und `product for X` inkl. komplettem Waypoint-Katalog (alle 8 Domains, beste GitHub-Repos, Kontaktdaten, Buchungs-/Anfrage-Waypoint). | Keine neuen UI-Bedienelemente außerhalb der 3 Slider + 1 Waypoint-Card. |
| **Slice 3 — Polish, Latenz-Messung & Live-Deploy** | E2E-Latenz- & Deutsch-Verifikation (`first_token_ms`, `first_audio_ms`), Graceful-Degradation-Tests und kontrollierter Deploy auf `agentfähig.de` nach Samuels Freigabe. | Kein Umbau der Kernarchitektur. |
## Stand der 5 Kernfragen (19.11., historische Baseline)
1. **Erster Besucherablauf:** *Entschieden* — Pathway `What this is` Ende-zu-Ende mit
   „Bridge + max. 2 Fäden“ und genau 1 eingeblendeten Waypoint-Card zur Zeit.
2. **Eingabemodalität & Reaktivität:** *Entschieden* — Mensch initiiert sofort (Zero-Popup);
   Text streamt sofort reaktiv vor TTS; Fingerfolgen ist Handy-Standard.
3. **Regler & sichtbare Effekte:** *Entschieden* — 3 Dual-Channel-Slider (`warm ↔ cold`,
   `soft ↔ sharp`, `still ↔ alive`), die live CSS Visual Style + HAI-Interaktionsparameter koppeln.
4. **Backend-Aufruf:** *Entschieden für Slice 1* — Echter Live-Call über Cloudflare
   (`Front-Agent` + deutsches STT via `WorkersAINova3STT({ language: "de" })`).
   *(Letzte offene Frage Q7 unten: konkretes Modell & Abnahmekriterien.)*
5. **Prüfung von Reaktionszeit, Nutzerkontrolle und Fehlerverhalten:** *Offen (Q7)* —
   konkrete Modellwahl + messbare Abnahmekriterien vor dem Start von Slice 1 bestätigen.
- Ursprüngliche Idee (`Idea`), Skizze (`sketches/2026-11-12-agentfaehig.md`) und Inspiration (`Agentfähig/GreateWriting.txt`).
- Laufendes Grilling-Protokoll (`docs/DESIGN-DECISIONS.md`), Prior-Art-Synthese (`research/SCOUT-SYNTHESIS.md`) und Cloudflare-Machbarkeitsanalyse (`tech/`).
- Strukturprüfung über `bash scripts/validate.sh`.
- Klar benannte Ablage (19.11. abends): Warteschlangen
  [`docs/UNSOLVED-TECHNIK.md`](UNSOLVED-TECHNIK.md) und
  [`docs/UNSOLVED-PLANUNG.md`](UNSOLVED-PLANUNG.md), Handoffs in
  [`docs/handoffs/`](handoffs/README.md), keine Root-`UNSOLVED.md` mehr.
- Namensregel prüfbar (19.11., 20:45): [`DATEINAMEN.md`](DATEINAMEN.md) hält
  N1–N4 fest, `scripts/check-names.sh` prüft sie und läuft in
  `scripts/validate.sh` mit. Letzte drei Verstöße behoben:
  `Idea` → `IDEA-TRANSKRIPT.txt`, doppelte `konkurrenz.md` /
  `cloudflare-bausteine.md` in `tech/briefs/` → `BRIEF-…`. Zusätzlich
  `PLAN-ADREN` → `PLAN-STUFEN-0-5`, `INTENT` → `INTENT-TECHNIK`,
  `MISSION_BRIEF` → `MISSION-BRIEF`.
- Mobile-Tastatur-Fix (20.11., erster Mobile-Test): Bei ausgeklappter
  Tastatur verschwanden die Augen hinter dem Keyboard. Zwei-teilige Lösung:
  `interactive-widget=resizes-content` im Viewport-Meta (Chromium-Familie)
  und [`src/surface/keyboard-viewport.js`](../src/surface/keyboard-viewport.js)
  via `visualViewport` (iOS Safari), das `--keyboard-inset` /
  `data-keyboard` auf `<html>` schreibt und die Stage komprimiert
  ([`src/styles/base.css`](../src/styles/base.css)). Verifikation vor Push:
  13 Unit-Tests ([`tests/keyboard-viewport.test.js`](../tests/keyboard-viewport.test.js))
  und der Playwright-Handylauf
  [`scripts/verify-mobile-keyboard.py`](../scripts/verify-mobile-keyboard.py)
  (12/12 Checks grün, Screenshots unter
  [`tech/mobile-keyboard-verify/`](../tech/mobile-keyboard-verify/)).
  Bekannte Restgrenze: falls iOS beim Aufklappen trotzdem wegpannt, genügt
  ein Wisch zurück — Stage und Tastaturband teilen sich dann den sichtbaren
  Bereich; auf Chromium-Mobilgeräten greift der native Meta-Tag-Pfad.

Aktuelle offene Punkte stehen oben unter „Offene Nachweise“ und in der
Reality-Sync-Triage von [`UNSOLVED-TECHNIK.md`](UNSOLVED-TECHNIK.md). Die
ursprünglich offenen Grilling-, Designabnahme- und Build-Freigaben werden nicht
rückwirkend als erledigt dargestellt; ihre erneute Gültigkeit ist Teil der
OPEN OWNER DECISION zur Execution Rebaseline.

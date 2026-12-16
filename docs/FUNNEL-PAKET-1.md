# Funnel-Paket 1 (Branch feat/funnel-paket-1)

Stand: 16.12.2026 · lokal vorbereitet, **nicht gepusht, nicht deployt**.
Grundlage: Samuels Entscheidungen vom 16.12.2026, 00:02 Uhr (MEZ). E1: Der Mensch beginnt, die Regel vom 19.11. bleibt. E2: Angeboten wird nur der kostenlose 20-Min-HAI-Fit-Call. E3 offen, deshalb kein Lead-Brief und kein /api/lead.

## Was das Paket ändert

| Bereich | Änderung | Sichtbar? |
|---|---|---|
| Kontakt als Zustand | Wortliste (search.js) plus Intent-Flag (src/agent/contact-intent.js: Stichwort, Gesprächswunsch, Organisation mit Problem, Zustimmung auf ein Fit-Call-Angebot). Genau eine Kontaktkarte, und nur bei erkanntem Bedarf. | Karte erscheint nur als Zustand |
| Prompt-Konsistenz | Der Prompt erfährt in jedem Zug, ob eine Karte erscheint. Ohne Karte ist jeder Kartenverweis verboten. Verweist das Modell trotzdem darauf, erscheint die Karte; ohne Freigabe wird der Satz entfernt. | nein |
| Angebot | Im Kontakt gibt es nur „kostenloser 20-Minuten-HAI-Fit-Call“, keine Audits, Setups, Pakete oder Preise. Die Dauer ist überall 20 Min, so wie im Cal.com-Event „20 Min HAI Fit-Call“. | Kartenaktion „Kostenloser Fit-Call · 20 Min“ |
| Fallback | Statt 503 liefert /api/agent eine feste Antwort (DE, bei englischer Frage EN) mit dem Kontakt-Zustand. Sie trägt `fallback: true`. | nur wenn alle Modelle ausfallen |
| Messung | Fünf serverseitige Ereignisse, jeweils als real, test oder synthetic gekennzeichnet, siehe unten. | nein |
| SEO | `lang="de"` und eine Meta-Beschreibung im `<head>` | nein |

Neue sichtbare statische Elemente gibt es nicht (VISION, ADR-0002, UX §4.6).

## Messung

Die Ereignisse: `agent_request`, `need_detected`, `contact_card_shown`, `fit_call_click` und `agent_fallback`.

Gespeichert werden Ereignis, Verkehrsart, ein technischer Grund (Anbieter, Intent-Grund, Fallback-Grund) und die Sprache. Nicht gespeichert werden Prompts, IP-Adresse, User-Agent, Referrer und IDs. Es gibt weder Cookies noch Client-Beacons.

So wird die Verkehrsart bestimmt:
- Der Header `x-agentfaehig-traffic` oder `?traffic=` mit dem Wert `test` oder `synthetic` setzt die Art direkt.
- Steht `TEST-AUDIT` im Prompt, gilt der Aufruf als test.
- Jeder Host außer der Produktionsdomain gilt als test.
- Alles andere gilt als real.

„real“ lässt sich von außen nicht erzwingen. Evals senden `synthetic`, verify-live sendet `test`.

**Klicks:** `GET /api/go/fit-call` zählt den Klick und leitet mit 302 auf den freigegebenen Cal.com-Link weiter. Die Kontaktkarte verlinkt nur dorthin, wenn `contact.track_clicks: true` gesetzt ist (Commit „Messung aktivieren“). Ein HEAD-Request wird nicht gezählt. Link-Vorschau-Bots, die GET senden, zählen als real; der Endpunkt hat `noindex`.

**Speicherort:** Ist das Binding `FUNNEL_EVENTS` vorhanden, landen die Daten in der Workers Analytics Engine. Sonst schreibt der Worker die Log-Zeile `funnel_event {...}` (Workers Observability ist bereits aktiv).

**Kosten** (Cloudflare-Doku zu Workers Analytics Engine, abgerufen am 15.12.2026):
- Workers Free: 100.000 Data Points pro Tag und 10.000 Read Queries pro Tag inklusive.
- Workers Paid: 10 Mio. Data Points pro Monat inklusive, danach 0,25 $ pro Million.
- Laut Doku wird Analytics Engine derzeit nicht abgerechnet.
- Pro Agent-Zug fallen höchstens 4 Data Points an. Die Free-Grenze liegt also bei etwa 25.000 Zügen pro Tag.
- Aufbewahrung: 3 Monate.

Ohne das Binding fallen keine Zusatzkosten an.

**Auswertung:** per SQL-API, zum Beispiel:

```sql
SELECT blob1 AS event, blob2 AS traffic, SUM(_sample_interval) AS n
FROM agentfaehig_funnel
WHERE timestamp > NOW() - INTERVAL '7' DAY AND blob2 = 'real'
GROUP BY event, traffic
```

## Workers AI im Zeitbudget: Befund, nichts geändert

Die Kette sieht so aus: MiniMax bekommt höchstens 4000 ms, OpenRouter `min(4000, 9000 − verstrichen)`. Eine Stufe startet nur, wenn noch mindestens 1500 ms übrig sind. Vorher kostet die Retrieval-Einbettung bis zu 1500 ms.

Laufen MiniMax und OpenRouter beide in den Timeout, sind etwa 8–9,5 s verstrichen. Workers AI wird dann **nie** erreicht. Es kommt nur zum Zug, wenn eine frühere Stufe schnell scheitert, etwa mit einem HTTP-Fehler oder ohne Schlüssel.

Im Audit vom 15.12.2026 antwortete MiniMax nach etwa 4,0 s, also genau an der Grenze. Nach einem MiniMax-Timeout brauchte OpenRouter 2–3 s.

Empfehlung: erst messen (`agent_fallback` mit Grund, `agent_request` mit Anbieter als Grund), dann entscheiden. Dafür gibt es drei Optionen:
- MiniMax auf etwa 3000 ms begrenzen, dann bleibt für Workers AI ein Rest.
- Workers AI parallel als Reserve starten.
- So lassen, weil der Fallback die Lücke für Besucher jetzt ehrlich schließt.

## Vor Push oder Deploy

1. Datenschutz: Samuel hat am 16.12.2026 entschieden, dass jede Produktseite ein eigenes Datenschutz bekommt. agentfähig.de hat deshalb eine eigene Seite `/datenschutz/` (`src/datenschutz-agentfaehig.html`, im Build als `public/datenschutz/index.html`). Sie ist ein Fork der HAI-Datenschutzseite im PR-#25-Stand `2d30cec` (Sie-Form) mit dem KI-Chat-Abschnitt (`#ki-chat`) und Abschnitt 3a „Serverseitige Zählung auf agentfähig.de“. Abschnitte, die nur die HAI-Websites betreffen (4 Klick-Messung, 7 Client-Handoff-Upload, 8 Harness-Check-Chat, Erklär-Agent in 9, tokscale/haiLang in 10), sind entfernt, die Nummerierung bleibt. Die HAI-Datenschutzseite bleibt unverändert, PR #25 wird nicht gepusht. `build.sh` biegt `/datenschutz/` nicht mehr auf human-agent-interface.com um; der KI-Hinweis zeigt auf `/datenschutz/#ki-chat`. Das Impressum zeigt weiter auf HAI. **Ohne diese Seite nicht deployen.**
2. Analytics-Engine-Binding: Commit „Messung aktivieren“ kann man weglassen. Dann bleibt es bei Logs, und der Link geht direkt zu Cal.com.
3. Vor dem Deploy mit dem Live-Stand abgleichen (Regel), dann ein SHA-gebundenes OK von Samuel einholen, dann über ClaudeFlare deployen.
4. Den Voice-Pfad (`/api/agent/voice`) betrifft das nicht: Er gibt bei Modellausfall weiter 503 zurück.
5. Die Wissensbasis enthält freigegebene Chunks zu 4h-Audit und Setup (human-agent-interface.com). Der Prompt verbietet diese Angebote im Kontakt. Der Chunk zum Fit-Call (`src/agent/knowledge/kj-contact-fit-call.md`) ist von Samuel am 16.12.2026 freigegeben und mit approved_hash eingecheckt (Commit `eaaa159`). Der frühere Entwurf lag unter `docs/drafts/kj-contact-fit-call.draft.md`.

## Offen

- E3 (Lead-Brief, /api/lead): offen, bewusst nicht gebaut.
- aria- und sr-only-Texte sind englisch, obwohl die Seite jetzt `lang="de"` hat.
- Keine Browser-QA, nur Unit- und Integrationstests (node --test).
- Der Voice-Receipt-Fallback ist weiter nur 24 h gültig und nur englisch (Audit-Befund, nicht in diesem Paket).

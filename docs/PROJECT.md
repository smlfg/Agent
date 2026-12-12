# Agentfähig · Stand am 12.12.2026

**GitHub [main](https://github.com/smlfg/Agent/tree/main) ist die Produktbasis.**
Geprüft wurde [c67c0af](https://github.com/smlfg/Agent/commit/c67c0afc33ff8b2f7aef907252b8ce04d0dc3ae5)
(PR 9, integration/optimum). **Betrieb DEGRADED** wegen fehlender Live-Slots und
eingeschränkter Voice. Die Zuordnung von Code und Betrieb ist geklärt.

**Owner-Entscheidung 12.12.** Als Nächstes Voice untersuchen und einen
minimalen Reparaturplan vorlegen. Umsetzung, Providerwechsel, Kosten und
Deploy brauchen eigene Freigaben. Samuel berichtet von 10–15 externen
Testpersonen. Die technische Qualität hat jetzt Vorrang vor R3.
Der Strukturabschluss ändert Dokumentation und Deploy-Werkzeug. Der
Live-Vergleich bezieht sich auf den Produktcode von c67c0af.

## Was Besucher vorfinden

Die [Living Surface](https://www.xn--agentfhig-02a.de/) reagiert auf die Eingabe
mit Augen, Text und einer veränderlichen Oberfläche. Der Worker sucht vor der
Modellantwort in freigegebenem Wissen. Besucher können Projekte erkunden und
eine Kontaktkarte öffnen. [Komponenten und Start](../README.md) ·
[Vision](VISION-samuel.md) · [ratifizierte Reihenfolge](EXECUTION_PLAN-M0-M5.md).

| Bereich | Geprüfter Stand | Grenze |
|---|---|---|
| Frontend | 92/92 gebaute Dateien bytegleich per HTTPS, inklusive Startseite, Classic und Weiterleitung von booking.html auf /booking | Keine Aussage über Bedienbarkeit |
| Backend | Cloudflare `agentfaehig`, 100 % auf `717baeec-0487-42f6-8d80-6f4996c710a1` seit 10.12. 17:45 UTC, durch Bindungsänderung nach `db82d0a5` | GET /api/agent → 405 wie vorgesehen. In dieser Prüfung kein kostenpflichtiger Modellaufruf |
| Wissen | 140 Einträge und 140 Vektoren im zugeordneten Build | Qualität der Treffer offen |
| Voice | GET /api/agent/voice → 426, WebSocket erwartet. Kostenbeleg vom 01.12. überschreitet die 24 Stunden aus `voice-socket.js`, Geräte-Fallback im Code | Kein Hörtest, keine Latenzfreigabe |
| Kontakt | Kontaktkarte, Kalenderexport und Phone Home im Build, Telefonbindung vorhanden. GET /api/booking/slots → 503 booking_provider_unavailable | Cal.com- und Turnstile-Bindungen fehlen. Keine echte Buchung oder Kontaktaufnahme getestet |

### So wurde die Zuordnung geprüft

Wrangler 4.148.0 im [Worker-Ordner](../deploy/agentfaehig-site/) mit bestehender Anmeldung.
`wrangler deployments status --name agentfaehig --json` liefert die Traffic-Verteilung.
`wrangler versions view VERSION --name agentfaehig --json` liefert Metadaten.
Nur notwendige Felder auswerten. Keine Zugangsdaten, Bindungswerte oder Rohantworten ablegen.

Der per Cloudflare-API gelesene JavaScript-Teil von `GET /accounts/{account}/workers/scripts/agentfaehig`
und `worker.js` aus dem Wrangler-Dry-Run von c67c0af haben denselben SHA-256
`687e9b97d9ad81fdc87c2451a7ab85e085932678823dd843e8f124fc7b8c6dbd`.
Einzige Normalisierung in der Vergleichskopie war `built_at` auf
`2026-12-10T17:02:54.838Z` aus dem Live-Bundle. Dieser Wert steht auch im
Worktree `contact-deploy-wt`. Das belegt denselben Inhalt, keinen bestimmten
ausführenden Rechner. Die 92 Dateien aus `public/` wurden einzeln verglichen.
Der Workflow `.github/workflows/validate.yml` validiert nur. Jede neue
Cloudflare-Version erfordert einen neuen Abgleich, auch nach Bindungsänderungen.

### Übergabe für den nächsten Deploy

Ausgangsbasis c67c0af mit 439/439 Tests. Der Strukturstand bestand 446/446
einschließlich sieben simulierter Deploy-Fälle, den Strukturcheck und den
Wrangler-Dry-Run (92 Dateien). Keine Produktquellen geändert.
Ein frischer Cursor-Prüfer konnte anhand von README, AGENTS und diesem Dokument
den Live-Stand, die offenen Arbeiten und Freigabegrenzen zuordnen.

Die neue [Pflichtkarte](../README.md#deployment) ist im Deploy-Skript verpflichtend.
Der heutige Live-Stand wurde rückwirkend geprüft. Ab dem nächsten freigegebenen
Skriptlauf vor und nach der Veröffentlichung die Karte prüfen und diesen
Abschnitt mit Versions-ID, SHA, Abweichungen und offenem Verhalten aktualisieren.
Der lokale Kartenordner allein reicht als Übergabe an andere Rechner nicht aus.

## Wo die übrige Arbeit liegt

Inventur vom 12.12. mit 12 lokalen Branches nach der Konsolidierung und
15 GitHub-Branches. L = lokal, R = GitHub. Präfixe gelten bis zum nächsten Präfix derselben Zeile. Zusammengefasst nach SHA.
**Live** bezeichnet nachgewiesenen Inhalt. **Integriert** bedeutet Git-Historie
ohne eigenen Funktionsnachweis. **Kandidat** bleibt separat. **Historisch**
und **geparkt** bleiben erhalten. Lokale Änderungen siehe unten.

| Kategorie | Branches und Stand | Einordnung |
|---|---|---|
| Live | L+R main (Produktbasis c67c0af), R integration/optimum 28a3767 | Zusammenführung vom 07.12., Merge am 10.12., identische Bäume von c67c0af und 28a3767 |
| Integriert | L+R codex/english-voice-latency, L spatial_depth_embodiment, alle 1ee5ff2 | Booking, Kalender, Phone Home. Voice-Port separat in 28a3767 |
| Integriert | L subagent-Phone-Home-Configurator-self-1d7fe529 1ee5ff2 | Lokale Änderungen erhalten |
| Integriert | R spatial_depth_embodiment 17fdf75, R integration/spatial-depth-error-state 9daf82f, L+R deploy_spatial_depth_slice 4e0a838 | Spatial, Legal, Linktree. Lokaler Checkpoint und GitHub-Spatial haben je einen eigenen Commit |
| Integriert | R cursor/embodied-agent-state-e280 55ab673, cursor/ai-transparency-notice-ac7e 942e3cd, cursor/de-legal-footer-classic-chat-7180 d4c65f5 | Embodiment, Transparenz, Classic |
| Historisch | R cursor/voice-mic-legal-llms-5f63 170ec9a | Patch-Äquivalent laut git cherry, kein erneuter Merge |
| Historisch | L site_voice_chat_prompt 6d34261, R m1-living-surface a78f312, R stabilization/2026-11-19 01909a4, R tech/cloudflare-machbarkeit 6bdc3a6, R archive-hai-control-root 4da33fa | Vorarbeiten in der Historie |
| Kandidat | L+R fix/unpushed-live-guards 68ed937 | Trotz Name auf GitHub, außerhalb main |
| Kandidat | L fix/aura-tts-voice 35f7191, L integration/spatial-depth-error-state 3dcdb58 | Voice bzw. Wissensarbeit |
| Kandidat | L codex/backup-main-20261212 1362e84 | Mac-Sicherung vor Synchronisierung |
| Historisch | L docs/project-status-sync 0bd32d5 | Stand vom 10.12. mit älterer Live-Annahme, nicht übernehmen |
| Geparkt | L claude/transformer-agent-css-b175d2 7482f58 | Sechs Lab-Prototypen. Offene Gestaltung bleibt ein eigenständiges Ziel |

### Nutzen und Integrationsrisiko

Die Zahlen unten stammen aus isolierten Git-Archiven, jeweils mit eigenem
`node --test tests/*.test.js deploy/agentfaehig-site/test/*.test.mjs`.
Der Git-basierte Namenscheck von npm test benötigt einen Checkout.
Grüne Einzeltests belegen keine gemeinsame Verträglichkeit.

- **Kontakt · 68ed937 · 441/441.** Direkte deutsche Kontaktfragen umgehen die
  Suche und verwenden die freigegebene Karte. Zusätzlich Lab-Ausschluss im Build.
  Mittleres Risiko durch frühe Rückgabe vor Suche, Streaming und Voice.
  Erkennung anderer Formulierungen und Fallback bei fehlenden Slots prüfen.
- **Voice · 35f7191 · 441/441.** AudioContext, Wiedergabe und Socket gemeinsam
  prüfen. Hohes Risiko durch Verlängerung des Kostenbelegs von einem auf 90 Tage.
  Diese Entscheidung getrennt von der Wiedergabereparatur treffen.
- **RAG · 3dcdb58 · 325/325.** 68 zusätzliche IDs, 15 geänderte Objekte,
  keine fehlenden IDs gegenüber main. 481 Dateien im Checkpoint, auch Prompt,
  Build, Index, Vektoren und Modellparameter. Hohes Risiko bei Gesamtübernahme.
  Zuerst freigegebene Quellen und Treffer auf konkreten Kundenfragen vergleichen.
  `git show 3dcdb58:docs/WISSEN-1000-PLAN.md` priorisiert Kompetenzbelege.
- **Gesprächswege.** [ADR-0009](adr/ADR-0009-gefuehrte-pfade-v1.md) ist ein
  Vorschlag. Im aktuellen Worker hat die Kontaktkarte bereits Vorrang vor
  `buildWaypointPayload` für das Reinlesen. Den Übergang vom konkreten
  Besucherproblem zum Gespräch mit Samuel muss R3 noch prüfen.
- **Gestaltung und Tiefe.** Im Checkpoint 3dcdb58 liegen `docs/PLAN-OFFENE-GESTALTUNG.md`
  und `docs/research/DPPM-SPEC.md`. DPPM zerlegt komplexe Fragen.
  Der benachbarte Ordner `dppm-staging/docs/research/DPPM-EVAL.md` beim
  ursprünglichen Klon beschreibt zehn Fragen mit 125 Chunks. Auf aktuellem Index
  neu prüfen, bevor Aussagen zu Qualität, Latenz oder Kosten übernommen werden.
- **Mac-Sicherung.** 1362e84 enthält unter anderem Promptfoo, Persona und Stiltests.
  Wegen Überschneidungen zuerst Unterschiede pro Datei prüfen. Tag `archiv`
  d264a68 enthält weitere historische Berichte. Stash `80ef77a` enthält Voice
  und Messdateien. Teile wurden portiert, Vollständigkeit ist offen.

### Schutz und Synchronisierung

Neun verbleibende Worktrees, sechs davon mit Änderungen. Die sauberen
Kontaktfix- und Doku-Checkouts wurden abgebaut, ihre Branches bleiben.
Drei redundante Subagent-Refs auf 1ee5ff2 (Aura, Push-Audit, Doku) wurden
nach Sicherung entfernt. Vorherige Refs, Diffs und Arbeitsdateien liegen lokal
unter `../_backups/2026-12-12-structural/` neben dem ursprünglichen Klon.
Ignorierte Dateien und der laufende Rebase verbleiben am jeweiligen Ort.
Zwei davon, `spatial_depth_embodiment` und der Phone-Home-Configurator,
hatten identische getrackte Diffs auf 1ee5ff2. `site_voice_chat_prompt` enthält
weitere Voice- und RAG-Arbeit, das Transformer-Labor eine ungetrackte Review.
`contact-deploy-wt` ist detached auf c67c0af mit Lab-Ausschluss und Zeitstempel.
**Rebase offen** in `.local/english-voice-latency` des alten Klons auf 17fdf75,
Konflikt in `docs/PROJECT.md`, Commit 1ee5ff2 bereits in main. Keine Fortsetzung,
kein Abbruch und kein Stash-Pop ohne Entscheidung. Die sauberen Checkouts gehören
zu main, deploy_spatial_depth_slice und fix/aura-tts-voice.

1. Vor jedem Abgleich im jeweiligen Klon prüfen. Die Ortsangaben sind lokal.
   ```bash
   git ls-remote --heads origin
   git branch -avv
   git worktree list --porcelain
   git stash list --format='%H %s'
   git rev-list --left-right --count main...origin/main
   git log --left-right --cherry-mark --oneline main...origin/main
   ```
2. In jedem Worktree `git status --short --branch` prüfen. Bei abweichendem Remote
   erst die Referenzen aktualisieren. Die frühere Divergenz (1 voraus, 37 zurück)
   bleibt über die Mac-Sicherung nachvollziehbar. Diese nicht pauschal mergen.
3. Main nur bei sauberem Checkout per Fast-forward nachführen. Bei Divergenz
   stoppen, eigene Arbeit sichern und die abweichenden Commits separat prüfen.

## Entscheidungen und Übergabe

- R3 bleibt als spätere Produktprüfung erhalten. Die nächste Mission umfasst
  ausschließlich Voice-Diagnose und Planung, getrennt von DPPM.
- Samuel entscheidet über Slots und Anbieter, Kostenprüfung für Voice, die
  Auswahl der Wissensquellen und später R4 mit DPPM. Für Gestaltung zuerst
  konkrete Wünsche und Rücknahme testen. Kein Transformer-Auftrag.
- ADR-0008 ist doppelt belegt. Bis zur Entscheidung immer die vollständigen Links
  [Embodiment](adr/ADR-0008-embodied-agent-state.md) und
  [Buchung](adr/ADR-0008-terminbuchung-stufen-und-adapter.md) verwenden.
- Die frühere Historienanalyse hielt Commit-Zuordnungen fest. Claude fand die
  bereits vorhandene Zusammenführung. Git belegt die vier Grok-Bot-local-Commits
  e0e0114, c9c1704, b513a37 und 28a3767. Eine bestimmte Grok-Build-Sitzung
  ist nicht belegt. Vor Wiederholung immer zuerst Vorfahren und Diffs prüfen.

[Historie bis 01.12.](PROJECT-bis-2026-12-01.md) ·
[Arbeitsregeln](../AGENTS.md) · [Entscheidungen](DESIGN-DECISIONS.md)

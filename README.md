# Agentfähig

Die [Living Surface](https://www.xn--agentfhig-02a.de/) ist selbst der Agent.
Besucher verändern im Gespräch die Oberfläche, erkunden Samuels Arbeit und
können Kontakt aufnehmen. Die Seite reagiert mit Augen, Text, Reglern und räumlicher Tiefe.

**Basis ist GitHub `smlfg/Agent` → `main`.** Ein lokaler Branchname oder ein Merge
belegt keinen Deploy. [Projektstand](docs/PROJECT.md) zeigt den geprüften
Live-Stand, Nebenarbeiten, Risiken und den nächsten erlaubten Schritt.
[AGENTS.md](AGENTS.md) regelt die Übergabe. Der [Gesamtplan](docs/EXECUTION_PLAN-M0-M5.md)
ordnet die Arbeit in R2 bis R4 ein.

## Schnellstart

Voraussetzungen: Node.js 22+ und Python 3.

```bash
npm run dev       # http://127.0.0.1:5173/living-surface.html
npm test          # Strukturcheck + Verhaltenstests
npm run validate  # nur der Strukturcheck
```

Live: [https://www.agentfähig.de](https://www.xn--agentfhig-02a.de/) — die
Living Surface als Startseite, die frühere Seite bleibt unter
[/classic/](https://www.xn--agentfhig-02a.de/classic/) erreichbar.

`npm run dev` serviert `src/` über [den Node-Server](scripts/dev-server.mjs).
Er kann lokale Gesprächsprotokolle unter `sessions/raw/` speichern und
API-Anfragen an einen separat gestarteten Worker auf Port 8787 weitergeben. Lokal antwortet standardmäßig
[`src/dev/devAgent.js`](src/dev/devAgent.js) (deterministische `DEV DATA`),
ohne Modellaufruf. Produktiv geht die Eingabe an `POST /api/agent`.
Abschluss und Grenzen von M1 im
[`M1-Bericht`](docs/missions/M-20261119T220518-4585e9fd-M1-BERICHT.md).

## Quellen und frühere Planungen

<details>
<summary>Vision, Entscheidungen, Nachweise und historische Entwürfe</summary>

**Produkt und Entscheidungen**

- [Projektstand und nächste Entscheidungen](docs/PROJECT.md)
- [Was ich vorhabe — in meinen Worten](docs/VISION-samuel.md)
- [Bestätigte Designentscheidungen](docs/DESIGN-DECISIONS.md)
- [Historischer Vertragsentwurf](docs/PROJECT_CONTRACT.md)
- [Frühere Planungsfragen](docs/UNSOLVED-PLANUNG.md)
- [Frühere Technikfragen](docs/UNSOLVED-TECHNIK.md)
- [Entscheidungsgrundlagen (ADRs)](docs/adr/)
- [UX und Informationsarchitektur](docs/UX-INFORMATIONSARCHITEKTUR.md)
- [Low-Fidelity-Wireframes V1 (Vorschlag)](docs/wireframes/README.md)
- [Bauplan mit Wenn-Dann-Wegen](docs/PLAN-STUFEN-0-5.md)
- [Execution Plan — Meilensteine M0–M5](docs/EXECUTION_PLAN-M0-M5.md)
- [HAI-Missionsvorschlag: Integration First](docs/missions/INTEGRATION-FIRST-WHAT-THIS-IS.md)

**Umsetzung und Messung**

- [M1 Living Surface — Abschlussbericht](docs/missions/M-20261119T220518-4585e9fd-M1-BERICHT.md)
- [Messlauf-Plan](tech/MESSLAUF-PLAN.md)
- [Messprotokoll 19.11.2026](tech/MESSPROTOKOLL-2026-11-19.md)
- [Cloudflare-Machbarkeit mit Nachweisen](docs/CLOUDFLARE-MACHBARKEIT-AUDIT-2026-11-19.md)
- [Prior-Art- und Embodiment-Recherche](research/PRIOR_ART_REPORT.md)
- [Embodiment-Muster](research/EMBODIMENT-RECHERCHE.md)
- [Aggregierte Scout-Befunde](research/SCOUT-SYNTHESIS.md)
- [Vergleichbare Projekte — Upstream-Suche](UPSTREAM-SEARCH-vergleichbare-projekte.md)

**Quellen, Ablage und Betrieb**

- [Designskizze vom 12.11.2026](sketches/2026-11-12-agentfaehig.md)
- [Ursprüngliches Sprachtranskript](IDEA-TRANSKRIPT.txt)
- [Designinspiration](Agentfähig/GreateWriting.txt)
- [Was liegt wo — Projektpfade](PROJEKTPFADE.md)
- [Dateinamen — Regel und Umbenennungen](docs/DATEINAMEN.md)
- [Handoffs — nicht angewendete Änderungen](docs/handoffs/README.md)
- [Handoff Gesprächsführung des Website-Agenten](HANDOFF-gespraechsfuehrung.md)
- [Visual Exploration — Idle Presence, Conversation UI, Pathway Flow](docs/visual-exploration/)
- [Nächtlicher Plaud-Zwischenstand vom 13.11.2026](docs/notes/2026-11-13-nightly-status.md)
- [CodeCanvas — Setup, Werkzeuge, Agent Notes](docs/CODECANVAS.md)
- [Skills im Projekt — Herkunft, Lizenzen, Einsatz](skills/README.md)
- [Drittanbieter-Hinweise](THIRD_PARTY_NOTICES.md)
- [Graphify-Upstream-Suche — Wissensgraph über das Repo](UPSTREAM-SEARCH-graphify.md)
- [Anweisungen für Coding-Agents](AGENTS.md)

</details>

## Struktur

```text
IDEA-TRANSKRIPT.txt   Ursprüngliches Sprachtranskript, unverändert
sketches/             Handskizze, Ausschnitte und Rohdaten
Agentfähig/           Designinspiration, keine Anforderung
docs/                 Stand, Verträge, ADRs, UX, Wireframes, Missionsberichte
research/             Prior Art, Embodiment-Muster, Scout-Synthese
tech/                 Machbarkeit, Messlauf, Protokoll und Belege
src/                  Living Surface (HTML/CSS/JS)
tests/                Verhaltenstests für `node --test`
scripts/              `validate.sh`, `check-names.sh`
deploy/agentfaehig-site/  Worker und Assets für agentfähig.de (`public/` generiert)
prototype/            Älterer eigenständiger HTML-Prototyp
graphify-out/         Generierter Wissensgraph, kein Projektinhalt
skills/               Projektkopien der Agent-Skills
.opencode/            Skill-Verweis für OpenCode
```

## Wissensgraph

Der Graph wird aus dem Repo erzeugt:

- `graphify-out/graph.html` — klickbare Ansicht (lokal generiert, in `.gitignore`)
- [`graphify-out/GRAPH_REPORT.md`](graphify-out/GRAPH_REPORT.md) — God-Nodes,
  Communities und Verbindungen
- `graphify-out/graph.json` — abfragbarer Graph (lokal generiert, in `.gitignore`)

Er ist generiertes Arbeitsmittel, kein Projektinhalt, und kann dem Arbeitsstand
hinterherlaufen. Aufbau und Upstream:
[`UPSTREAM-SEARCH-graphify.md`](UPSTREAM-SEARCH-graphify.md).

## Werkzeuge

Der MCP-Server **CodeCanvas** stellt das Repository räumlich dar: Dateien,
Ordner, Abhängigkeiten, Diffs und LSP-Symbole. Er ist lokal installiert
(`devDependency`) und in der OpenCode-Konfiguration eingetragen — siehe
[docs/CODECANVAS.md](docs/CODECANVAS.md). Der Free-Plan des Dienstes enthält den
MCP-Zugang.

```bash
npm install    # installiert code-canvas-server lokal
```

## Prüfen

```bash
bash scripts/validate.sh
npm test
```

`scripts/validate.sh` benötigt Bash und Python 3. Er prüft, dass 13
Pflichtdateien existieren und nicht leer sind, löst die lokalen
Markdown-Verweise in diesen Dateien auf, prüft die YAML-Köpfe der Skills und
wendet die Namensregel aus [`docs/DATEINAMEN.md`](docs/DATEINAMEN.md) an.
Verweise in allen anderen Dokumenten prüft er nicht. Er ist kein
Funktionsnachweis für die Anwendung.

`npm test` ruft denselben Check auf und führt danach die Verhaltenstests
unter `tests/` und `deploy/agentfaehig-site/test/` aus.

## Vom Gespräch zur Antwort

`src/main.js` verbindet Gespräch, Präsenz und Oberfläche. `src/agent/remoteAgent.js`
sendet die Eingabe an `POST /api/agent`. Unter `deploy/agentfaehig-site/src/`
koordiniert `worker.js` Suche (`search.js`), Modellaufruf und Antwort als JSON
oder Ereignisstrom. `src/agent/prompt.js` setzt den Kontext zusammen.
`src/surface/` steuert die Darstellung, `src/conversation/contact-card.js`
den Kontakt. [Quellcode-Übersicht](src/README.md) · [Tests](tests/README.md)

## Deployment

**Nur mit Samuels Freigabe über deploy.sh.** Vor dem Upload muss
[deploy-card.py](deploy/agentfaehig-site/deploy-card.py) eine vorläufige Markdown-Karte
unter `~/.local/state/agentfaehig/deployments/` schreiben. Sie gilt für den
jeweiligen Rechner und bleibt außerhalb der Website. Den letzten Lauf findest du
mit `ls -t ~/.local/state/agentfaehig/deployments/*.md | head -1`.
Ein Dry-Run veröffentlicht nichts und erzeugt keine Live-Karte.

Vor dem Upload stehen GitHub main, lokaler Commit, Abweichungen, Wissensumfang,
Build-Fingerabdrücke und die bisher aktive Version in der Karte.
Danach aktualisiert das Skript dieselbe Datei mit der beobachteten Version
und dem Ergebnis der Live-Prüfung. Der Cloudflare-Tag
verbindet Lauf und Version. Bei unklarem Traffic, fremdem Tag oder Fehler
den Status lesen und vor einem erneuten Versuch Cloudflare prüfen.
Ein Rücksprung zur vorherigen Version braucht eine gesonderte Freigabe. Direkte Wrangler-Aufrufe, Dashboard und
Bindungsänderungen umgehen das lokale Skript. In solchen Fällen eine
nachträgliche Zuordnung im [Projektstand](docs/PROJECT.md) festhalten.

Der Build erzeugt `public/` aus `src/` und aktualisiert den Zeitstempel im Wissensindex.
Auch ein Dry-Run braucht deshalb einen isolierten Checkout. Der Worker heißt `agentfaehig`, die Custom Domains bleiben im
Cloudflare-Dashboard.

```bash
bash deploy/agentfaehig-site/deploy.sh          # Tests, Build und Dry-Run
bash deploy/agentfaehig-site/deploy.sh --prod   # nur mit Owner-Freigabe
bash deploy/agentfaehig-site/verify-live.sh     # löst auch einen Modellaufruf aus
```

Konfiguration und Ablauf stehen in
[`deploy/agentfaehig-site/wrangler.jsonc`](deploy/agentfaehig-site/wrangler.jsonc),
[`build.sh`](deploy/agentfaehig-site/build.sh),
[`deploy.sh`](deploy/agentfaehig-site/deploy.sh) und
[`verify-live.sh`](deploy/agentfaehig-site/verify-live.sh).

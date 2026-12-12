# Agentfähig — Projektanweisungen

## Ziel und Quellen

Agentfähig ist eine laufende Living Surface mit Cloudflare-Worker.
Samuel entscheidet über Produkt, Design und Freigaben.

Vor Projektarbeit zuerst `README.md` und `docs/PROJECT.md` lesen. Für konkrete
Designarbeit die relevante Stelle in `sketches/2026-11-12-agentfaehig.md` lesen.
`IDEA-TRANSKRIPT.txt` enthält Samuels ursprüngliche Absicht; `Agentfähig/GreateWriting.txt`
ist Inspiration, keine verbindliche Produktspezifikation. Unsichere Lesarten
der Skizze bleiben offen, bis Samuel sie klärt.

## Start und Übergabe

1. [Stand und Nebenarbeiten](docs/PROJECT.md) prüfen. GitHub `main` ist die
   Produktbasis. Vor dem Schreiben `git status -sb`, `git worktree list`,
   `git stash list`, `git rev-parse HEAD origin/main` und `git ls-remote origin refs/heads/main`
   vergleichen. Offline bleibt der Remote-Stand ungeprüft. Bei Divergenz
   eigene Arbeit isolieren. Keine fremden Rebases, Stashes oder Checkouts anfassen.
2. Bestehende HAI-Mission und [Gesamtplan](docs/EXECUTION_PLAN-M0-M5.md)
   abgleichen. Pro Aufgabe genau einen Schreibbereich und Prüfnachweis
   festlegen. Bei neuer Arbeit Herkunfts-SHA, Zweck und Zielbranch festhalten.
3. Bei Übergabe nur den betroffenen Eintrag in `docs/PROJECT.md` aktualisieren.
   Branch, SHA, lokale Abweichungen, Ergebnis und offene Entscheidung nennen.
   Historische Berichte bleiben Belege. Keine konkurrierende Statusseite anlegen.
4. Produktion ausschließlich über `bash deploy/agentfaehig-site/deploy.sh --prod`
   mit Freigabe und Pflichtkarte gemäß README. Nach dem Deploy Worker-Version, Traffic, Build-Basis und
   Funktionsprüfung gemeinsam protokollieren. Ohne Abgleich bleibt die
   Zuordnung offen. Frühere Nachweise datieren und erhalten.

## Arbeitsweise

- Conserve ist Default: ein begrenzter Arbeitsstrang, keine automatische
  Breitenrecherche oder Subagents ohne expliziten Auftrag.
- Reihenfolge: planen → zeichnen → strukturieren → bauen.
- **Skills:** Die versionierten Projektkopien in [`skills/`](skills/README.md)
  gelten. Je nach Aufgabe werden passende geladen — `systematic-debugging` bei
  Fehlern, `verification-before-completion` und `task-closure` bei jedem
  Abschluss, `webapp-testing` für Browserprüfung, `agents-sdk` /
  `workers-development` / `durable-objects` für Cloudflare-Fragen.
- **Ein Writer pro Integrationsstelle.** Während eines Arbeitsabschnitts
  schreibt genau eine Session an Klon, Browser-Tab, laufenden Server und
  Protokolldatei. Weitere Harnesses bleiben lesend. Fremde Turns im selben Tab verfälschen den Messlauf.
- Vor Änderungen Dateien lesen und Git-Status prüfen. Fremde und ungetrackte
  Arbeit erhalten; Quellen und Rohdaten nicht beiläufig umschreiben.
- Vor Rückfragen die kleinste relevante lokale Quelle prüfen. Verbleibende
  Mehrdeutigkeit zu Ziel, Komponente oder Ansatz mit Samuel klären.
- Keine neuen Config-Keys ohne ausdrücklichen Auftrag beziehungsweise Freigabe.
- Globale Agent-Instruktionen, Profile, Registries und MCP-Konfigurationen nur
  nach expliziter Freigabe ändern.
- Keine Commits, Pushes, Deployments, destruktiven Aktionen oder kostenpflichtigen
  Dienste ohne entsprechende Freigabe. Keine Secrets ins Repository.
- Pop!_OS, COSMIC und Wayland berücksichtigen; kein apt ohne Rückfrage.
- Nach einem fehlgeschlagenen Ansatz Befund melden, nicht eigenständig eskalieren.
- Keine automatische Folgeaufgabe starten. Nach dem Abschluss warten.

## Ablage und Verifikation

Ablage gemäß [README](README.md#struktur). Originalskizzen bleiben unter `sketches/`.

Vor Abschluss `bash scripts/validate.sh` ausführen. Sobald Code existiert,
zusätzlich passende Tests beziehungsweise Smoke-Checks ausführen. Nur tatsächlich
geprüfte Ergebnisse als erledigt melden; offene Punkte in `docs/PROJECT.md`
festhalten. Keine Framework-, Hosting- oder Modellentscheidung als bestätigt
darstellen, solange sie nur aus einer Skizze abgeleitet ist.

Für jede sichtbare UI-, Layout-, Licht- oder Bewegungsänderung gilt zusätzlich
als Pflichtnachweis:
- **Vorher-/Nachher-Screenshots** unter identischen Viewport-, Zustands- und
  Lichtbedingungen (Desktop, Mobile sowie `prefers-reduced-motion: reduce`).
- **Kurze Bildschirmaufnahme** (z. B. `.webm`), sobald Bewegung, Parallaxe oder
  Zustandsübergänge Teil der Änderung sind.
- **Direkte Sichtprüfung** der gerenderten Bilder vor Abschluss — nicht bloß
  CSS-Werte oder DOM-Attribute behaupten. Temporäre QA-Medien verbleiben
  außerhalb des Git-Trees (z. B. im Session-Artefaktordner), sofern sie nicht
  ausdrücklich als Repo-Evidenz abgelegt werden sollen.

Wer Prompt, Persona, Wissen, Suche oder Modell ändert, fährt vor dem Commit
`npm run eval`; Regeln in [`evals/promptfoo/README.md`](evals/promptfoo/README.md).

Der Abschluss folgt [`skills/task-closure/SKILL.md`](skills/task-closure/SKILL.md):
Kriterien einzeln prüfen, Verifikation ausführen, Belege zeigen, Projektstand
fortschreiben, Blocker mit Pfad festhalten, und genau eine Abschlussformulierung
— `DONE`, `BLOCKED` oder `ABANDONED`.

# UNSOLVED — Entscheidungswarteschlange (Planung)

Stand: 19.11.2026 (ergänzt um Triage vom 29.11.2026). Kein Backlog, keine Genehmigung: jeder Eintrag wartet auf
eine Owner-Entscheidung oder ist bewusst zurückgestellt. Details stehen an der
genannten Stelle, hier nur der Kopf. Die technische Schwesterliste ist
[`UNSOLVED-TECHNIK.md`](UNSOLVED-TECHNIK.md); Handoffs liegen in
[`handoffs/`](handoffs/README.md).

## Triage 29.11.2026 (nach Rebaseline-Ratifizierung)

- **Durch Rebaseline 29.11.2026 (`EXECUTION_PLAN-M0-M5.md`) abgelöst / historisch:**
  - `U-03` (Voice im Erstbau): Voice S3–S5 ist explizit nach `R4` verschoben.
  - `U-04` (Reglerzahl 1 vs. 3): Ausbaupfad 1 → max. 3 in `DESIGN-DECISIONS.md` festgehalten.
  - `U-06`, `U-08` (Control-Plane-Lanes / Orphan-Mission vom 19.11.): historische Governance-Befunde des 19.11.-Stands.
  - `U-10` (D6 Regler-Achse): seit 19.11. abends entschieden (`warm ↔ cold`).
  - `U-11` (`PROJECT_CONTRACT.md`): durch Ratifizierung des Rebaseline-Plans als historischer Entwurf klassifiziert.
- **Weiterhin relevant / geparkt:**
  - `U-01`, `U-02` (Wireframe-Gesamtabnahme inkl. S1/S2-Audio-Ausgabe).
  - `PA-1` (Messort `first_audio_ms` vor `R4` / Voice-Gate).
  - `PA-4` (Zielgruppe/Timing bei `R3`-Fremdtest berücksichtigen).

---

## Historische Warteschlange (19.11.2026)

| ID | Punkt | Warum nicht integriert | Quelle | Empfehlung |
|---|---|---|---|---|
| U-01 | Das Wireframe-Paket steht auf „VORSCHLAG zur Owner-Abnahme", nicht auf freigegeben. Der Auftrag nannte es „erstellt und geprüft". | Freigabe ist Owner-Sache; der UI-Plan zitiert die Flows, er darf sie nicht bestätigen. | `docs/wireframes/README.md:3–4` | REVIEW |
| U-02 | `04-open-decisions.md` liegt vor: **18 ODs, 7 davon P0** (OD-00, 01, 04, 06, 07, 08, 11). Alle sind Empfehlungen. | Eine Liste offener Entscheidungen ist keine Entscheidung; Schließen wäre eine stille Freigabe. | `docs/wireframes/04-open-decisions.md` §1 | REVIEW |
| U-03 | Voice im Erstbau (`00`, `01`, `02`, `DESIGN-DECISIONS:21`) gegen „Text-first, Voice später" (`REGISTER.md` Q8). | Zwei Stände vom selben Tag; nicht agentseitig auflösbar. | `docs/EXECUTION_PLAN-M0-M5.md` §10.9 K-1 | REVIEW |
| U-04 | Ein Regler (`00`, `02` §C-06, `DESIGN-DECISIONS:22`) gegen drei Regler (`REGISTER.md` Q9). | dito; ändert Layout, Tokens und das M3-Gate. | §10.9 K-2 | REVIEW |
| U-05 | OD-14 (P2): Darf das Textfeld vor dem Aufwachen sichtbar sein? Empfehlung „ab t=0, leise". | Detailentscheidung; blockiert die WF-01-Abnahme, ist aber nicht P0. | `docs/wireframes/04-open-decisions.md` §3 | REVIEW |
| U-06 | Drei Planungsartefakte an einem Tag ohne Lane (`PROJECT_CONTRACT`, `EXECUTION_PLAN`, Wireframe-System). `AGENTS.md` sagt bei DEGRADED „nur lesen/parken". | Governance, nicht Dokumentinhalt; braucht entweder Lane oder bewusste Ausnahme. | `hai_status` 19.11.: 2 Lanes, `remaining_writer_capacity: 0` | REVIEW |
| U-07 | UI-Budget 20–37 h liegt an der Obergrenze der M2+M3-Schätzung (20–40 h zusammen). | Erst nach UI-1 messbar; jetzt wäre eine Korrektur geraten. | `docs/EXECUTION_PLAN-M0-M5.md` §10.6 | DEFER |
| U-08 | **Control-Plane-Widerspruch:** `hai_health` meldet `active_mission_count: 0`, der Store hat aber eine aktive Mission `M-20261119T194948-3db0ab44` **und** eine Lease `S-20261119T195007-03a762bf` (bis 20:35, `resolved_write_paths` = nur `tech/MESSPROTOKOLL`). Alle Planungsartefakte des Abends entstanden außerhalb dieses Pfads. | Ein Supersede träfe eine **laufende** Lease; MCP-Sicht und Dateisystem widersprechen sich. Owner-Gate nötig. | `docs/handoffs/2026-11-19-plan-konsolidierung.md` K-1; `fails/0025` | REVIEW |
| U-09 | **Adressierbarkeit der Warteschlangen:** am 19.11. abends aufgelöst — zwei klar benannte Listen (`UNSOLVED-TECHNIK.md` für Mess-/Technikfragen, `UNSOLVED-PLANUNG.md` für Wireframe/Plan/Governance), Handoffs nach `docs/handoffs/YYYY-MM-DD-<thema>.md`, keine Root-`UNSOLVED.md` mehr. Verblieben: zwei ID-Konventionen (U1… und U-01…). | Namensraum ist bereinigt; IDs zu vereinheitlichen würde Zitate in fremden Dokumenten brechen. | `docs/handoffs/README.md`; beide Listen | **DEFER** (nur ID-Angleichung) |
| U-10 | **D6 (Regler-Achse) ist seit 19.11. abends beantwortet** (warm ↔ cold), wird aber in `docs/PROJECT.md:28` und `docs/EXECUTION_PLAN-M0-M5.md` §10.8/PV-3 weiter als Blocker geführt. | Beide Stellen sind fremd und wurden parallel umgeschrieben; Patch-Vorschlag liegt im Handoff. | `docs/handoffs/2026-11-19-plan-konsolidierung.md` K-3 | REVIEW |
| U-11 | **Zitierte Vertragsfassung existiert nicht:** `docs/PROJECT.md:21–24` nennt „O1–O11 / Sign-off leer / F4 sperrt D2–D5", `docs/UNSOLVED-TECHNIK.md` U3 zitiert `PROJECT_CONTRACT.md:304–337`. Der Vertrag hat 282 Zeilen, O1–O6, keinen Sign-off-Block. | Sign-off + O7–O11 ergänzen wäre eine Gate-/Scope-Änderung (Owner-Sache); Fremdzitate ändern hieße aktive Fremddateien anfassen. | `docs/handoffs/2026-11-19-plan-konsolidierung.md` K-4 | REVIEW |

## PA — Ergänzungen aus der Prior-Art-Recherche (19.11.)

Aus [`../research/PRIOR_ART_REPORT.md`](../research/PRIOR_ART_REPORT.md);
Belege und Abwägungen stehen dort. Diese fünf Punkte waren zuvor in einer
Root-`UNSOLVED.md` abgelegt und wurden beim Zusammenführen hierher übernommen.

| ID | Erkenntnis / Vorschlag | Warum nicht integriert? | Quelle | Empfehlung |
|---|---|---|---|---|
| **PA-1** | **Messort des Voice-Gates.** `first_audio_ms` endet beim **gesendeten** Audiopaket (Worker-Uhr); netz-, decoder- und pufferbedingte Zeit bis zum hörbaren Ton fehlt. Zwei belegte Wiedergabefehler (`#1747` Klicks, `#1816` Zeitlupe nach Pause) wären in dieser Zahl unauffällig geblieben. | `ADR-0006` (vorgeschlagen) legt Zeitstempel ausdrücklich auf die **DO-Uhr, nicht Client-Zeit** und führt für Text `first_glyph_ms` ein. Für Voice bleibt `first_audio_ms`. Ein Client-Zeitstempel als Gate wäre eine zweite, konkurrierende Regel — Owner-Entscheidung. | `research/PRIOR_ART_REPORT.md` D1/E1 · `docs/adr/ADR-0006-zeitvertrag.md` · `agents`-Doku `docs/agents/voice.md` · PRs `#1747`, `#1816` | **REVIEW** — Vorschlag: DO-Uhr für Synchronisation, Client-Zeitstempel **nur** für die Abnahme; getrennt berichten. Abgrenzung zu R01 (wann eine Schwelle gesetzt wird). |
| **PA-2** | **Pika-Überzeichnung im Alt-Dokument.** `UPSTREAM-SEARCH-vergleichbare-projekte.md` nennt Pika den „wichtigsten Fund" und „die Vorlage"; belegt ist nur ein Muster (Layout-Erzeugung im gehosteten MCP, 7 Sterne, „local-only prototype"). Die Decision wurde nicht überschrieben, nur ein Nachtrag ergänzt. | Formale Herabstufung einer bestehenden Empfehlung ist eine Owner-Frage; der Nachtrag reicht für die Arbeit. | `UPSTREAM-SEARCH-vergleichbare-projekte.md`, Nachtrag 19.11. · `research/PRIOR_ART_REPORT.md` A6 · GitHub-API 19.11. | **REVIEW** — optional; inhaltlich bereits korrigiert. |
| **PA-3** | **Typewriter-Mechanik.** `smoothStream` (AI SDK, wortweise, 10 ms Default, pausiert in verborgenen Tabs) löst die Chunk-Glättung; die wortlängenabhängige Pulsierung gehört clientseitig. Nie auf den Voice-Pfad anwenden (addiert Hör-Latenz). | `ADR-0006` regelt Zeitvertrag und Segmentierung, nicht die Implementierung; U10 regelt Wahrnehmungsgrenzen. Die Wahl wird erst in M2 akut. | `research/PRIOR_ART_REPORT.md` C3 · `ai-sdk.dev/docs/reference/ai-sdk-core/smooth-stream` | **REVIEW** — Empfehlung: Transform nutzen, Takt im Browser. |
| **PA-4** | **Zielgruppe entscheidet das Timing.** Verzögerte Antworten erhöhen soziale Präsenz bei Novizen und senken sie bei erfahrenen Nutzern (N=202); zu stark „humanisierte" Verzögerung senkt Sympathie. Damit hängen 5-s-Erwachen und Tempo an einer Publikumsentscheidung, nicht an Geschmack. | Kein Dokument beantwortet, wer der erste Besucher ist; eine Festlegung wäre eine Produktentscheidung. | `research/PRIOR_ART_REPORT.md` D3 · Gnewuch et al. 2022 (BISE) · VR-Augenstudie 2026 | **REVIEW** — eine Antwort reicht, dann ist das Timing begründbar. |
| **PA-5** | **Fast/Slow-Vertrag aus qwen-audio-agent** (begrenzte Aufnahme: 1 Slot global / 1 pro Nutzer; Ergebnis erst in ein „safe duplex insertion window"; neue Arbeit bricht alte nie implizit ab). | Für V1 nicht nötig: proaktives Nachsprechen ist ausgeschlossen. Relevant erst bei T4/Ausbau. | `research/PRIOR_ART_REPORT.md` C5/D4 · qwen-audio-agent `docs/architecture/deep-dive.md` | **DEFER** — beim T4-ADR wieder aufnehmen. |

# Interaktiver Lo-Fi-Prototyp — Storyboard, Zustände, Motion

Stand: 29.11.2026 · v0.3 · Rolle: UX-Architektur / Motion / HCI ·
Status: **VORSCHLAG zur Owner-Abnahme (S1 + S2 Audio-Ausgabe ergänzt) — kein Produktivcode.**

> **Control-Plane-Status: DEGRADED (sichtbar, nicht still).**
> `hai_health` ist `ok`, aber `hai_open_mission` antwortet
> `active_mission_exists` (`M-20261119T194948-3db0ab44`, T1-Messlauf), und das
> Lane-Limit ist mit `prezero-clean` + `brueggen` erschöpft. Dieses Artefakt
> entsteht **ohne Mission und ohne Lease**; es ist Designarbeit, kein
> autorisierter Lauf. Backfill: Mission öffnen oder Orphan per Owner-Gate
> superseden. Nichts wurde committet, gepusht oder deployt.

## Was hier vorliegt

[`agentfaehig-wireframe.html`](agentfaehig-wireframe.html) ist **eine**
selbstständige HTML-Datei (kein Build, keine Abhängigkeiten, kein Netzwerk,
kein Speicher). Sie ist die visuelle und zeitliche Ergänzung zum
Markdown-Wireframe-System in [`README.md`](README.md): bewegte Komposition,
20-Sekunden-Storyboard, anklickbarer Zustandsprototyp.

**v0.2 ist an den Live-Stand vom 20.11.2026 angepasst.** `agentfähig.de` ist
öffentlich erreichbar; die Anatomie (ein Auge rechts, Composer unten, warme
Palette, Fußzeile mit „Pause motion") stammt von dort. Die erste Fassung mit
zwei abstrakten Augen und einer Haarlinie im Feld ist damit überholt.

**Kein Produktivcode.** Die Datei liegt unter `docs/wireframes/`, nicht unter
`src/`. Sie enthält keinen Transport, kein Modell, keinen Zustandsspeicher und
keine Tests. Sie ist ein Design-Artefakt.

## Öffnen

```bash
open docs/wireframes/agentfaehig-wireframe.html
# oder, wenn der Browser file:// nicht erlaubt:
cd docs/wireframes && python3 -m http.server 8765
# → http://127.0.0.1:8765/agentfaehig-wireframe.html
```

Ein Moment lässt sich direkt verlinken: `?t=15.8` startet das Storyboard bei
15,8 Sekunden (`t` zwischen 0 und 20).

## Lieferung A–I

| Teil | Ort in der Datei | Inhalt |
|---|---|---|
| A · Low-Fi-Kompositionen | `#zustaende` | 14 Karten: DORMANT, AWAKENING, PRESENT, USER_TYPING, PROCESSING, RESPONDING, ADAPTING, ADAPTED, BACKGROUND_WORKING, BACKGROUND_RESULT_READY, ERROR, DISCONNECTED, USER_SPEAKING, AGENT_SPEAKING |
| B · 20-Sekunden-Storyboard | `#storyboard` | bedienbare Bühne, Zeitachse, 8 Momente mit Komposition, Fokus, Timing, Aktion, Reaktion, Übergang, Unterbrechung, reduzierte Variante |
| C · Zustands- und Übergangsdiagramm | `#zustaende` | 9 orthogonale Dimensionen als SVG (inkl. `motion` und `speech`), Übergangstabelle, verbotene Übergänge, Recovery-Tabelle |
| D · Motion Specifications | `#motion` | 26 Zeilen mit Auslöser `T`/`E`, Eigenschaft, Werten, Dauer, Easing, Unterbrechbarkeit, reduzierte Variante |
| E · Typografie und Antwortdarstellung | `#typo` | Rollen, Größen, Regeln, lauffähige Typewriter-Demo mit Rate, Wortlänge und Puffer-Stillstand |
| F · Live-Anpassung | `#regler` | Ablauf in 6 Schritten, ziehbarer Regler mit Undo, drei Ebenen (visuell / Tonalität / Fähigkeiten), Nebenwirkungsliste |
| G · Voice (Eingang & Ausgabe) | `#voice` | 9 Eingangs- + 7 Ausgangszustände (`speech`), Regeln A0–A7, echter Mikro-Test nach Klick, simulierte Pegelanzeige (beschriftet), S2-Browser-TTS-Demo (DE/EN, satzweise, Pause/Stop/Unterbrechung/Fehler) |
| H · Desktop und Mobil | `#responsive` | zwei Geräterahmen in der Live-Anatomie plus Unterschiedstabelle |
| I · Prototyp-Spezifikation | `#prototyp` | Bedienung, ehrliche Simulationsliste, Abnahmekriterien L1–L10, Übergabe an den Erstbau |
| Anhang · Live-Abgleich | `#live` | was vom Live-Stand übernommen ist, was das Konzept ergänzt, was live noch fehlt |

## Anatomie (vom Live-Stand übernommen)

| Element | Befund am Live-Stand (20.11., read-only) | Übernahme |
|---|---|---|
| Auge | ein Auge rechts, warme Iris, Lider, Blick folgt | ein Auge, 21 cqw, Lid 900 ms |
| Fläche | Papier ≈ `#f5efe6`, Text `#3d3229`, muted `#6b5b4c`, Akzent `#c17a4d` | exakt diese Tokens als warmer Pol |
| Composer | Formular unten, Placeholder „…", Senden- und Stimme-Icon, 44 px | gleiche Anatomie, plus Fokusstrich |
| Fußzeile | „Pause motion" links, Imprint · Privacy · „Built by Samuel" | übernommen, Pause als Zustand |
| Marke | `h1.sr-only` (1 × 1 px) | übernommen, als P-08 notiert |

Die Antwort rückt in die linke Spalte (8–68 %), weil das Auge rechts sitzt.
Das ist die einzige geometrische Abweichung von der Live-Anatomie.

## Was simuliert ist

- Agentenantworten sind feste Beispieltexte, kein Modell.
- Der Hintergrundjob ist ein Timer, kein Sub-Agent.
- Typewriter-Raten sind Vorschläge, keine Messung.
- Es gibt keine Latenzmessung und keine Latenzaussage.
- Persistenz über Reload ist **nicht** implementiert, aber als Anforderung
  (`Q2`) spezifiziert.
- Der Mikrofon-Test ist echt (nach Klick); der simulierte Pegel ist sichtbar
  als „SIMULIERT · Prototyp" beschriftet.
- Die Audio-Ausgabe (S2) nutzt die lokale **Web Speech API** (`speechSynthesis`),
  keinen Cloud-TTS-Provider. Gemessene `speech_start_delay_ms`- und
  `barge_in_ms`-Werte sind lokale Browser-Prototypwerte, keine Produktionslatenz.

## Geprüft (20.11.2026)

| Prüfung | Ergebnis |
|---|---|
| Datei lädt ohne Konsolenfehler (Chrome, lokal) | keine Einträge im Console-Buffer |
| Storyboard abspielen / pausieren / scrubben / überspringen | Phasen wechseln korrekt, Uhr folgt, Lid 900 ms ease-out |
| Pause motion | `aria-pressed` wechselt, Caret/Balken stehen, Zustand bleibt bedienbar; `prefers-reduced-motion` startet pausiert |
| Regler + Undo | Fläche und Beispieltext wechseln; Undo stellt 0,62 her; Fakten beider Sätze identisch |
| Fast/Slow A/B | Ergebnis-Karte erscheint; Chips nur in Variante B; kein Fokuswechsel |
| Voice simuliert / Stop | Pegel sichtbar, Zustand `USER_SPEAKING` → `TEXT_IDLE`, Stop entfernt Ring und Pegel |
| Layout | Screenshots bei 1440 px und im 390-px-Mobilrahmen; keine horizontalen Überläufe |
| `bash scripts/validate.sh` | Exit 0 |

## Geprüft (29.11.2026 · S1/S2 Audio-Ausgabe, inkl. B1–B6)

| Prüfung | Beobachtetes Ergebnis (System-Chrome via Playwright, 180 lokale Stimmen) |
|---|---|
| Initialzustand beim Laden | `speech=OFF · lang=de-DE`, `#sToggle[aria-pressed="false"]`, `#sSpkIcon[data-speech-icon="off"]`, `#sRibbon` hidden, `speechSynthesis.speaking === false` |
| `ARMING` & Session-Verbleib (B1) | Klick auf `#sToggle` → `speech=ARMING · lang=de-DE`, `#sArmNote` sichtbar ohne Modal; nach natürlichem Ende beider Sätze (`#sPlay`) bleibt `#sSpkIcon[aria-pressed="true"][data-speech-icon="on"]` / `Lautsprecher: An` (`speech=ARMING`), Ribbon verborgen |
| Start per Klick (`#sPlay`, Browser-TTS) | `#sArmNote` sichtbar, `#sRibbon` sichtbar, `speech=SPEAKING · lang=de-DE`, echte Wort-Hervorhebung (`Boundary`-Event), lokal gemessen `speech_start_delay_ms=15` (keine Produktionslatenz) |
| Unabhängigkeit `Pause motion` & Reduced Motion (B3) | `#sPauseMotion` im Lauf → `aria-pressed="true"`, `Weiter bewegen`, Zustand bleibt `SPEAKING`; bei `prefers-reduced-motion: reduce` startet `#sPauseMotion` bereits pausiert (`aria-pressed="true"`, `#sStage.paused`) |
| Pause, `visibilitychange` & Unterbrechung (B2) | `#sPause` → `PAUSED` → Weiter per Klick → `SPEAKING`; `document.hidden=true` → `PAUSED`, Rückkehr ohne Auto-Resume; `#sTypeInput`, `#sMicIcon` (im Composer), `#sRibbonStop`, `Escape` → `INTERRUPTED` (`barge_in_ms=0`); `Escape` stoppt auch `#vSim` |
| Gegenseitige Sperre A7, Sprache & Fehler | `#vSim` bricht `SPEAKING` ab (`INTERRUPTED`), `#sPlay` stoppt aktives `#vSim`; `#sLangEn` → `lang=en-US`; `#sBlock` → `BLOCKED`; `#sUnavail` → `UNAVAILABLE` (Antworttext unbedeckt); Reload → `speech=OFF` |
| Viewports, SVG & Konsole | Desktop 1440×900, Mobil 390×844 (`scrollWidth=390`, 0 Überlappungen zwischen `.answer`/`#sRibbon`/`.composer`/`.footer`), Reduced Motion 1440×900; 0 Konsolenfehler, 0 Pageerrors; Vorher-/Nachher-PNGs + `speech-transitions.webm` (im Session-Artefaktordner) gesichtet |

Diese Prüfungen belegen Bedienbarkeit des Artefakts, **nicht** Produktwirkung.
Der Fremdtest (`ADR-0005`, `P1`) ist damit nicht bestanden.

## Offene Punkte, die dieser Prototyp sichtbar macht

| ID | Punkt | Status |
|---|---|---|
| P-01 | Fokuswechsel erst nach vollständiger Antwort (SETTLED) | Vorschlag; Alternative „ab erstem Token" offen |
| P-02 | Wiederkehr-Besuch: erneutes Erwachen bei 5 s ohne Pre-Glow | Vorschlag |
| P-03 | Verlauf: genau zwei angeschnittene ältere Antworten | Vorschlag, Lesetest nötig |
| P-04 | Mobile Erwachen 4,0 s statt 5,0 s | Vorschlag, keine Messung |
| P-05 | Reduzierte Bewegung ohne Blinzeln: bleibt Präsenz erhalten? | Test offen |
| P-06 | Sichtbarkeit der Einladung: der Composer zeigt nur „…" | Fremdtest nötig (`P1`) |
| P-07 | Umfang von „Pause motion" (Autonomie vs. Zustandswechsel) | Bestätigung nötig |
| P-08 | Markenname nur für Screenreader (`h1.sr-only`) | Owner-Entscheidung |

**Audio-Ausgabe S1 + S2 ist in v0.3 umgesetzt** ([`PLAN-AUDIO-AUSGABE.md`](PLAN-AUDIO-AUSGABE.md)) —
opt-in, Default stumm (`speech=OFF`, DD:14), Sprache folgt der Antwort (DE/EN).
Offen bleiben **S3–S5**: Design-Abnahme durch Samuel, Provider-/Kostenentscheidung
(`D8`) und der 20-Turn-Messlauf (`first_audio_ms`).

Nicht eingeführt und nicht entschieden: automatisches, ungefragtes Sprechen
(`T4`), zweiter/dritter Regler, Bild-Eingang, automatisches Sprechen nach Mikrofon (`A-02`).

## Prüfung des Repos

```bash
bash scripts/validate.sh
```

Der Check prüft Gerüst und lokale Markdown-Verweise, nicht die Funktion einer
Anwendung.

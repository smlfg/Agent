# Prüfbericht zu ADR-0007 — Wissen per Pre-Retrieval

- **Datum:** 30.11.2026
- **Geprüfter Stand:** Branch `spatial_depth_embodiment`, Commit `d19b306` / `e56cf1a`, Live-Version `1feabcbb-4884-430c-a920-ed81ca650abc`
- **Bezieht sich auf:** [`ADR-0007`](adr/ADR-0007-wissen-per-pre-retrieval.md), [`evals/golden.json`](../evals/golden.json), [`evals/promptfoo/baseline.md`](../evals/promptfoo/baseline.md)

## 1. Geprüfte Kriterien & Nachweise

| Kriterium aus ADR-0007 | Prüfung | Ergebnis | Beleg |
|---|---|---|---|
| **Freigabe & Hash-Bindung** (`approved_hash`) | `node --test tests/build-knowledge.test.js tests/chunks.test.js tests/knowledge.test.js` | **Bestanden** (140 freigegebene Chunks, deterministische `https://`-Links, 5 unfreigegebene Entwürfe sauber übersprungen) | [`tests/knowledge.test.js`](../tests/knowledge.test.js), [`chunks.json`](../deploy/agentfaehig-site/src/knowledge/chunks.json) |
| **Deterministische Suche & Golden-Set** | `node --test tests/retrieval.test.js` | **Bestanden** (`about-samuel` Platz 1, adversarial `NOT_COVERED`, Ranking-Quote **88 %** ≥ 85 %-Schwelle, Golden-Vektoren vollständig) | [`tests/retrieval.test.js`](../tests/retrieval.test.js), [`evals/golden.json`](../evals/golden.json) |
| **Quellen-Marker & Chips** (`[[id]]`) | `node --test tests/sources.test.js` + `deploy/agentfaehig-site/test/agent-endpoint.test.mjs` | **Bestanden** (gefälschte Marker werden verworfen, ungültige Links werden nicht verlinkt, `Reinlesen`-Card folgt deterministisch) | [`tests/sources.test.js`](../tests/sources.test.js), [`worker.js`](../deploy/agentfaehig-site/src/worker.js) |
| **Antwort-Eval (3× MiniMax)** | `npm run eval` (3 Wiederholungen, 21 Fälle, 54 Turns) | **21/21 (100 %)** bestanden, **0** leere Antworten, 7 Wiederholungsgruppen, 0 instabil | [`evals/promptfoo/baseline.md`](../evals/promptfoo/baseline.md) |
| **Live-Verifikation** | `bash deploy/agentfaehig-site/verify-live.sh` + Samuels Stichprobe (`samuel musk` / `samuel spotify`) | **Bestanden** (`HTTP 200`, `samuel musk` → kein Treffer, `samuel spotify` → Treffer) | [`verify-live.sh`](../deploy/agentfaehig-site/verify-live.sh) |

## 2. Latenz-Befund zum 4-s-Provider-Timeout

Auswertung aller **54 Turns** des 3×-Eval-Laufs (`MiniMax-M3.1-Flash`, `eval-last-run.html` auf `d19b306`):
- **Min:** `859 ms` · **Median:** `1701 ms` · **P90:** `9378 ms` · **Max:** `12934 ms`
- **Aufrufe > 4000 ms (`AGENT_TIMEOUT_MS = 4000`):** **10 von 54 Turns (18,5 %)** (`4677, 5921, 6363, 7286, 9378, 9513, 9697, 9896, 10454, 12934 ms`).
- **Bewertung:** Der Median liegt deutlich unter 4 s, aber knapp ein Fünftel der MiniMax-Aufrufe überschreitet das 4-s-Limit und löst im Live-Worker den Fallback (OpenRouter → Workers AI) aus. Entscheidung für Samuel: `4000 ms` belassen (schneller Fallback) oder auf `5500–6000 ms` anheben (innerhalb `AGENT_TOTAL_BUDGET_MS = 9000`).

## 3. Verbleibende offene Punkte

1. **Vektor-Embeddings für alle 140 Chunks:** Am 30.11.2026 per `node scripts/build-knowledge.mjs` nachgezogen (`Embeddings complete: 140 vectors` in `embeddings.json`) — **erledigt**.
2. **Owner-Abnahme:** `abgenommen von` in [`evals/promptfoo/baseline.md`](../evals/promptfoo/baseline.md) sowie Entscheidung zum `4-s`-Timeout.
3. **Wissensstück zum Embodiment:** externer Entwurf noch nicht freigegeben und nicht im Repo.

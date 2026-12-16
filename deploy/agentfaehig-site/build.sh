#!/usr/bin/env bash
# Baut public/ für den Worker "agentfaehig" (agentfähig.de) aus src/ und der alten Startseite.
# public/ ist generiert und nicht versioniert.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
OUT="$HERE/public"

node "$ROOT/scripts/build-knowledge.mjs" --no-embed
rm -rf "$OUT"
mkdir -p "$OUT/classic"
rsync -a \
  --exclude README.md \
  --exclude 'agent/knowledge/' \
  --exclude 'agent/orchestrator.js' \
  --exclude 'voice/README.md' \
  --exclude 'voice/about.agentfaehig.draft.md' \
  --exclude 'voice/ask-worker.tool.json' \
  --exclude 'voice/build-prompt.js' \
  --exclude 'voice/voice-prompt.md' \
  "$ROOT/src/" "$OUT/"
mv "$OUT/living-surface.html" "$OUT/index.html"

for forbidden in worker.js search.js site-config.json knowledge/chunks.json knowledge/embeddings.json knowledge/coverage.json voice/voice-prompt.md voice/build-prompt.js booking/calcom.js booking/booking-contract.js booking/mock-booking-adapter.js booking/booking-registry.js; do
  if [ -e "$OUT/$forbidden" ]; then
    echo "ABBRUCH: server-only Datei in public/ gefunden: $forbidden" >&2
    exit 4
  fi
done

# agentfähig.de hat kein eigenes Impressum: wie die bisherige Seite auf HAI verweisen.
# Datenschutz: eigene Seite src/datenschutz/index.html -> public/datenschutz/index.html (seit 16.12.2026).
sed -i '' \
  -e 's#href="/impressum/"#href="https://www.human-agent-interface.com/impressum/"#' \
  "$OUT/index.html"

# Eigene Datenschutzseite von agentfähig.de unter /datenschutz/ (Fork der HAI-Datenschutzseite).
# Quelle heißt src/datenschutz-agentfaehig.html, weil die Namensregel N1 doppelte Basisnamen
# (index.html) verbietet; ausgeliefert wird sie als public/datenschutz/index.html.
mkdir -p "$OUT/datenschutz"
cp "$ROOT/src/datenschutz-agentfaehig.html" "$OUT/datenschutz/index.html"

# Bisherige Startseite (Stand 08.10.2026) bleibt unter /classic/ erreichbar.
cp "$HERE/classic-source/agentfaehig-classic-2026-10-08.html" "$OUT/classic/index.html"
cp -R "$HERE/classic-source/fonts" "$OUT/classic/fonts"

grep -q 'id="composer-input"' "$OUT/index.html"
grep -q 'human-agent-interface.com/impressum/' "$OUT/index.html"
test -f "$OUT/datenschutz/index.html"
grep -q 'id="ki-chat"' "$OUT/datenschutz/index.html"
if grep -q 'human-agent-interface.com/datenschutz' "$OUT/index.html"; then
  echo "ABBRUCH: Datenschutz-Link zeigt noch auf human-agent-interface.com" >&2
  exit 5
fi
echo "build ok: $(find "$OUT" -type f | wc -l | tr -d ' ') Dateien in public/"

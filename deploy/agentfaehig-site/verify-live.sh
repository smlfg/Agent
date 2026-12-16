#!/usr/bin/env bash
# Prüft nach jedem Deploy den echten Inhalt und die Routen BEIDER Worker.
# agentfähig.de (Worker agentfaehig) und human-agent-interface.com (Worker human-agent-interface)
# müssen getrennt bleiben. Exit != 0 bei jeder Abweichung.
set -uo pipefail
AF="https://www.xn--agentfhig-02a.de"
HAI="https://www.human-agent-interface.com"
fail=0
check() { # name, url, erwarteter Status, Muster im Inhalt (oder -)
  local body status
  body="$(curl -s -m 20 -w '\n%{http_code}' "$2")"; status="${body##*$'\n'}"; body="${body%$'\n'*}"
  if [ "$status" != "$3" ]; then echo "FAIL $1: HTTP $status (erwartet $3)"; fail=1; return; fi
  if [ "$4" != "-" ] && ! grep -qF "$4" <<<"$body"; then echo "FAIL $1: Inhalt ohne '$4'"; fail=1; return; fi
  echo "ok   $1"
}
check "agentfähig /  = Living Surface"       "$AF/"                       200 'id="composer-input"'
check "agentfähig /  ist NICHT die HAI-Seite" "$AF/"                       200 '<title>agentfähig</title>'
check "agentfähig /classic/ = alte Startseite" "$AF/classic/"               200 'Was willst du heute erledigen lassen'
check "agentfähig /main.js"                    "$AF/main.js"                200 'mountConversation'
check "agentfähig /agent/persona.json"         "$AF/agent/persona.json"     200 'agentfaehig/persona'
check "HAI / = HAI-Startseite"                 "$HAI/"                      200 'Human Agent Interface (HAI)'
check "HAI / ist NICHT die Living Surface"     "$HAI/"                      200 '-'
if grep -q 'id="composer-input"' <<<"$(curl -s -m 20 "$HAI/")"; then echo "FAIL HAI zeigt Living Surface (falscher Worker!)"; fail=1; fi
# Eigene Datenschutzseite von agentfähig.de (seit 16.12.2026, vorher 404 bzw. Verweis auf HAI).
check "agentfähig /datenschutz/ eigene Seite"       "$AF/datenschutz/"          200 'id="ki-chat"'
check "agentfähig /datenschutz/ Zählungs-Abschnitt"  "$AF/datenschutz/"          200 '3a. Serverseitige Zählung auf agentfähig.de'
af_home="$(curl -s -m 20 "$AF/")"
if grep -qF 'href="/datenschutz/#ki-chat"' <<<"$af_home" && ! grep -qF 'human-agent-interface.com/datenschutz' <<<"$af_home"; then
  echo "ok   agentfähig KI-Hinweis zeigt auf /datenschutz/#ki-chat"
else
  echo "FAIL agentfähig KI-Hinweis zeigt nicht auf /datenschutz/#ki-chat"; fail=1
fi
if grep -qF 'href="/datenschutz/"' <<<"$af_home"; then echo "ok   agentfähig Footer-Datenschutz zeigt auf /datenschutz/"; else echo "FAIL agentfähig Footer-Datenschutz zeigt nicht auf /datenschutz/"; fail=1; fi
af_classic="$(curl -s -m 20 "$AF/classic/")"
if grep -qF 'href="/datenschutz/">Datenschutz' <<<"$af_classic" && ! grep -qF 'human-agent-interface.com/datenschutz' <<<"$af_classic"; then
  echo "ok   agentfähig /classic/ Datenschutz zeigt auf /datenschutz/"
else
  echo "FAIL agentfähig /classic/ Datenschutz zeigt nicht auf /datenschutz/"; fail=1
fi
if curl -s -m 20 "$AF/datenschutz/" | grep -qF 'id="spracheingabe"'; then echo "ok   agentfähig /datenschutz/ Anker spracheingabe"; else echo "FAIL agentfähig /datenschutz/ ohne Anker spracheingabe"; fail=1; fi
check "HAI /datenschutz/"                      "$HAI/datenschutz/"          200 '-'
check "HAI /impressum/"                        "$HAI/impressum/"            200 '-'
# /api/agent muss JSON liefern (Antwort oder ehrlicher Fehler), nie HTML.
api="$(curl -s -m 30 -X POST "$AF/api/agent" -H 'Content-Type: application/json' -H "Origin: $AF" -H 'x-agentfaehig-traffic: test' -d '{"prompt":"ping from verify-live"}' -w '\n%{http_code}')"
code="${api##*$'\n'}"; json="${api%$'\n'*}"
# Grün nur mit echter Agentenantwort. {"error":"no_provider"} ist JSON, aber keine Antwort;
# die feste Fallback-Antwort (fallback:true) ist ebenfalls keine Modellantwort.
if printf '%s' "$json" | node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{try{const j=JSON.parse(d);process.exit(typeof j.text==="string"&&j.text.trim()&&j.fallback!==true?0:2)}catch{process.exit(1)}})' 2>/dev/null; then
  echo "ok   agentfähig /api/agent antwortet mit text (HTTP $code): $(printf '%s' "$json" | head -c 120)"
else
  echo "FAIL agentfähig /api/agent: HTTP $code, keine Agentenantwort — $(printf '%s' "$json" | head -c 140)"
  fail=1
fi
exit $fail

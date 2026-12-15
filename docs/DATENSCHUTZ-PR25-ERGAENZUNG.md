# Ergänzung für PR #25 (Datenschutz, human-agent-interface)

Stand: 16.12.2026 · **Entwurf, keine Rechtsberatung.** Gilt nur, wenn Funnel-Paket 1 deployt wird.
PR #25 (`datenschutz/index.html`) beschreibt bereits den Chat über /api/agent, die Anbieterkette und den Satz „Web Analytics auf agentfähig nicht aktiv“. Die Datei liegt nicht in diesem Repo. Deshalb folgt hier nur, was dort geändert oder ergänzt werden muss; PR #25 wird nicht dupliziert.

## 1. Satz zu Web Analytics anpassen

Alt (sinngemäß): „Cloudflare Web Analytics ist auf agentfähig.de nicht aktiv.“
Neu:
> Cloudflare Web Analytics (Browser-Skript) ist auf agentfähig.de nicht aktiv. Es gibt nur die unten beschriebene serverseitige Zählung ohne Cookies.

## 2. Neuer Abschnitt „Serverseitige Zählung auf agentfähig.de“

> Wenn du dem Agenten auf agentfähig.de schreibst, zählt unser Server einzelne Ereignisse: eine Anfrage ging ein; ein Gesprächsbedarf wurde erkannt; der Weg zum Fit-Call wurde angezeigt; der Fit-Call-Link wurde geöffnet; der Agent musste eine Ausweichantwort geben, weil kein Sprachmodell antwortete.
>
> Zu jedem Ereignis speichern wir nur seinen Namen, ob es ein echter, ein Test- oder ein automatisierter Aufruf war, einen technischen Grund (zum Beispiel welcher Modellanbieter geantwortet hat) und die Antwortsprache. **Nicht** gespeichert werden der Inhalt deiner Nachrichten, deine IP-Adresse, deine Browserkennung oder andere Kennungen. Wir setzen dafür keine Cookies und lesen nichts aus deinem Gerät aus. Einzelne Besuche lassen sich daraus nicht zurückverfolgen.
>
> Die Zähldaten liegen bei Cloudflare (Workers Analytics Engine) und werden nach Cloudflare-Vorgabe nach drei Monaten gelöscht. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse: zu verstehen, ob die Seite Besuchern weiterhilft und ob der Agent zuverlässig antwortet.

## 3. Ergänzung zum Abschnitt Terminbuchung (Cal.com)

> Der Link zum kostenlosen 20-Minuten-HAI-Fit-Call führt zuerst über agentfaehig.de (/api/go/fit-call). Dabei wird nur gezählt, dass der Link geöffnet wurde (siehe „Serverseitige Zählung“), dann wirst du zu Cal.com weitergeleitet. Ab dort gilt die Datenschutzerklärung von Cal.com.

## 4. Prüfen

- Falls PR #25 eine Liste der Datenkategorien oder Speicherdauern hat: „Zähldaten ohne Personenbezug, 3 Monate“ ergänzen.
- Falls Commit „Messung aktivieren“ weggelassen wird: Statt Analytics Engine erscheinen die Zählzeilen in den Cloudflare-Worker-Logs (Workers Observability). Dann die dort geltende Speicherdauer eintragen; vor dem Eintragen im Dashboard prüfen.

"""One private Markdown receipt per production attempt. Called only by deploy.sh."""
import hashlib
import json
import subprocess
import sys
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path

NAME = "agentfaehig"


def output(*args):
    return subprocess.check_output(args, text=True).strip()


def active(wrangler):
    data = json.loads(output(wrangler, "deployments", "status", "--name", NAME, "--json"))
    rows = data["versions"]
    if len(rows) != 1 or rows[0]["percentage"] != 100:
        raise ValueError("Keine eindeutige Version mit 100 % Traffic")
    return str(uuid.UUID(rows[0]["version_id"]))


def publish(wrangler, bundle):
    sha = output("git", "rev-parse", "HEAD")
    branch = output("git", "branch", "--show-current") or "detached HEAD"
    main = output("git", "ls-remote", "--exit-code", "origin", "refs/heads/main").split()[0]
    changes = output("git", "status", "--porcelain", "--untracked-files=all").splitlines()
    knowledge = json.loads(Path("src/knowledge/chunks.json").read_text())
    index_path = "deploy/agentfaehig-site/src/knowledge/chunks.json"
    baseline = json.loads(output("git", "show", "HEAD:" + index_path))
    if changes == ["M " + index_path] and dict(knowledge, built_at=None) == dict(baseline, built_at=None):
        local = "nur Build-Zeitstempel"
    else:
        local = f"{len(changes)} Git-Statuszeilen" if changes else "sauber"
    subject = output("git", "log", "-1", "--format=%s").replace("|", "/")[:140]
    assets = sorted(p for p in Path("public").rglob("*") if p.is_file())
    if not assets or not bundle.stat().st_size:
        raise ValueError("Build unvollständig")
    fingerprint = hashlib.sha256()
    for path in assets:
        fingerprint.update(str(path).encode() + b"\0" + hashlib.sha256(path.read_bytes()).digest())
    digest = hashlib.sha256(bundle.read_bytes()).hexdigest()
    before = active(wrangler)
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H-%M-%SZ")
    tag = sha[:10] + "-" + uuid.uuid4().hex[:12]
    folder = Path.home() / ".local/state/agentfaehig/deployments"
    folder.mkdir(parents=True, exist_ok=True)
    card = folder / f"{now}-{tag}.md"
    after = "ausstehend"

    def record(state):
        text = f"""# Agentfähig · {state}

[Website](https://www.xn--agentfhig-02a.de/) · {now} UTC · Worker {NAME}

| Stand | Wert |
|---|---|
| Letzter Commit | {subject} |
| Quellstand | `{branch}` · `{sha}` |
| GitHub main | `{main}` · {'gleicher Commit' if sha == main else 'ABWEICHEND'} |
| Arbeitskopie nach Build | {local} |
| Wissen | {len(knowledge['chunks'])} Einträge · {knowledge['built_at']} |
| Oberfläche | {len(assets)} Dateien |
| Vorher 100 % | `{before}` |
| Danach 100 % | `{after}` |
| Cloudflare-Tag | `{tag}` |

Tests, Build und Dry-Run bestanden. Der Build kann den Index-Zeitstempel ändern.
Bei lokalen Änderungen beschreibt der Commit nur die Basis.

- Worker SHA-256 im Dry-Run `{digest}`
- Asset-Fingerabdruck `{fingerprint.hexdigest()}`
"""
        tmp = card.with_suffix(".tmp")
        tmp.write_text(text, encoding="utf-8")
        tmp.replace(card)
        print(text, "Deploy-Karte:", card, flush=True)

    record("Vorbereitet · Veröffentlichung unbestätigt")
    stage = "Upload unbestätigt"
    try:
        subprocess.run([wrangler, "deploy", "--name", NAME, "--tag", tag], check=True)
        stage = "Upload erfolgt · Zuordnung offen"
        for delay in (1, 2, 4):
            time.sleep(delay)
            after = active(wrangler)
            if after != before:
                break
        if after == before:
            raise RuntimeError("Noch keine neue Version aktiv")
        version = json.loads(output(wrangler, "versions", "view", after, "--name", NAME, "--json"))
        if version["id"] != after or version["annotations"].get("workers/tag") != tag:
            raise RuntimeError("Aktive Version gehört nicht eindeutig zu diesem Lauf")
        stage = "Version aktiv · Live-Test ausstehend oder fehlgeschlagen"
        record(stage)
        subprocess.run(["bash", "verify-live.sh"], check=True)
        stage = "Live-Test bestanden · abschließende Zuordnung offen"
        if active(wrangler) != after:
            raise RuntimeError("Version während der Prüfung gewechselt")
    except BaseException:
        record(stage)
        raise
    record("Live geprüft · Basisfunktionen")


if __name__ == "__main__":
    if len(sys.argv) != 4 or sys.argv[3] != "--prod":
        sys.exit("Über deploy.sh aufrufen")
    publish(sys.argv[1], Path(sys.argv[2]))

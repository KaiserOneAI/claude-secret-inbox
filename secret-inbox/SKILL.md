---
name: secret-inbox
description: Receive an API key, token, password, or other secret from the user WITHOUT it being pasted into the chat. A tiny local browser form (127.0.0.1) writes the values to a local file that Claude reads, so the secret never appears in the transcript. Use whenever the user needs to hand over a credential.
---

# Secret Inbox — hand secrets to Claude without pasting them in chat

Pasting an API key or password into the chat puts it in the transcript (and any
logs/backups of it). This skill avoids that: the user types the value into a
small form served **only on `127.0.0.1`**, it is written to a local file with
owner-only permissions, and Claude reads it from disk. The value never travels
through the conversation, and the user never touches the terminal — Claude runs
the commands, the user just clicks Save.

Everything lives in one folder: `~/.config/claude-secret-inbox/`
- `request.json` — Claude writes this to say which keys it wants.
- `inbox.env` — the saved values (chmod 600). Claude reads then deletes it.
The server script is `server.mjs` next to this file (bundled with the skill —
nothing to download or install).

## How to use it (Claude follows these steps)

1. **Start the server if it isn't running** (idempotent — safe to run again).
   It runs on either `node` or `bun`, whichever is on PATH:
   ```bash
   RUNTIME="$(command -v node || command -v bun)"
   curl -s -m 2 -o /dev/null http://127.0.0.1:8765 \
     || ( "$RUNTIME" "$CLAUDE_SKILL_DIR/server.mjs" >/dev/null 2>&1 & )
   ```
   Replace `$CLAUDE_SKILL_DIR` with this skill's directory (the folder holding
   this SKILL.md). If neither `node` nor `bun` is found, tell the user to install
   one (or run the script manually). Port 8765 by default (override with the
   `SECRET_INBOX_PORT` env var).

2. **Request the keys** — write the exact env-var names you need:
   ```bash
   cat > ~/.config/claude-secret-inbox/request.json <<'JSON'
   {"title":"…what these are for…","note":"optional instructions","keys":["KEY_ONE","KEY_TWO"]}
   JSON
   ```
   The open page renders the fields within ~2.5s. Ask **all** the keys you need
   in ONE request — each save overwrites `inbox.env`.

3. **Tell the user**: open **http://127.0.0.1:8765**, paste or type the value(s),
   press **Save**. (Typing directly avoids the clipboard entirely.)

4. **Read and use the values** once saved:
   ```bash
   set -a; . ~/.config/claude-secret-inbox/inbox.env; set +a
   ```
   Now the variables are in the environment — use them (e.g. write to a real
   config/secret store, call an API). Do **not** print the values back.

5. **Delete the file** as soon as you're done:
   ```bash
   rm -f ~/.config/claude-secret-inbox/inbox.env
   ```

## Rules
- Never echo, log, or repeat a secret value. If you must confirm receipt, print
  only a digest/length (e.g. `sha256sum` of the value), never the value.
- Verify the save landed (file exists / has the keys) **before** deleting it.
- The server binds to `127.0.0.1` only — it is not reachable from the network.

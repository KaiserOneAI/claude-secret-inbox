---
name: secret-inbox-1password
description: Receive an API key, token, password, or other secret from the user WITHOUT it being pasted into the chat, for users who keep secrets in 1Password. Prefers the 1Password CLI (`op`) with TouchID when the value is already in the vault; otherwise falls back to a tiny local browser form (127.0.0.1) that writes to a local file Claude reads. Either way the secret never appears in the transcript. Use whenever the user needs to hand over a credential. (For a vault-agnostic, form-only version, use the `secret-inbox` skill instead.)
---

# Secret Inbox + 1Password — hand secrets to Claude without pasting them in chat

Pasting an API key or password into the chat puts it in the transcript (and any
logs/backups of it). This skill avoids that with two paths, best-first:

- **A — 1Password (`op`)**: if the value is already in the user's 1Password
  vault, read it straight from there. It stays encrypted, is unlocked with
  TouchID, and never touches a file, the clipboard, or the chat.
- **B — Secret Inbox form**: a small page served only on `127.0.0.1` where the
  user types the value; it's written to a local file (owner-only) that Claude
  reads then deletes. For secrets not (yet) in the vault. Still never enters chat.

The user never touches the terminal in either path — Claude runs the commands;
the user just approves with TouchID (A) or clicks Save (B).

> This is the 1Password-aware variant. If you don't use a password manager, the
> plain `secret-inbox` skill (form only) is simpler.

## Step 0 — pick the path

Check whether the 1Password CLI is available and unlocked:
```bash
command -v op >/dev/null && op whoami >/dev/null 2>&1 && echo OP_READY || echo NO_OP
```
- `OP_READY` → ask the user briefly: *"Is this value already in your 1Password,
  or should I open the Secret Inbox form for you to type it in?"* Use **A** if
  they say it's in 1Password, otherwise **B**.
- `NO_OP` → go straight to **B** (don't mention 1Password).

## A — 1Password CLI (`op`)

1. Ask the user for the **secret reference** — a path, not the secret itself. In
   the 1Password app they can right-click the field → *Copy Secret Reference* to
   get something like `op://Private/Stripe/api_key`. Pasting that reference in
   chat is safe (it reveals nothing).
2. Read the value into the environment and use it in the SAME command, so it is
   never stored — a TouchID prompt appears:
   ```bash
   MY_SECRET="$(op read 'op://Private/Stripe/api_key')" some-tool-that-needs-it
   ```
   For a whole set of values, an `op run` template also works.
3. Never echo, log, or write the value to a file. Done — nothing to clean up.

## B — Secret Inbox form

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
   Now the variables are in the environment — use them. Do **not** print them back.

5. **Delete the file** as soon as you're done:
   ```bash
   rm -f ~/.config/claude-secret-inbox/inbox.env
   ```

## Rules
- Never echo, log, or repeat a secret value. If you must confirm receipt, print
  only a digest/length (e.g. `sha256sum` of the value), never the value.
- In path B, verify the save landed (file exists / has the keys) **before**
  deleting it.
- The form server binds to `127.0.0.1` only — it is not reachable from the network.

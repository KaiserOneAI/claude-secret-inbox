# Secret Inbox — a Claude Code skill

Hand API keys, tokens or passwords to Claude Code **without pasting them into the
chat** — and without touching the terminal yourself. A tiny form runs locally
(127.0.0.1), you type the value, it's written to a local owner-only file that
Claude reads then deletes. The value never appears in the conversation.

No app to install, no signing warnings — it's just a folder Claude Code reads.
Works with any secret, and needs no password manager.

> Already keep your secrets in 1Password? There's a variant that reads them
> straight from the vault with `op` + TouchID (falling back to this form):
> **secret-inbox-1password**.

## Install (per person, ~10 seconds)
Drop the `secret-inbox` folder into your Claude Code skills directory:

- **Just you (all your projects):** `~/.claude/skills/secret-inbox/`
- **A specific project / your team via git:** `<repo>/.claude/skills/secret-inbox/`
  (commit it, and everyone who clones the repo gets it)

Then start a new Claude Code session. Ask Claude something like
*"I need to give you an API key"* and it will open the Secret Inbox for you.
Requires `node` or `bun` on your PATH (most developer machines already have one)
— nothing else to install.

## What's inside
- `SKILL.md` — instructions Claude follows.
- `server.mjs` — the tiny local form server (runs on `node` or `bun`).
- `README.md` — this file.

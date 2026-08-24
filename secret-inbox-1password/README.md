# Secret Inbox + 1Password — a Claude Code skill

Hand API keys, tokens or passwords to Claude Code **without pasting them into the
chat** — and without touching the terminal yourself. This is the 1Password-aware
variant of Secret Inbox.

Two paths, best-first:
- **1Password** — if the value is already in your vault, Claude reads it with the
  1Password CLI (`op`); you approve with TouchID and it never hits a file,
  clipboard, or the chat. (Used automatically when `op` is installed and unlocked.)
- **Secret Inbox form** — otherwise, a tiny form runs locally (127.0.0.1); you
  type the value and it's written to a local owner-only file Claude reads then
  deletes. For secrets not yet in the vault.

Prefer the plain, vault-agnostic **secret-inbox** skill if you don't use a
password manager — it's the same form with none of the 1Password branching.

No app to install, no signing warnings — it's just a folder Claude Code reads.

## Install (per person, ~10 seconds)
Drop the `secret-inbox-1password` folder into your Claude Code skills directory:

- **Just you (all your projects):** `~/.claude/skills/secret-inbox-1password/`
- **A specific project / your team via git:** `<repo>/.claude/skills/secret-inbox-1password/`

Then start a new Claude Code session and ask Claude for a credential handoff.
The 1Password path needs the `op` CLI installed and unlocked; the form path needs
`node` or `bun` on your PATH (most developer machines have one). Nothing else.

## What's inside
- `SKILL.md` — instructions Claude follows (1Password first, form fallback).
- `server.mjs` — the tiny local form server (runs on `node` or `bun`).
- `README.md` — this file.

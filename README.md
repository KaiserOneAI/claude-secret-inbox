# Secret Inbox for Claude Code

Hand API keys, tokens and passwords to Claude Code **without pasting them into the
chat**, and without touching the terminal yourself.

Pasting a secret into the chat puts it in the transcript (and any logs or backups
of it), forever. Secret Inbox avoids that. A tiny form runs locally on your own
machine (`127.0.0.1`), you type the value, it is written to a local file that only
your user can read, Claude reads it and then deletes it. The value never appears
in the conversation.

No app to install and no signing warnings. It is just a small folder that Claude
Code reads, so you can inspect every line before you run it.

## Two variants

| Folder | What it does | For whom |
| --- | --- | --- |
| [`secret-inbox`](secret-inbox/) | Local form only. Vault-agnostic. | Everyone. The simplest, universal option. |
| [`secret-inbox-1password`](secret-inbox-1password/) | Reads from 1Password with `op` + TouchID when the value is already in your vault, otherwise falls back to the form. | People who keep secrets in 1Password. |

Pick one. If you are not sure, use `secret-inbox`.

## Install (about 10 seconds)

1. Download this repo (green **Code** button, then **Download ZIP**) or clone it.
2. Copy the folder you want (`secret-inbox` or `secret-inbox-1password`) into your
   Claude Code skills directory:
   - **macOS / Linux:** `~/.claude/skills/`
     (in Finder: press Cmd+Shift+G and paste `~/.claude/skills/`)
   - **Windows:** `%USERPROFILE%\.claude\skills\`
   If the `skills` folder does not exist, create it.
3. Start a new Claude Code session and ask for a credential handoff, for example
   *"I need to give you an API key"*. Claude opens the Secret Inbox for you.

Requires `node` or `bun` on your PATH (most developer machines already have one).
Nothing else to install.

## How it works

- Claude writes a small `request.json` naming the keys it needs, and the form
  shows exactly those fields.
- You type or paste the value and press **Save**.
- The value is written to `~/.config/claude-secret-inbox/inbox.env` with
  owner-only permissions (`chmod 600`).
- Claude reads it from that file, uses it, and deletes the file.
- The server binds to `127.0.0.1` only, so it is never reachable from the network.

## Honest security note

Secret Inbox is a convenience for development, not a password store. The value
lands briefly as a local file (readable only by your user) before it is deleted,
so it is not encrypted at rest the way a password manager is. It holds nothing
over time, so there is no collection of secrets to expose. For values that already
live in a vault, the `secret-inbox-1password` variant keeps them encrypted and
gated by TouchID. For production, use your real secret management.

## License

MIT. See [LICENSE](LICENSE).

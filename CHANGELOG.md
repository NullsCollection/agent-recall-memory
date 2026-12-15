# Changelog

## 0.1.0 (2026-12-15)

The first public release.

- **`memdb index`:** reads your past Claude Code sessions and stores each question with its answer. Skips sessions
  touched in the last 24 hours, carries on where it stopped if a run gets killed, and never stores tool output.
- **`memdb search`:** finds past work by meaning, across all your repos. `--json` for scripts.
- **`memdb add`:** saves one fact or decision by hand.
- **`memdb stats`:** what's stored, and a warning when indexing has stopped working.
- **`memdb eval`:** scores search against your own list of questions. `memdb reindex` re-embeds after a model change.
- **On npm as `agent-recall-memory`,** with builds for Windows, macOS and Linux (x64 and arm64).
- **Two Claude Code skills:** `recall-memory` and `remember-this`.
- **Secrets are taken out before anything is stored:** keys from Anthropic, OpenAI, OpenRouter, GitHub, GitLab, npm,
  Google, Stripe, AWS and Slack, bearer tokens, private keys, and database URLs with a password in them.
- **The database is readable only by you** on macOS and Linux.

If you ran memdb from source before 0.1.0: older builds missed the newer key formats (like `sk-ant-…` and `sk-proj-…`).
Run `memdb index --force` to clean the rows whose session files still exist.

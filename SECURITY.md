# Security

## Reporting a problem

Please don't open a public issue for a security problem. Report it privately instead:
**Security** tab → **Report a vulnerability** on
[the GitHub repo](https://github.com/NullsCollection/agent-recall-memory/security).

Say what you ran, what happened and what you expected. Use a made-up key in the example, never a real one.
This is a small project, so a fix may take a little while, but every report gets read.

## Supported versions

Only the newest release gets fixes. memdb is still `0.x`.

## What counts

memdb runs on your machine and talks only to your local Ollama. These are bugs worth reporting:

- A common key or token format that ends up in `~/.claude/memdb.sqlite` instead of `[REDACTED]`.
- Tool output (file contents, command results) getting stored. Only tool names should be.
- The database being readable by other users on the same machine.
- memdb talking to anything other than `localhost:11434`.

## Not a bug

- **Redaction is best effort.** It matches known key formats. A password typed as plain text ("the password is
  hunter2") looks like any other sentence and gets stored.
- **The AI sees search hits.** They go into your AI client's conversation, so its model reads them.
- **The database isn't encrypted.** It holds the same conversations as the session files in `~/.claude/projects`.

More in the [Privacy](README.md#privacy) section of the README.

# memdb

[![npm](https://img.shields.io/npm/v/agent-recall-memory)](https://www.npmjs.com/package/agent-recall-memory)
[![CI](https://github.com/NullsCollection/agent-recall-memory/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/NullsCollection/agent-recall-memory/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skills-blue)](skills)

> **Let your AI remember what you already figured out.** memdb indexes your past Claude Code sessions, so "how did we
> solve this before?" gets a real answer, even when the answer is in a different repo. It all runs on your machine.

> 🆕 **0.1.0:** the first public release. See the [changelog](CHANGELOG.md).

It's one small program, a SQLite file and a local [Ollama](https://ollama.com) model. No account, no cloud.

```
$ memdb search -- "how did we move the API into its own repo and keep the commits"

shop-api · turn · 2026-11-18 · 0.6722
  User: how should we split the api out of the monorepo without losing history?
  Assistant: Use git subtree split. It keeps the full history of the folder and does not rewrite the main repo, so existing clones keep working.
  Tools: Bash
```

The question and the answer use different words. memdb matches by meaning.

## How it works

```mermaid
flowchart TB
    you(["You: 'how did we split the monorepo last time?'"])
    claude["Claude Code"]
    sessions["Past sessions<br/>~/.claude/projects"]
    you --> claude

    subgraph memdb["memdb"]
        index["<b>index</b><br/>pairs questions with answers,<br/>takes out secrets"]
        add["<b>add</b><br/>saves one fact"]
        search["<b>search</b><br/>finds the closest matches"]
    end

    ollama["Ollama<br/>qwen3-embedding:0.6b"]
    db[("~/.claude/memdb.sqlite")]

    sessions -->|"at session start"| index
    claude -->|"remember-this skill"| add
    claude -->|"recall-memory skill"| search
    index --> db
    add --> db
    db --> search
    index -.-> ollama
    add -.-> ollama
    search -.-> ollama
    search -->|"top matches, with repo and date"| claude
```

1. **Index.** Each thing you asked is stored together with the reply and the *names* of the tools used. Tool output is
   never stored. Short replies like "ok" or "yes, do that" get the message before them too, so you keep the decision
   and not just the "ok".
2. **Embed.** Ollama turns each piece into a vector, on your machine.
3. **Search.** Your question becomes a vector too, and memdb returns the closest pieces. Each one shows its repo and date.

## Setup

You need Node 18+ and [Ollama](https://ollama.com) running.

**1. Get the model** (about 640 MB):

```sh
ollama pull qwen3-embedding:0.6b
```

**2. Install memdb:**

```sh
npm install -g agent-recall-memory
```

The package is called `agent-recall-memory`, the command is `memdb`. It has builds for Windows, macOS and Linux
(x64 and arm64). To build it yourself with Go instead, see [CONTRIBUTING.md](CONTRIBUTING.md).

**3. Index your history.** The first run can take a few minutes:

```sh
memdb index
memdb stats
```

**4. Add the skills to Claude Code** (use Git Bash on Windows):

```sh
mkdir -p ~/.claude/skills
cp -r "$(npm root -g)/agent-recall-memory/skills/"* ~/.claude/skills/
```

| Skill | When it runs |
|---|---|
| `recall-memory` | "remember when we…", "like last time", "did we already decide…" |
| `remember-this` | "remember this", "note this for later" |

**5. Keep it up to date.** Add this to `~/.claude/settings.json`. It indexes in the background at every session start,
and lets Claude search and save without asking each time:

```json
{
  "permissions": {
    "allow": ["Bash(memdb search:*)", "Bash(memdb add:*)"]
  },
  "hooks": {
    "SessionStart": [
      {
        "hooks": [
          { "type": "command", "command": "memdb index --quiet >/dev/null 2>&1 &" }
        ]
      }
    ]
  }
}
```

**On Windows**, use this `command` instead:

```json
"MSYS_NO_PATHCONV=1 cmd /c start /b memdb index --quiet >/dev/null 2>&1"
```

Keep the whole line. Without the first part Git Bash breaks `/c`, and without the last part the session waits for the
indexing to finish.

**Other AI tools** can search too, if they can run a shell command. Tell them in their instructions file to run
`memdb search --top-k 5 -- "<question>"`. Only Claude Code sessions get indexed.

## Commands

| Command | What it does |
|---|---|
| `memdb index` | Indexes new sessions. `--force` goes through all of them again |
| `memdb search -- <question>` | Finds the closest matches. `--top-k 5`, `--json` |
| `memdb add -- <text>` | Saves one fact or decision |
| `memdb stats` | Shows what's stored, and warns when indexing stopped working |
| `memdb reindex` | Re-embeds the stored text after a model change |
| `memdb eval` | Scores search against your own questions |
| `memdb version` | Prints the version |

Good to know:

- **Today's sessions aren't there yet.** Sessions touched in the last 24 hours are skipped, since they may still be going.
- **Run `memdb stats` now and then.** Claude Code deletes old sessions (after 30 days by default). Background indexing
  stays quiet when it fails, for example when Ollama isn't running, and `stats` is where you see it.
- **Indexing twice is safe.** It updates rows instead of adding copies, and skips what hasn't changed.
- **Hits from the repo you're in** get a small boost. Other repos still show up.

## Privacy

- **It runs on your machine.** memdb talks only to Ollama at `localhost:11434`. No telemetry, no account.
- **The AI sees search hits.** They go into your conversation, so your AI client sends them to its model. A hit can come
  from any repo you've worked in.
- **Secrets are replaced with `[REDACTED]` before anything is stored:** keys from Anthropic, OpenAI, OpenRouter, GitHub,
  GitLab, npm, Google, Stripe, AWS and Slack, bearer tokens, private keys, and database URLs with a password in them.
- **That's best effort, not a promise.** It knows key formats. A password typed as a normal word gets stored.
- **The database isn't encrypted.** On macOS and Linux only your user can read it. To wipe everything, delete
  `~/.claude/memdb.sqlite` and the `-wal` and `-shm` files next to it.

## Tuning

`memdb eval` tells you if a change made search better or worse. Copy `golden.example.txt` to `golden.txt`, fill in your
own `question ||| text the answer should contain` lines, and run it:

```sh
memdb eval
```

You get a hit or miss for each question, its rank, and a total. Then change one thing at a time (`--top-k`,
`--repo-boost`, `--query-prefix`) and run it again.

Pick the answers by browsing the store, not by searching it. Otherwise you only prove that search finds what it
already found.

On the author's own history (253 pieces across 21 repos) it finds **13 of 14**, at rank 1.8 on average. That's one
person's data and a small test, so check it on yours.

## Limits

- It's been used day to day on Windows. CI runs the tests on Linux, macOS and Windows.
- Resumed sessions can show up twice in the results.
- Sessions that ran inside a container aren't indexed, because their files aren't in your home folder.
- Search compares against every row, so it isn't built for millions of them.

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md) for the commands, the code layout and the rules.

## License

MIT. See [LICENSE](LICENSE).

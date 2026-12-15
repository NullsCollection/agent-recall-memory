# Contributing

Thanks for helping. Bug reports with the exact command and what it printed are the most useful thing.

## Setup

You need Go 1.25+. [Ollama](https://ollama.com) is only needed to run memdb for real, not for the tests.

```sh
git clone https://github.com/NullsCollection/agent-recall-memory.git
cd agent-recall-memory
go install ./...
```

## Commands

```sh
go test ./...   # all tests, about a second, no Ollama needed
go vet ./...
gofmt -l .      # should print nothing
```

The tests use a temp home folder, so they never touch your real `~/.claude/memdb.sqlite`.

## Where things are

- `main.go`: the commands, `eval`, `stats` and JSON output.
- `store.go`: the SQLite schema, saving and loading rows.
- `embed.go`: the Ollama client and ranking.
- `extract.go`: session files to stored text, and redaction.
- `skills/`: the two Claude Code skills.

## Rules

- **Four source files.** New work goes into the one it belongs to.
- **One dependency:** `modernc.org/sqlite`. It's pure Go, so memdb builds for every platform without a C compiler.
- **A new redaction pattern needs a test** that shows the secret is gone and the text around it is still there.
  Build the fake key at run time, like `TestRedactionTokenFormats` does, so no key-shaped text sits in the repo.
- **Changing the model, `repoBoost` or `queryPrefix`** needs `memdb eval` scores from before and after.
- **`index --quiet` fails silently on purpose.** It runs at every session start. `memdb stats` shows the error.
- **Reading another AI tool's history** is another function in `extract.go`, not a plugin system.

## Pull requests

Keep each one to one change, with a test that fails without it. Run the three commands above first.

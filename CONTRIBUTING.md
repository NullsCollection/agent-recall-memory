# Contributing

Thanks for helping. Bug reports with the exact command and what it printed are the most useful thing.

## Setup

You need Go 1.25+. [Ollama](https://ollama.com) is only needed to run memdb for real, not for the tests.

```sh
git clone https://github.com/NullsCollection/agent-recall-memory.git
cd agent-recall-memory
go install ./...
```

That puts `memdb` in `~/go/bin` (`%USERPROFILE%\go\bin` on Windows). If you also have the npm version, whichever folder
comes first on your PATH wins. `memdb version` says `dev` for a source build.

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
- `npm/`: the npm package. `memdb.js` starts the right build, `build.mjs` makes all six.

## Rules

- **Four source files.** New work goes into the one it belongs to.
- **One dependency:** `modernc.org/sqlite`. It's pure Go, so memdb builds for every platform without a C compiler.
- **A new redaction pattern needs a test** that shows the secret is gone and the text around it is still there.
  Build the fake key at run time, like `TestRedactionTokenFormats` does, so no key-shaped text sits in the repo.
- **Changing the model, `repoBoost` or `queryPrefix`** needs `memdb eval` scores from before and after.
- **`index --quiet` fails silently on purpose.** It runs at every session start. `memdb stats` shows the error.
- **Reading another AI tool's history** is another function in `extract.go`, not a plugin system.

## Releasing

Don't run `npm publish` from this folder on Windows. Windows has no executable flag, so the package wouldn't start on
macOS or Linux. CI builds the package and installs it on all three systems. Publish that file:

1. Set the version in `package.json` and the date in `CHANGELOG.md`, then push to `main`.
2. When CI is green, download the package and publish it:

   ```sh
   gh run download --name npm-package
   npm publish agent-recall-memory-<version>.tgz
   ```

3. Tag it: `git tag v<version>` and `git push origin v<version>`.

## Pull requests

Keep each one to one change, with a test that fails without it. Run the three commands above first.

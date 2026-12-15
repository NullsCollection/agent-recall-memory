#!/usr/bin/env node
// Runs the memdb build for this computer. All the real work is in the Go program.
"use strict";

const { spawnSync } = require("node:child_process");
const path = require("node:path");

const ext = process.platform === "win32" ? ".exe" : "";
const bin = path.join(__dirname, "bin", `memdb-${process.platform}-${process.arch}${ext}`);

const res = spawnSync(bin, process.argv.slice(2), { stdio: "inherit" });
if (res.error) {
  const why =
    res.error.code === "ENOENT"
      ? `there is no build for ${process.platform} ${process.arch}`
      : res.error.message;
  console.error(`memdb: can't start: ${why}`);
  process.exit(1);
}
// status is null when a signal ended it (Ctrl+C).
process.exit(res.status ?? 1);

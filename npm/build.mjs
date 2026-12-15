// Builds memdb for every platform into npm/bin, plus the license texts of what gets compiled in.
// Runs by itself on `npm pack`. Needs Go.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "npm", "bin");
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

// Node's platform and arch names (used in the file names) and Go's.
const targets = [
  ["linux", "x64", "linux", "amd64"],
  ["linux", "arm64", "linux", "arm64"],
  ["darwin", "x64", "darwin", "amd64"],
  ["darwin", "arm64", "darwin", "arm64"],
  ["win32", "x64", "windows", "amd64"],
  ["win32", "arm64", "windows", "arm64"],
];

const go = (args, env = {}) =>
  execFileSync("go", args, { cwd: root, encoding: "utf8", env: { ...process.env, CGO_ENABLED: "0", ...env } });

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const modules = new Map();
for (const [platform, arch, GOOS, GOARCH] of targets) {
  const name = `memdb-${platform}-${arch}${platform === "win32" ? ".exe" : ""}`;
  console.error(`building ${name}`);
  go(["build", "-trimpath", "-ldflags", `-s -w -X main.version=${version}`, "-o", join(out, name), "."], { GOOS, GOARCH });

  const deps = go(["list", "-deps", "-f", "{{with .Module}}{{if not .Main}}{{.Path}} {{.Version}}\t{{.Dir}}{{end}}{{end}}", "."], { GOOS, GOARCH });
  for (const line of deps.split("\n").filter(Boolean)) {
    const [id, dir] = line.trim().split("\t");
    modules.set(id, dir);
  }
}
modules.set("Go standard library", go(["env", "GOROOT"]).trim());

const texts = [...modules].sort().map(([id, dir]) => {
  const files = readdirSync(dir).filter((f) => /^(licen[sc]e|copying|notice)/i.test(f));
  if (files.length === 0) throw new Error(`no license file for ${id} in ${dir}`);
  return [`==== ${id} ====`, ...files.map((f) => readFileSync(join(dir, f), "utf8").trim())].join("\n\n");
});
writeFileSync(join(out, "THIRD_PARTY_LICENSES.txt"), texts.join("\n\n\n") + "\n");

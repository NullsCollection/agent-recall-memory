// `npm publish` from Windows would break memdb on macOS and Linux: Windows has no executable bit, so the
// builds arrive there as plain files. Publish the tarball that CI makes instead (see CONTRIBUTING.md).
if (process.platform === "win32") {
  console.error("Don't publish from this folder on Windows. Publish the tarball from CI, see CONTRIBUTING.md.");
  process.exit(1);
}

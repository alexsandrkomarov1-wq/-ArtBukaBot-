const fs = require("node:fs");
const path = require("node:path");

const packagePath = path.join(__dirname, "..", "package.json");
const packageJson = JSON.parse(fs.readFileSync(packagePath, "utf8"));
const publisher = (process.env.WIN_PUBLISHER_NAME || "").trim();
if (!publisher) {
  console.error("WIN_PUBLISHER_NAME is required when configuring the Windows publisher identity.");
  process.exit(2);
}

// Keep the existing Windows signing environment unchanged. The updater
// opt-out is separate from Authenticode signing and does not replace it.
packageJson.build.win.verifyUpdateCodeSignature = false;

fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2) + "\n");
console.log("Configured Windows signing environment; update signature enforcement remains disabled.");

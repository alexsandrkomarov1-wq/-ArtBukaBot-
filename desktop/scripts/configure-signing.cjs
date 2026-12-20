const fs = require("node:fs");
const path = require("node:path");

const packagePath = path.join(__dirname, "..", "package.json");
const packageJson = JSON.parse(fs.readFileSync(packagePath, "utf8"));
const publisher = (process.env.WIN_PUBLISHER_NAME || "").trim();
if (!publisher) {
  console.error("WIN_PUBLISHER_NAME is required when configuring the Windows publisher identity.");
  process.exit(2);
}

// Keep the configured publisher metadata for signed builds, but do not
// enable electron-updater Authenticode enforcement. KOMAROVA_CORE's unified
// identity supplements Windows security and must not replace its signing
// or certificate mechanisms.
packageJson.build.win.publisherName = [publisher];
packageJson.build.win.verifyUpdateCodeSignature = false;

fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2) + "\n");
console.log("Configured Windows publisher metadata; update signature enforcement remains disabled.");

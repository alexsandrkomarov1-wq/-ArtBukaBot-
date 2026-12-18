const fs = require("node:fs");
const path = require("node:path");

const packagePath = path.join(__dirname, "..", "package.json");
const packageJson = JSON.parse(fs.readFileSync(packagePath, "utf8"));
const publisher = (process.env.WIN_PUBLISHER_NAME || "").trim();
if (!publisher) {
  console.error("WIN_PUBLISHER_NAME is required. Refusing to build an updater without a pinned Authenticode publisher.");
  process.exit(2);
}
if (!Array.isArray(packageJson.build.win.publisherName)) packageJson.build.win.publisherName = [publisher];
else packageJson.build.win.publisherName = [publisher];
packageJson.build.win.verifyUpdateCodeSignature = true;
fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2) + "\n");
console.log("Pinned Authenticode publisher for update verification:", publisher);

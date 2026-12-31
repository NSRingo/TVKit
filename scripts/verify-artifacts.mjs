import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";

const mode = process.argv[2];
assert.ok(["dev", "release"].includes(mode), "Usage: npm run verify:artifacts -- dev|release");
const suffix = mode === "dev" ? ".dev" : "";
const files = [`dist/request${suffix}.bundle.js`, `dist/response${suffix}.bundle.js`, `dist/config${suffix}.bundle.js`, ...["sgmodule", "lpx", "snippet", "stoverride", "srmodule", "yaml"].map(extension => `dist/iRingo.TVKit${suffix}.${extension}`)];
files.push("dist/iRingo.TVKit.PreferencePanes.json");
if (mode === "dev") files.push("dist/response.lumen.dev.bundle.js");
else files.push("dist/boxjs.settings.json", ...["sgmodule", "lpx", "srmodule", "stoverride", "yaml"].map(extension => `dist/iRingo.TVKit.Rewrite.${extension}`));

assert.deepEqual(readdirSync("dist").sort(), files.map(file => file.slice(5)).sort());
for (const file of files) {
	assert.ok(statSync(file).size > 0, `Empty artifact: ${file}`);
	const source = readFileSync(file, "utf8");
	assert.doesNotMatch(source, /\{\{[@#]|NSRingo\/(MapKit|WeatherKit)|uts-api-itunes/, file);
	if (file.endsWith(".bundle.js")) assert.doesNotMatch(source, /^import\s/m, `Unbundled dependency in ${file}`);
	else if (!file.endsWith(".json") && !file.includes(".Rewrite.")) {
		assert.equal(source.split("\n")[0].includes(" β"), mode === "dev", file);
		assert.ok(source.includes("https://nsringo.github.io/preferences/"), file);
		assert.doesNotMatch(source, /\/preferences\/\.beta/, file);
		const prefix = mode === "dev" ? "https://gist.githubusercontent.com/VirgilClyne/fa7b08c6994b555b82b6d22df89f8a31/raw/" : `https://github.com/NSRingo/TVKit/releases/download/v${process.env.BUILD_VERSION}/`;
		const config = /\.(stoverride|srmodule)$/.test(file) ? `config${suffix}.bundle.js` : "iRingo.TVKit.PreferencePanes.json";
		assert.ok(source.includes(prefix + config), `Wrong configuration source in ${file}`);
		assert.ok(source.includes(`request${suffix}.bundle.js`), `Wrong request bundle in ${file}`);
		assert.ok(source.includes(`response${suffix}.bundle.js`), `Wrong response bundle in ${file}`);
	}
	if (file.endsWith(".json")) JSON.parse(source);
	if (file.includes(".Rewrite.")) {
		const normalize = text => text.replace(/^#!date.*\n|^date:.*\n/gm, "");
		assert.equal(normalize(source), normalize(readFileSync(file.replace("dist/", "modules/"), "utf8")), `Rewrite module is out of sync: ${file}`);
	}
}
if (mode === "dev")
	for (const extension of ["sgmodule", "lpx", "snippet"]) {
		const file = `dist/iRingo.TVKit.dev.${extension}`;
		const source = readFileSync(file, "utf8");
		assert.match(source, /X-PreferencePanes-Version[^\n]*dev\.[0-9a-f]{7}/, file);
		assert.doesNotMatch(source, /X-PreferencePanes-Version[^\n]*undefined/, file);
	}
console.log(`Verified ${files.length} ${mode} artifacts`);

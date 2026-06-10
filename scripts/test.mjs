import fs from "node:fs";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { validateBoardBundle } from "./board-validation.mjs";

const root = new URL("..", import.meta.url);
const read = relativePath => fs.readFileSync(new URL(relativePath, root), "utf8");

execFileSync("node", ["scripts/build.mjs"], { cwd: root.pathname, stdio: "inherit" });

for (const file of ["src/data/starters.js", "src/app/app.js"]) {
  execFileSync("node", ["--check", file], { cwd: root.pathname, stdio: "inherit" });
}

const html = read("dist/pipeflow.html");
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(match => match[1]);
if (scripts.length !== 2) {
  throw new Error(`Expected 2 inline scripts in built HTML, found ${scripts.length}.`);
}
scripts.forEach((script, index) => {
  const tempPath = `/tmp/pipeflow-inline-${index}.js`;
  fs.writeFileSync(tempPath, script);
  execFileSync("node", ["--check", tempPath], { stdio: "inherit" });
});

const context = { window: {} };
vm.runInNewContext(read("src/data/starters.js"), context);
const starters = context.window.WHITEBOARD_STARTERS || {};
const starterKeys = Object.keys(starters);
if (starterKeys.length !== 5) {
  throw new Error(`Expected 5 starter boards, found ${starterKeys.length}.`);
}

for (const [key, starter] of Object.entries(starters)) {
  validateBoardBundle(key, starter.board);
}

const examplesUrl = new URL("examples/", root);
for (const file of fs.readdirSync(examplesUrl).filter(file => file.endsWith(".json"))) {
  validateBoardBundle(`examples/${file}`, JSON.parse(read(`examples/${file}`)));
}

console.log("PipeFlow tests passed.");

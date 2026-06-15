import fs from "node:fs";
import vm from "node:vm";
import { execFileSync } from "node:child_process";

const root = new URL("..", import.meta.url);
const read = relativePath => fs.readFileSync(new URL(relativePath, root), "utf8");
const publicExampleFiles = [
  "ai-saas-daily-analytics-platform.json",
  "b2b-saas-daily-elt.json",
  "cdc-postgres-snowflake.json",
  "partner-file-ingest-quarantine.json"
];

execFileSync("node", ["scripts/generate-examples.mjs"], { cwd: root.pathname, stdio: "inherit" });
execFileSync("node", ["scripts/build.mjs"], { cwd: root.pathname, stdio: "inherit" });

for (const file of ["src/data/validation.js", "src/data/interview-templates.js", "src/data/starters.js", "src/app/app.js"]) {
  execFileSync("node", ["--check", file], { cwd: root.pathname, stdio: "inherit" });
}

const html = read("dist/pipeflow.html");
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(match => match[1]);
if (scripts.length !== 4) {
  throw new Error(`Expected 4 inline scripts in built HTML, found ${scripts.length}.`);
}
for (const id of ["pipeflow-validation-script", "pipeflow-templates-script", "pipeflow-starters-script", "pipeflow-app-script"]) {
  if (!html.includes(`id="${id}"`)) {
    throw new Error(`Built HTML missing ${id}.`);
  }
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

const templateContext = { window: {} };
vm.runInNewContext(read("src/data/interview-templates.js"), templateContext);
const templates = templateContext.window.PIPEFLOW_INTERVIEW_TEMPLATES || {};
const templateKeys = Object.keys(templates);
if (templateKeys.length !== 5) {
  throw new Error(`Expected 5 interview templates, found ${templateKeys.length}.`);
}

const { validateBoardBundle } = await import("./board-validation.mjs");

function expectValidationError(label, board, pattern) {
  try {
    validateBoardBundle(label, board);
  } catch (error) {
    if (pattern && !pattern.test(error.message)) {
      throw new Error(`${label} failed with unexpected message: ${error.message}`);
    }
    return;
  }
  throw new Error(`${label} should have failed validation.`);
}

validateBoardBundle("fixture:sparse-label-priority", {
  schemaVersion: 2,
  title: "Sparse label priority fixture",
  nodes: [
    { id: "src", label: "Source", type: "source", x: 40, y: 80 },
    { id: "dst", label: "Destination", type: "table", x: 320, y: 80 }
  ],
  edges: [
    { id: "e1", from: "src", to: "dst", label: "critical handoff", kind: "flow", labelPriority: "important" }
  ],
  relationships: [],
  boards: {}
});

expectValidationError("fixture:invalid-label-priority", {
  schemaVersion: 2,
  title: "Invalid label priority fixture",
  nodes: [
    { id: "src", label: "Source", type: "source", x: 40, y: 80 },
    { id: "dst", label: "Destination", type: "table", x: 320, y: 80 }
  ],
  edges: [
    { id: "e1", from: "src", to: "dst", kind: "flow", labelPriority: "always" }
  ],
  relationships: [],
  boards: {}
}, /labelPriority/);

expectValidationError("fixture:missing-edge-node", {
  schemaVersion: 2,
  title: "Missing edge node fixture",
  nodes: [
    { id: "src", label: "Source", type: "source", x: 40, y: 80 }
  ],
  edges: [
    { id: "e1", from: "src", to: "missing", kind: "flow" }
  ],
  relationships: [],
  boards: {}
}, /missing node/);

expectValidationError("fixture:orphan-detail-board", {
  schemaVersion: 2,
  title: "Orphan detail board fixture",
  nodes: [
    { id: "src", label: "Source", type: "source", x: 40, y: 80 }
  ],
  edges: [],
  relationships: [],
  boards: {
    ghost: { title: "Ghost", nodes: [], edges: [], relationships: [] }
  }
}, /detail board ghost/);

for (const [key, starter] of Object.entries(starters)) {
  validateBoardBundle(key, starter.board);
}

for (const [id, template] of Object.entries(templates)) {
  validateBoardBundle(`template:${id}`, template.board);
}

const examplesUrl = new URL("examples/", root);
const exampleJsonFiles = fs.readdirSync(examplesUrl).filter(file => file.endsWith(".json")).sort();
const unexpectedExamples = exampleJsonFiles.filter(file => !publicExampleFiles.includes(file));
const missingExamples = publicExampleFiles.filter(file => !exampleJsonFiles.includes(file));
if (unexpectedExamples.length || missingExamples.length) {
  throw new Error(`Public examples mismatch. Unexpected: ${unexpectedExamples.join(", ") || "none"}. Missing: ${missingExamples.join(", ") || "none"}.`);
}
for (const file of publicExampleFiles) {
  validateBoardBundle(`examples/${file}`, JSON.parse(read(`examples/${file}`)));
}

if (!html.includes('data-theme="campus-paper"')) {
  throw new Error("Built HTML missing default campus-paper theme.");
}

if (!read("src/app/app.js").includes("function toCompactBoardJson()")) {
  throw new Error("App missing compact AI handoff serializer.");
}

if (!read("docs/data-model.md").includes("labelPriority")) {
  throw new Error("Public data model docs missing labelPriority guidance.");
}

const portableFixtureJson = JSON.stringify(starters[starterKeys[0]].board, null, 2);
const portableHtml = buildPortableFixture(html, portableFixtureJson);
if (portableHtml.includes('id="pipeflow-starters-script"') || portableHtml.includes("window.WHITEBOARD_STARTERS = {")) {
  throw new Error("Portable HTML fixture still contains starter board data.");
}
if (!portableHtml.includes('data-pipeflow-portable="true"')) {
  throw new Error("Portable HTML fixture missing portable mode marker.");
}
const embeddedMatch = portableHtml.match(/<script id="pipeflow-embedded-board" type="application\/json">([\s\S]*?)<\/script>/);
if (!embeddedMatch) {
  throw new Error("Portable HTML fixture missing embedded board JSON.");
}
const embeddedBoard = JSON.parse(embeddedMatch[1].replace(/<\\\/script/gi, "</script"));
if (JSON.stringify(embeddedBoard, null, 2) !== portableFixtureJson) {
  throw new Error("Portable embedded board JSON does not match sidecar JSON.");
}

console.log("PipeFlow tests passed.");

function buildPortableFixture(sourceHtml, boardJson) {
  const withoutStarters = sourceHtml.replace(/\s*<script id="pipeflow-starters-script">[\s\S]*?<\/script>/, "");
  const embedded = `  <script id="pipeflow-embedded-board" type="application/json">\n${escapeEmbeddedJson(boardJson)}\n  </script>\n`;
  return withoutStarters
    .replace(/<html([^>]*)>/, '<html$1 data-pipeflow-portable="true">')
    .replace("  <script id=\"pipeflow-app-script\">", `${embedded}  <script id="pipeflow-app-script">`);
}

function escapeEmbeddedJson(text) {
  return String(text).replace(/<\/script/gi, "<\\/script");
}

import fs from "node:fs";
import vm from "node:vm";
import { execFileSync } from "node:child_process";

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
if (starterKeys.length !== 4) {
  throw new Error(`Expected 4 starter boards, found ${starterKeys.length}.`);
}

for (const [key, starter] of Object.entries(starters)) {
  validateBoard(key, starter.board);
}

console.log("PipeFlow tests passed.");

function validateBoard(key, board) {
  if (!board || !Array.isArray(board.nodes) || !Array.isArray(board.edges)) {
    throw new Error(`${key} must include nodes and edges arrays.`);
  }
  const ids = new Set(board.nodes.map(node => node.id));
  const badEdges = board.edges.filter(edge => !ids.has(edge.from) || !ids.has(edge.to));
  if (badEdges.length) {
    throw new Error(`${key} has ${badEdges.length} edge(s) pointing at missing nodes.`);
  }
  const boards = board.boards || {};
  const badPromotions = board.nodes.filter(node => {
    const details = node.details || {};
    if (!details.promotedFromArea) return false;
    return !boards[details.promotedFromArea]?.nodes?.some(detailNode => detailNode.id === details.promotedFromNode);
  });
  if (badPromotions.length) {
    throw new Error(`${key} has ${badPromotions.length} invalid promoted overview node(s).`);
  }
  for (const [areaId, detailBoard] of Object.entries(boards)) {
    if (areaId === "__overview__") continue;
    validateBoard(`${key}:${areaId}`, detailBoard);
  }
}

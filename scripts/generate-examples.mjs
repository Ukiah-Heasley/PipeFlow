import { execFileSync } from "node:child_process";

const root = new URL("..", import.meta.url).pathname;
const generators = [
  "scripts/generate-etl-lakehouse-board.mjs",
  "scripts/generate-interview-pipeline-boards.mjs",
  "scripts/generate-interview-prep-boards.mjs",
  "scripts/generate-ai-saas-daily-analytics-board.mjs"
];

for (const script of generators) {
  console.log(`Running ${script}…`);
  execFileSync("node", [script], { cwd: root, stdio: "inherit" });
}

console.log("All example generators finished.");

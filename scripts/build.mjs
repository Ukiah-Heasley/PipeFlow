import fs from "node:fs";
import path from "node:path";

const root = new URL("..", import.meta.url);
const read = relativePath => fs.readFileSync(new URL(relativePath, root), "utf8");
const write = (relativePath, content) => {
  const target = new URL(relativePath, root);
  fs.mkdirSync(path.dirname(target.pathname), { recursive: true });
  if (fs.existsSync(target) && fs.readFileSync(target, "utf8") === content) {
    return false;
  }
  const tempTarget = new URL(`${relativePath}.${process.pid}.${Date.now()}.tmp`, root);
  try {
    fs.writeFileSync(tempTarget, content);
    fs.renameSync(tempTarget, target);
  } catch (error) {
    if (fs.existsSync(tempTarget)) fs.unlinkSync(tempTarget);
    throw error;
  }
  return true;
};

const template = read("src/index.template.html");
const styles = `${read("src/styles/app.css").trimEnd()}\n\n${read("src/styles/canvas-v3.css").trimEnd()}\n\n${read("src/styles/themes.css").trimEnd()}`;
const validation = read("src/data/validation.js").trimEnd().replace(/<\/script/gi, "<\\/script");
const templates = read("src/data/interview-templates.js").trimEnd().replace(/<\/script/gi, "<\\/script");
const starters = read("src/data/starters.js").trimEnd().replace(/<\/script/gi, "<\\/script");
const app = read("src/app/app.js").trimEnd().replace(/<\/script/gi, "<\\/script");

const html = template
  .replace("  <!-- PIPEFLOW_STYLES -->", `  <style>\n${indent(styles, 4)}\n  </style>`)
  .replace("  <!-- PIPEFLOW_VALIDATION -->", `  <script id="pipeflow-validation-script">\n${indent(validation, 4)}\n  </script>`)
  .replace("  <!-- PIPEFLOW_TEMPLATES -->", `  <script id="pipeflow-templates-script">\n${indent(templates, 4)}\n  </script>`)
  .replace("  <!-- PIPEFLOW_STARTERS -->", `  <script id="pipeflow-starters-script">\n${indent(starters, 4)}\n  </script>`)
  .replace("  <!-- PIPEFLOW_APP -->", `  <script id="pipeflow-app-script">\n${indent(app, 4)}\n  </script>`)
  .replace(/[ \t]+$/gm, "");

const changed = write("dist/pipeflow.html", html);
console.log(`${changed ? "Built" : "Unchanged"} dist/pipeflow.html (${Buffer.byteLength(html).toLocaleString()} bytes)`);

function indent(text, spaces) {
  const pad = " ".repeat(spaces);
  return text.split("\n").map(line => `${pad}${line}`).join("\n");
}

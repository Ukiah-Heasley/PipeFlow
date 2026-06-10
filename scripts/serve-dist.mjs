import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const distRoot = new URL("../dist/", import.meta.url).pathname;
const samplesRoot = new URL("../samples/", import.meta.url).pathname;
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 4173);

if (!fs.existsSync(path.join(distRoot, "pipeflow.html"))) {
  throw new Error("dist/pipeflow.html is missing. Run npm run build first.");
}

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

const server = http.createServer((request, response) => {
  const url = new URL(request.url || "/", `http://${host}:${port}`);
  let pathname = url.pathname === "/" ? "/pipeflow.html" : url.pathname;
  const normalized = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const fromSamples = normalized.startsWith("/samples/");
  const root = fromSamples ? samplesRoot : distRoot;
  const relative = fromSamples ? normalized.slice("/samples/".length) : normalized.replace(/^\//, "");
  const filePath = path.join(root, relative);

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  const tryRead = target => {
    fs.readFile(target, (error, content) => {
      if (error) {
        if (error.code === "EISDIR") {
          tryRead(path.join(target, "index.html"));
          return;
        }
        if (error.code === "ENOENT" && !target.endsWith("index.html")) {
          tryRead(`${target}${path.extname(target) ? "" : "/index.html"}`);
          return;
        }
        response.writeHead(404);
        response.end("Not found");
        return;
      }
      respond(target, content);
    });
  };

  const respond = (target, content) => {
    response.writeHead(200, {
      "content-type": contentTypes[path.extname(target)] || "application/octet-stream",
      "cache-control": "no-store"
    });
    response.end(content);
  };

  tryRead(filePath);
});

server.listen(port, host, () => {
  console.log(`PipeFlow running at http://${host}:${port}/pipeflow.html`);
  console.log(`Theme previews at http://${host}:${port}/samples/themes/`);
});

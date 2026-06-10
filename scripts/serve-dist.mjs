import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const root = new URL("../dist/", import.meta.url).pathname;
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 4173);

if (!fs.existsSync(path.join(root, "pipeflow.html"))) {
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
  const pathname = url.pathname === "/" ? "/pipeflow.html" : url.pathname;
  const normalized = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(root, normalized);

  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }
    response.writeHead(200, {
      "content-type": contentTypes[path.extname(filePath)] || "application/octet-stream",
      "cache-control": "no-store"
    });
    response.end(content);
  });
});

server.listen(port, host, () => {
  console.log(`PipeFlow running at http://${host}:${port}/pipeflow.html`);
});

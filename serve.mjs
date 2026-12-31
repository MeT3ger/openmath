import "./build.mjs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const types = {
  js: "text/javascript",
  css: "text/css",
  svg: "image/svg+xml",
  html: "text/html",
  woff2: "font/woff2",
};
createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  try {
    if (!/^\/(fonts\/)?[\w.-]*$/.test(path)) throw Error();
    const name = path === "/" ? "/index.html" : path;
    const body = await readFile("dist" + name);
    res.setHeader(
      "Content-Type",
      (types[name.split(".").pop()] || "text/plain") + "; charset=utf-8",
    );
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(4173, "127.0.0.1");

import cluster from "cluster";
import os from "os";
import http from "http";
import { db } from "./db.js";

const PORT = 4000;
const CPUs = os.cpus().length;

if (cluster.isPrimary) {
  const workers: any[] = [];

  for (let i = 0; i < CPUs - 1; i++) {
    const worker = cluster.fork({ PORT: PORT + i + 1 });

    worker.on("message", (msg: any) => {
      const { id, payload } = msg;

      let result;

      switch (payload.action) {
        case "getAll":
          result = db.getAll();
          break;
        case "get":
          result = db.get(payload.id);
          break;
        case "create":
          result = db.create(payload.data);
          break;
        case "update":
          result = db.update(payload.id, payload.data);
          break;
        case "delete":
          result = db.delete(payload.id);
          break;
      }

      worker.send({ id, result });
    });

    workers.push(PORT + i + 1);
  }

  let current = 0;

  const server = http.createServer((req, res) => {
    const port = workers[current];
    current = (current + 1) % workers.length;

    const proxy = http.request(
      {
        hostname: "localhost",
        port,
        path: req.url,
        method: req.method,
        headers: req.headers,
      },
      (pRes) => {
        res.writeHead(pRes.statusCode || 500, pRes.headers);
        pRes.pipe(res);
      },
    );

    req.pipe(proxy);
  });

  server.listen(PORT, () => {
    console.log(`LB running on ${PORT}`);
  });
} else {
  import("./server.js").catch((err) => {
    console.error("Failed to start worker server:", err);
    process.exit(1);
  });
}

import cluster from "cluster";
import { db } from "./db.js";

const pendingResponses = new Map<string, (value: any) => void>();

if (cluster.isWorker) {
  process.on("message", (msg: any) => {
    if (!msg || !msg.id) return;
    const resolver = pendingResponses.get(msg.id);
    if (resolver) {
      pendingResponses.delete(msg.id);
      resolver(msg.result);
    }
  });
}

function handleLocal(payload: any) {
  switch (payload?.action) {
    case "getAll":
      return db.getAll();
    case "get":
      return db.get(payload.id);
    case "create":
      return db.create(payload.data);
    case "update":
      return db.update(payload.id, payload.data);
    case "delete":
      return db.delete(payload.id);
    default:
      throw new Error(`Unknown action: ${payload?.action}`);
  }
}

export function sendToPrimary(payload: any): Promise<any> {
  const send = process.send;
  if (!cluster.isWorker || !send) {
    return Promise.resolve(handleLocal(payload));
  }

  return new Promise((resolve, reject) => {
    const id = Math.random().toString();

    pendingResponses.set(id, resolve);
    send({ id, payload });

    // safety timeout to avoid never-resolving promise
    setTimeout(() => {
      if (pendingResponses.delete(id)) {
        reject(new Error("Primary process did not respond in time"));
      }
    }, 5000);
  });
}

import Fastify from "fastify";
import { routes } from "./routes.js";

export function buildApp() {
  const app = Fastify({ logger: true });

  app.register(routes);

  app.setNotFoundHandler((_, reply) => {
    reply.code(404).send({ message: "Route not found" });
  });

  app.setErrorHandler((err, _, reply) => {
    console.error(err);
    reply.code(500).send({ message: "Internal Server Error" });
  });

  return app;
}

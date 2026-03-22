import type { FastifyInstance } from "fastify";
import { productSchema, uuidSchema } from "./schema.js";
import { sendToPrimary } from "./ipc.js";

export async function routes(app: FastifyInstance) {
  app.get("/api/products", async (_, reply) => {
    const data = await sendToPrimary({ action: "getAll" });
    return reply.code(200).send(data);
  });

  app.get("/api/products/:id", async (req, reply) => {
    const { id } = req.params as any;

    if (!uuidSchema.safeParse(id).success) {
      return reply.code(400).send({ message: "Invalid productId" });
    }

    const product = await sendToPrimary({ action: "get", id });

    if (!product) {
      return reply.code(404).send({ message: "Product not found" });
    }

    return reply.send(product);
  });

  app.post("/api/products", async (req, reply) => {
    const parsed = productSchema.safeParse(req.body);

    if (!parsed.success) {
      return reply.code(400).send(parsed.error);
    }

    const product = await sendToPrimary({
      action: "create",
      data: parsed.data,
    });

    return reply.code(201).send(product);
  });

  app.put("/api/products/:id", async (req, reply) => {
    const { id } = req.params as any;

    if (!uuidSchema.safeParse(id).success) {
      return reply.code(400).send({ message: "Invalid productId" });
    }

    const parsed = productSchema.safeParse(req.body);

    if (!parsed.success) {
      return reply.code(400).send(parsed.error);
    }

    const updated = await sendToPrimary({
      action: "update",
      id,
      data: parsed.data,
    });

    if (!updated) {
      return reply.code(404).send({ message: "Product not found" });
    }

    return reply.send(updated);
  });

  app.delete("/api/products/:id", async (req, reply) => {
    const { id } = req.params as any;

    if (!uuidSchema.safeParse(id).success) {
      return reply.code(400).send({ message: "Invalid productId" });
    }

    const deleted = await sendToPrimary({
      action: "delete",
      id,
    });

    if (!deleted) {
      return reply.code(404).send({ message: "Product not found" });
    }

    return reply.code(204).send();
  });
}

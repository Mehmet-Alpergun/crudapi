import { randomUUID } from "crypto";

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  inStock: boolean;
}

const products = new Map<string, Product>();

export const db = {
  getAll: () => Array.from(products.values()),

  get: (id: string) => products.get(id),

  create: (data: Omit<Product, "id">) => {
    const id = randomUUID();
    const product = { id, ...data };
    products.set(id, product);
    return product;
  },

  update: (id: string, data: Omit<Product, "id">) => {
    if (!products.has(id)) return null;
    const updated = { id, ...data };
    products.set(id, updated);
    return updated;
  },

  delete: (id: string) => products.delete(id),
};

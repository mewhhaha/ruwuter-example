import type { InferEnv } from "cf/config";
import type cloudflareConfig from "../../cloudflare.config.ts";

export type StoreEnv = InferEnv<typeof cloudflareConfig.worker>;

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string | undefined;
}

const fallbackProducts: Product[] = [
  {
    id: 1,
    title: "Everyday Backpack",
    price: 49.95,
    description:
      "A durable canvas backpack with a padded laptop sleeve and room for daily essentials.",
    category: "Accessories",
    image: undefined,
  },
  {
    id: 2,
    title: "Cotton Crewneck",
    price: 24,
    description: "A soft cotton crewneck with a relaxed fit.",
    category: "Clothing",
    image: undefined,
  },
  {
    id: 3,
    title: "Canvas Jacket",
    price: 58,
    description: "A lightweight canvas layer with deep pockets.",
    category: "Clothing",
    image: undefined,
  },
];

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatPrice(price: number): string {
  return currency.format(price);
}

function readProduct(value: unknown): Product | undefined {
  if (typeof value !== "object" || value === null) return;
  const { id, title, description, category, price, image } = value as Record<string, unknown>;
  if (
    typeof id !== "number" ||
    !Number.isSafeInteger(id) ||
    id < 1 ||
    typeof title !== "string" ||
    typeof description !== "string" ||
    typeof category !== "string" ||
    typeof price !== "number" ||
    !Number.isFinite(price)
  )
    return;
  const imageUrl = typeof image === "string" ? URL.parse(image) : null;
  return {
    id,
    title,
    description,
    category,
    price,
    image: imageUrl?.protocol === "https:" ? imageUrl.href : undefined,
  };
}

async function query(apiUrl: string, path: string, signal: AbortSignal): Promise<unknown> {
  try {
    const options = {
      signal: AbortSignal.any([signal, AbortSignal.timeout(2000)]),
      cf: { cacheTtlByStatus: { "200-299": 3600, "400-599": 0 } },
    };
    const response = await fetch(new URL(path, apiUrl), options);
    if (response.ok) return await response.json();
  } catch {
    signal.throwIfAborted();
  }
}

export async function loadProducts(apiUrl: string, signal: AbortSignal, limit = 6) {
  const payload = await query(apiUrl, `/products?limit=${limit}`, signal);
  const products = Array.isArray(payload)
    ? payload.map(readProduct).filter((product) => product !== undefined)
    : [];
  return products.length ? products.slice(0, limit) : fallbackProducts.slice(0, limit);
}

export async function loadProduct(apiUrl: string, id: number, signal: AbortSignal) {
  const product = readProduct(await query(apiUrl, `/products/${id}`, signal));
  return product?.id === id ? product : fallbackProducts.find((item) => item.id === id);
}

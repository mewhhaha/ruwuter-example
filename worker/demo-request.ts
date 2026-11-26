import type { DurableObjectNamespace } from "@cloudflare/workers-types/index.ts";
import type { ShoppingUpdate } from "../app/utils/cart.ts";
import {
  type DemoAction,
  type DemoNotice,
  type DemoState,
  demoProduct,
  emptyDemo,
  notices,
} from "../app/utils/demo.ts";
import { loadProduct } from "../app/utils/query.ts";
import type { DemoRegistry, DemoSession } from "./demo-objects.ts";

export type DemoBindings = {
  FAKE_STORE_API_URL: string;
  DEMO_REGISTRY: DurableObjectNamespace<DemoRegistry>;
  DEMO_SESSIONS: DurableObjectNamespace<DemoSession>;
};

const maxFormBytes = 4096;
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const productPath = /^\/products\/[1-9]\d*$/;

export function demoPage(path: string) {
  return (
    path === "/" ||
    path === "/products" ||
    path === "/cart" ||
    path === "/account" ||
    productPath.test(path)
  );
}

function cookieName(url: URL) {
  return url.protocol === "https:" ? "__Host-modernstore-demo" : "modernstore-demo";
}

function cookieToken(request: Request, url: URL) {
  const prefix = cookieName(url) + "=";
  const token = request.headers
    .get("Cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix))
    ?.slice(prefix.length);
  return token && uuid.test(token) ? token : undefined;
}

function sessionResponse(response: Response, url: URL, token?: string | null) {
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "private, no-store");
  if (token !== undefined) {
    headers.append(
      "Set-Cookie",
      `${cookieName(url)}=${token ?? ""}; Path=/; HttpOnly; SameSite=Lax${url.protocol === "https:" ? "; Secure" : ""}${token === null ? "; Max-Age=0" : ""}`,
    );
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function readForm(request: Request) {
  if (request.headers.get("Content-Type")?.split(";")[0] !== "application/x-www-form-urlencoded") {
    return null;
  }
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return new URLSearchParams(text + decoder.decode());
      size += value.byteLength;
      if (size > maxFormBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

function target(raw: string | null, origin: string) {
  const url = raw?.startsWith("/") ? URL.parse(raw, origin) : null;
  if (!url || url.origin !== origin || !demoPage(url.pathname)) return new URL("/cart", origin);

  const catalog = url.pathname === "/" || url.pathname === "/products";
  if (
    !(catalog && /^#product-card-[1-9]\d*$/.test(url.hash)) &&
    !(
      url.pathname === "/account" &&
      /^#(profile|orders|addresses|wishlist|settings|support)$/.test(url.hash)
    )
  )
    url.hash = "";
  return url;
}

export function shoppingSnapshot(state?: DemoState, notice?: DemoNotice, status = 200) {
  const response: ShoppingUpdate = {
    quantities: state && Object.fromEntries(state.cart.map(({ id, quantity }) => [id, quantity])),
    wishlist: state?.wishlist.map(({ id }) => id),
    message: notice && notices[notice],
    ok: status < 400,
  };
  return Response.json(response, { status });
}

async function parseAction(
  form: URLSearchParams,
  env: DemoBindings,
  signal: AbortSignal,
): Promise<DemoAction | null> {
  const type = form.get("action");
  const field = (name: string, limit: number) => {
    const value = form.get(name)?.trim();
    return value && value.length <= limit ? value : null;
  };
  const rawId = form.get("product");
  const id = rawId && /^[1-9]\d*$/.test(rawId) ? Number(rawId) : NaN;
  switch (type) {
    case "add":
    case "save": {
      const product =
        Number.isSafeInteger(id) && (await loadProduct(env.FAKE_STORE_API_URL, id, signal));
      return product ? { type, product: demoProduct(product) } : null;
    }
    case "increase":
    case "decrease":
    case "remove":
    case "unsave":
      return Number.isSafeInteger(id) ? { type, id } : null;
    case "profile": {
      const first = field("first", 40);
      const last = field("last", 40);
      const email = field("email", 120);
      return first && last && email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? { type, profile: { first, last, email } }
        : null;
    }
    case "address": {
      const street = field("street", 100);
      const city = field("city", 60);
      const postal = field("postal", 20);
      return street && city && postal ? { type, address: { street, city, postal } } : null;
    }
    case "remove-address":
      return { type: "address", address: null };
    case "settings":
      return { type, updates: form.get("updates") === "yes" };
    case "checkout":
      return { type, id: crypto.randomUUID(), date: new Date().toISOString() };
    case "reorder": {
      const id = form.get("order");
      return id && uuid.test(id) ? { type, id } : null;
    }
    case "support": {
      const topic = form.get("topic");
      const message = field("message", 400);
      return (topic === "chat" || topic === "callback") && message
        ? { type, ticket: { id: crypto.randomUUID(), topic, message } }
        : null;
    }
    case "reset":
      return { type };
    default:
      return null;
  }
}

export async function demoRequest(
  request: Request,
  env: DemoBindings,
  render: (state: DemoState, notice?: DemoNotice) => Response | Promise<Response>,
) {
  const url = new URL(request.url);
  const post = request.method === "POST";
  const json = post && request.headers.get("Accept") === "application/json";
  const respond = (
    destination: URL,
    notice: DemoNotice,
    token?: string | null,
    state?: DemoState,
  ) => {
    if (json) {
      const status =
        notice === "expired" || notice === "limit" ? 409 : notice === "invalid" ? 422 : 200;
      return sessionResponse(shoppingSnapshot(state, notice, status), url, token);
    }
    destination.searchParams.set("notice", notice);
    return sessionResponse(Response.redirect(destination, 303), url, token);
  };

  const form =
    post && request.headers.get("Origin") === url.origin ? await readForm(request) : null;
  if (post && !form) return new Response("Invalid demo request.", { status: 400 });

  const destination = target(form?.get("returnTo") ?? null, url.origin);
  const action = form && (await parseAction(form, env, request.signal));
  if (post && !action) return respond(destination, "invalid");

  const token = cookieToken(request, url);
  if (!post && !token) return sessionResponse(await render(emptyDemo()), url);
  const registry = env.DEMO_REGISTRY.getByName("sessions");
  const claim = await registry.claim(token, post && !token);
  if (!claim) {
    return post
      ? respond(destination, "expired", null, emptyDemo())
      : sessionResponse(await render(emptyDemo()), url, null);
  }

  const { lease, fresh } = claim;
  const session = env.DEMO_SESSIONS.getByName(`slot-${lease.slot}`);
  const result = await session.access(lease.generation, action || undefined);
  if (!result) {
    return post
      ? respond(destination, "expired", null, emptyDemo())
      : sessionResponse(await render(emptyDemo()), url, null);
  }

  const newToken = fresh ? lease.token : undefined;
  if (post) {
    const notice = result.notice ?? "updated";
    if (!json && destination.pathname === "/cart" && request.headers.get("FX-Request") === "true") {
      return sessionResponse(await render(result.state, notice), url, newToken);
    }
    return respond(destination, notice, newToken, result.state);
  }
  return sessionResponse(await render(result.state), url, newToken);
}

import { maxQuantity, summarizeCart } from "./cart.ts";
import type { Product } from "./query.ts";

export const sessionCapacity = 128;
export const sessionBytes = 12 * 1024;
const itemLimit = 10;

export type DemoProduct = { id: number; title: string; unitCents: number; image?: string };
export type DemoLine = DemoProduct & { quantity: number };
type Profile = { first: string; last: string; email: string };
type Address = { street: string; city: string; postal: string };
type Order = { id: string; date: string; lines: DemoLine[]; total: number };
type Ticket = { id: string; topic: "chat" | "callback"; message: string };
export type DemoState = {
  profile: Profile;
  address: Address | null;
  updates: boolean;
  cart: DemoLine[];
  wishlist: DemoProduct[];
  orders: Order[];
  tickets: Ticket[];
};

export type DemoAction =
  | { type: "add" | "save"; product: DemoProduct }
  | { type: "remove" | "increase" | "decrease" | "unsave"; id: number }
  | { type: "profile"; profile: Profile }
  | { type: "address"; address: Address | null }
  | { type: "settings"; updates: boolean }
  | { type: "checkout"; id: string; date: string }
  | { type: "reorder"; id: string }
  | { type: "support"; ticket: Ticket }
  | { type: "reset" };

export const notices = {
  added: "Added to your cart.",
  saved: "Saved to your wishlist.",
  updated: "Changes saved.",
  removed: "Item removed.",
  order: "Demo order placed. No payment was collected.",
  support: "Your demo support request was saved.",
  reset: "Your demo data was reset.",
  expired: "Your previous demo session ended. Try the action again.",
  invalid: "Check the details and try again.",
  limit: "This demo is full. Remove an item or reset your demo data to make room.",
} as const;

export type DemoNotice = keyof typeof notices;

export function demoProduct(product: Product): DemoProduct {
  return {
    id: product.id,
    title: product.title.slice(0, 120),
    unitCents: Math.max(0, Math.min(Math.round(product.price * 100), 999_999)),
    image: product.image && product.image.length <= 250 ? product.image : undefined,
  };
}

export function emptyDemo(): DemoState {
  return {
    profile: { first: "Demo", last: "Shopper", email: "shopper@example.com" },
    address: null,
    updates: false,
    cart: [],
    wishlist: [],
    orders: [],
    tickets: [],
  };
}

export function updateDemo(state: DemoState, action: DemoAction): [DemoState, DemoNotice] {
  switch (action.type) {
    case "add": {
      const line = state.cart.find(({ id }) => id === action.product.id);
      if (line) {
        if (line.quantity >= maxQuantity) return [state, "limit"];
        line.quantity++;
      } else {
        if (state.cart.length >= itemLimit) return [state, "limit"];
        state.cart.push({ ...action.product, quantity: 1 });
      }
      return [state, "added"];
    }
    case "remove":
      state.cart = state.cart.filter(({ id }) => id !== action.id);
      return [state, "removed"];
    case "increase":
    case "decrease": {
      const line = state.cart.find(({ id }) => id === action.id);
      if (!line) return [state, "invalid"];
      if (action.type === "decrease") {
        if (--line.quantity === 0) {
          state.cart = state.cart.filter(({ id }) => id !== action.id);
          return [state, "removed"];
        }
      } else {
        if (line.quantity >= maxQuantity) return [state, "limit"];
        line.quantity++;
      }
      return [state, "updated"];
    }
    case "save":
      if (!state.wishlist.some(({ id }) => id === action.product.id)) {
        if (state.wishlist.length >= itemLimit) return [state, "limit"];
        state.wishlist.push(action.product);
      }
      return [state, "saved"];
    case "unsave":
      state.wishlist = state.wishlist.filter(({ id }) => id !== action.id);
      return [state, "removed"];
    case "profile":
      state.profile = action.profile;
      return [state, "updated"];
    case "address":
      state.address = action.address;
      return [state, "updated"];
    case "settings":
      state.updates = action.updates;
      return [state, "updated"];
    case "checkout":
      if (!state.cart.length) return [state, "invalid"];
      state.orders = [
        {
          id: action.id,
          date: action.date,
          total: summarizeCart(state.cart).total,
          lines: state.cart.map(({ id, title, unitCents, quantity }) => ({
            id,
            title,
            unitCents,
            quantity,
          })),
        },
        ...state.orders,
      ].slice(0, 4);
      state.cart = [];
      return [state, "order"];
    case "reorder": {
      const order = state.orders.find(({ id }) => id === action.id);
      if (!order) return [state, "invalid"];
      const lines = new Map(state.cart.map((line) => [line.id, { ...line }]));
      for (const line of order.lines) {
        const existing = lines.get(line.id);
        if (existing) existing.quantity += line.quantity;
        else lines.set(line.id, line);
      }
      if (
        lines.size > itemLimit ||
        [...lines.values()].some(({ quantity }) => quantity > maxQuantity)
      ) {
        return [state, "limit"];
      }
      state.cart = [...lines.values()];
      return [state, "added"];
    }
    case "support":
      state.tickets = [action.ticket, ...state.tickets].slice(0, 3);
      return [state, "support"];
    case "reset":
      return [emptyDemo(), "reset"];
  }
}

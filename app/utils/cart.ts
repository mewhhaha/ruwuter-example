export type CartLine = { id: number; quantity: number; unitCents: number };

export const maxQuantity = 99;

export function summarizeCart(lines: readonly CartLine[]) {
  let quantity = 0;
  let subtotal = 0;
  for (const line of lines) {
    quantity += line.quantity;
    subtotal += line.unitCents * line.quantity;
  }
  const shipping = quantity > 0 ? 999 : 0;
  const tax = Math.round(subtotal * 0.08);
  return { quantity, subtotal, shipping, tax, total: subtotal + shipping + tax };
}

export const subtotalLabel = (quantity: number) =>
  `Subtotal (${quantity} ${quantity === 1 ? "item" : "items"})`;

export type ShoppingUpdate = {
  quantities?: Record<number, number>;
  wishlist?: number[];
  message?: string;
  ok: boolean;
};

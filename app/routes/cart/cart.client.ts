import { defineController } from "@mewhhaha/ruwuter/browser";
import { type CartLine, maxQuantity, subtotalLabel, summarizeCart } from "../../utils/cart.ts";
import { formatPrice } from "../../utils/query.ts";

const storageKey = "modernstore.cart.quantities";

export default defineController<{
  props: { lines: CartLine[] };
  refs: {
    empty: HTMLParagraphElement;
    subtotalLabel: HTMLElement;
    subtotal: HTMLElement;
    shipping: HTMLElement;
    tax: HTMLElement;
    total: HTMLElement;
    browse: HTMLAnchorElement;
    status: HTMLParagraphElement;
  };
}>(({ root, props, refs, signal }) => {
  const lines = new Map(props.lines.map((line) => [line.id, { ...line }]));
  const rows = new Map(
    Array.from(root.querySelectorAll<HTMLElement>("[data-cart-line]"), (row) => [
      Number(row.dataset.cartLine),
      {
        row,
        quantity: row.querySelector<HTMLElement>("[data-cart-quantity]")!,
        decrease: row.querySelector<HTMLButtonElement>('[data-cart-action="decrease"]')!,
        increase: row.querySelector<HTMLButtonElement>('[data-cart-action="increase"]')!,
        remove: row.querySelector<HTMLButtonElement>('[data-cart-action="remove"]')!,
      },
    ]),
  );

  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (saved && typeof saved === "object") {
      for (const line of lines.values()) {
        const quantity = (saved as Record<string, unknown>)[line.id];
        if (
          typeof quantity === "number" &&
          Number.isInteger(quantity) &&
          quantity >= 0 &&
          quantity <= maxQuantity
        ) {
          line.quantity = quantity;
        }
      }
    }
  } catch {
    // The cart still works in this page when browser storage is unavailable.
  }

  function renderSummary() {
    const summary = summarizeCart([...lines.values()]);
    refs.empty.hidden = summary.quantity > 0;
    refs.subtotalLabel.textContent = subtotalLabel(summary.quantity);
    refs.subtotal.textContent = formatPrice(summary.subtotal / 100);
    refs.shipping.textContent = formatPrice(summary.shipping / 100);
    refs.tax.textContent = formatPrice(summary.tax / 100);
    refs.total.textContent = formatPrice(summary.total / 100);
  }

  function renderLine(line: CartLine) {
    const view = rows.get(line.id)!;
    view.row.hidden = line.quantity === 0;
    view.quantity.textContent = String(line.quantity);
    view.decrease.setAttribute("aria-disabled", String(line.quantity <= 1));
    view.increase.setAttribute("aria-disabled", String(line.quantity >= maxQuantity));
  }

  root.addEventListener(
    "click",
    (event) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>("button[data-cart-action]");
      const row = button?.closest<HTMLElement>("[data-cart-line]");
      const line = lines.get(Number(row?.dataset.cartLine));
      if (
        !button ||
        !row ||
        !line ||
        line.quantity === 0 ||
        button.getAttribute("aria-disabled") === "true"
      )
        return;

      switch (button.dataset.cartAction) {
        case "increase":
          line.quantity += 1;
          break;
        case "decrease":
          line.quantity -= 1;
          break;
        case "remove":
          line.quantity = 0;
          break;
        default:
          return;
      }
      const restoreFocus = line.quantity === 0 && document.activeElement === button;
      renderLine(line);
      renderSummary();
      refs.status.textContent =
        line.quantity === 0
          ? `${row.dataset.cartTitle} removed from your cart.`
          : `${row.dataset.cartTitle} quantity: ${line.quantity}.`;

      if (restoreFocus) {
        const visible = [...rows.values()].filter((view) => !view.row.hidden);
        const following = visible.find((view) =>
          Boolean(button.compareDocumentPosition(view.row) & Node.DOCUMENT_POSITION_FOLLOWING),
        );
        (following?.remove ?? visible.at(-1)?.remove ?? refs.browse).focus();
      }
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify(
            Object.fromEntries([...lines.values()].map(({ id, quantity }) => [id, quantity])),
          ),
        );
      } catch {
        // Keep the current cart usable if saving fails.
      }
    },
    { signal },
  );

  for (const line of lines.values()) {
    renderLine(line);
    const { decrease, increase, remove } = rows.get(line.id)!;
    decrease.disabled = increase.disabled = remove.disabled = false;
  }
  renderSummary();
});

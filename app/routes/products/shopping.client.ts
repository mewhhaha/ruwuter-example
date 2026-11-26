import { defineController } from "@mewhhaha/ruwuter/browser";
import { type CartUpdate, maxQuantity } from "../../utils/cart.ts";

export default defineController<{
  refs: { status: HTMLParagraphElement; error: HTMLParagraphElement };
}>(({ root, refs, signal }) => {
  let quantities: CartUpdate["quantities"];
  let queue = Promise.resolve();
  const selector = "form[data-shop-product]";

  function render() {
    if (!quantities) return;
    for (const form of root.querySelectorAll<HTMLFormElement>(selector)) {
      const quantity = quantities[Number(form.dataset.shopProduct)] ?? 0;
      const add = form.querySelector<HTMLButtonElement>('button[value="add"]')!;
      const box = form.querySelector<HTMLElement>("[data-shop-quantity]")!;
      const count = form.querySelector("[data-shop-count]")!;
      const plus = form.querySelector<HTMLButtonElement>('button[value="increase"]')!;
      add.hidden = quantity > 0;
      box.hidden = quantity === 0;
      plus.disabled = quantity >= maxQuantity;
      if (count.textContent !== String(quantity)) count.textContent = String(quantity);
    }
  }

  // Search can replace cards while an add request is in flight.
  const cards = new MutationObserver((records) => {
    if (
      records.some(({ addedNodes }) =>
        Array.from(addedNodes).some(
          (node) =>
            node instanceof Element && (node.matches(selector) || node.querySelector(selector)),
        ),
      )
    )
      render();
  });
  cards.observe(root, { childList: true, subtree: true });
  signal.addEventListener("abort", () => cards.disconnect(), { once: true });

  function showError(message: string) {
    refs.error.textContent = message;
    refs.error.hidden = false;
  }

  root.addEventListener(
    "submit",
    (event) => {
      const form = event.target;
      const button = (event as SubmitEvent).submitter;
      if (
        !(form instanceof HTMLFormElement) ||
        !form.matches(selector) ||
        !(button instanceof HTMLButtonElement)
      )
        return;
      event.preventDefault();
      const data = new URLSearchParams();
      for (const [name, value] of new FormData(form, button)) data.set(name, String(value));
      const productId = Number(form.dataset.shopProduct);
      const title = form.dataset.shopTitle;
      queue = queue.then(async () => {
        if (signal.aborted) return;
        form.setAttribute("aria-busy", "true");
        refs.error.hidden = true;
        try {
          const response = await fetch("/demo", {
            method: "POST",
            body: data,
            headers: { Accept: "application/json" },
            signal,
          });
          const result: CartUpdate = await response.json();
          if (signal.aborted) return;
          const hadFocus = document.activeElement === button;
          if (result.quantities) {
            quantities = result.quantities;
            render();
          }
          if (!result.ok) {
            showError(result.message ?? "Couldn’t update the cart. Try again.");
            return;
          }
          const quantity = quantities?.[productId] ?? 0;
          refs.status.textContent = quantity
            ? `${title}: ${quantity} in cart.`
            : `${title} removed from cart.`;
          const active = quantity
            ? (form.querySelector<HTMLButtonElement>('button[value="increase"]:enabled') ??
              form.querySelector<HTMLButtonElement>('button[value="decrease"]'))
            : form.querySelector<HTMLButtonElement>('button[value="add"]');
          if (hadFocus && (!button.getClientRects().length || button.disabled)) active?.focus();
          if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const feedback = quantity ? form.querySelector("[data-shop-quantity]") : active;
            feedback?.animate?.(
              [
                { transform: "scale(0.97)", boxShadow: "0 0 0 3px rgb(16 185 129 / 35%)" },
                { transform: "scale(1)", boxShadow: "0 0 0 0 rgb(16 185 129 / 0%)" },
              ],
              { duration: 260, easing: "ease-out" },
            );
          }
        } catch {
          if (!signal.aborted)
            showError("Couldn’t confirm the cart update. Refresh to check your cart.");
        } finally {
          form.removeAttribute("aria-busy");
        }
      });
    },
    { signal },
  );

  window.addEventListener(
    "pageshow",
    (event) => {
      if (!event.persisted) return;
      queue = queue.then(async () => {
        try {
          const response = await fetch("/demo", {
            headers: { Accept: "application/json" },
            signal,
          });
          if (!response.ok) return;
          const result: CartUpdate = await response.json();
          if (!signal.aborted && result.quantities) {
            quantities = result.quantities;
            render();
          }
        } catch {
          // A subsequent cart action will refresh the counts.
        }
      });
    },
    { signal },
  );
});

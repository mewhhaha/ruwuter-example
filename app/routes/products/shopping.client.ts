import { defineController } from "@mewhhaha/ruwuter/browser";
import { type ShoppingUpdate, maxQuantity } from "../../utils/cart.ts";

export default defineController<{
  refs: { status: HTMLParagraphElement; error: HTMLParagraphElement };
}>(({ root, refs, signal }) => {
  let snapshot: ShoppingUpdate | undefined;
  let queue = Promise.resolve();
  const cartForm = "form[data-shop-product]";
  const wishlistForm = "form[data-shop-wishlist]";
  const selector = `${cartForm}, ${wishlistForm}`;

  function render() {
    if (snapshot?.quantities) {
      for (const form of root.querySelectorAll<HTMLFormElement>(cartForm)) {
        const quantity = snapshot.quantities[Number(form.dataset.shopProduct)] ?? 0;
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
    if (snapshot?.wishlist) {
      for (const form of root.querySelectorAll<HTMLFormElement>(wishlistForm)) {
        const saved = snapshot.wishlist.includes(Number(form.dataset.shopWishlist));
        const button = form.querySelector<HTMLButtonElement>("button")!;
        const icon = button.querySelector("[data-wishlist-icon]")!;
        button.value = saved ? "unsave" : "save";
        button.setAttribute("aria-pressed", String(saved));
        icon.textContent = saved ? "♥" : "♡";
      }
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
      const wishlist = form.hasAttribute("data-shop-wishlist");
      const productId = Number(form.dataset.shopProduct ?? form.dataset.shopWishlist);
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
          const result: ShoppingUpdate = await response.json();
          if (signal.aborted) return;
          const hadFocus = document.activeElement === button;
          if (result.quantities) {
            snapshot = result;
            render();
          }
          if (!result.ok) {
            showError(result.message ?? "Couldn’t update the cart. Try again.");
            return;
          }
          const quantity = snapshot?.quantities?.[productId] ?? 0;
          const saved = snapshot?.wishlist?.includes(productId);
          refs.status.textContent = wishlist
            ? `${title} ${saved ? "saved to" : "removed from"} your wishlist.`
            : quantity
              ? `${title}: ${quantity} in cart.`
              : `${title} removed from cart.`;
          const active = wishlist
            ? button
            : quantity
              ? (form.querySelector<HTMLButtonElement>('button[value="increase"]:enabled') ??
                form.querySelector<HTMLButtonElement>('button[value="decrease"]'))
              : form.querySelector<HTMLButtonElement>('button[value="add"]');
          if (hadFocus && (!button.getClientRects().length || button.disabled)) active?.focus();
          if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const feedback =
              !wishlist && quantity ? form.querySelector("[data-shop-quantity]") : active;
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
          const result: ShoppingUpdate = await response.json();
          if (!signal.aborted && result.quantities) {
            snapshot = result;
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

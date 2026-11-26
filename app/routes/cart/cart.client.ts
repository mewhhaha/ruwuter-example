import { defineController, swap } from "@mewhhaha/ruwuter/browser";

export default defineController<{
  refs: { contents: HTMLDivElement; status: HTMLParagraphElement };
}>(({ root, refs, signal }) => {
  let pending = false;
  root.addEventListener(
    "submit",
    async (event) => {
      const form = event.target;
      const button = (event as SubmitEvent).submitter;
      if (
        !(form instanceof HTMLFormElement) ||
        !form.hasAttribute("data-cart-form") ||
        !(button instanceof HTMLButtonElement)
      )
        return;
      event.preventDefault();
      if (pending) return;

      pending = true;
      refs.status.classList.add("sr-only");
      refs.status.textContent = "";
      refs.contents.setAttribute("aria-busy", "true");
      try {
        const body = new URLSearchParams();
        for (const [name, value] of new FormData(form, button)) body.set(name, String(value));
        const response = await fetch(form.getAttribute("action") ?? "/demo", {
          method: "POST",
          body,
          headers: { "FX-Request": "true" },
          signal,
        });
        if (response.redirected) {
          window.location.replace(response.url);
          return;
        }
        const restoreFocus = document.activeElement === button;
        const forms = () => [...refs.contents.querySelectorAll("[data-cart-form]")];
        const index = forms().indexOf(form);
        await swap(response, { target: refs.contents, init: { signal } });
        refs.status.textContent =
          refs.contents.querySelector("[data-cart-message]")?.textContent ?? "";
        if (restoreFocus) {
          const same = document.getElementById(button.id);
          const remaining = forms();
          const next = remaining[Math.min(index, remaining.length - 1)];
          const replacement =
            same instanceof HTMLButtonElement && !same.disabled
              ? same
              : next?.querySelector<HTMLElement>(
                  same
                    ? 'button[value="increase"]:enabled, button[value="decrease"]:enabled'
                    : 'button[value="remove"]',
                );
          (replacement ?? refs.contents.querySelector<HTMLElement>("#cart-browse"))?.focus();
        }
      } catch {
        if (!signal.aborted) {
          refs.status.classList.remove("sr-only");
          refs.status.textContent =
            "Couldn't update your cart. Try again or reload to see the latest cart.";
        }
      } finally {
        pending = false;
        refs.contents.removeAttribute("aria-busy");
      }
    },
    { signal },
  );
});

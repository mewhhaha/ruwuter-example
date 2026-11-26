import { defineController, swap } from "@mewhhaha/ruwuter/browser";

export default defineController<{ refs: { form: HTMLFormElement; results: HTMLElement } }>(
  ({ refs, signal }) => {
    let pending: AbortController | undefined;
    const { form } = refs;

    form.addEventListener(
      "submit",
      async (event) => {
        event.preventDefault();
        pending?.abort();
        const current = new AbortController();
        pending = current;
        const requestSignal = AbortSignal.any([signal, current.signal]);
        const url = new URL(form.action);
        url.searchParams.set("q", String(new FormData(form).get("q") ?? ""));
        form.setAttribute("aria-busy", "true");

        try {
          await swap(url, {
            target: refs.results,
            write: "outerHTML",
            init: { headers: { "FX-Request": "true" }, signal: requestSignal },
            viewTransition: { types: ["product-filter"] },
          });
        } catch {
          if (!requestSignal.aborted) window.location.assign(url);
        } finally {
          if (pending === current) {
            pending = undefined;
            form.removeAttribute("aria-busy");
          }
        }
      },
      { signal },
    );
  },
);

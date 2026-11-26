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
        const query = String(new FormData(form).get("q") ?? "")
          .trim()
          .slice(0, 100);
        url.searchParams.set("q", query);
        form.setAttribute("aria-busy", "true");

        try {
          const navigationUrl = new URL(location.href);
          if (query) navigationUrl.searchParams.set("q", query);
          else navigationUrl.searchParams.delete("q");
          navigationUrl.hash = "";
          await swap(url, {
            target: refs.results,
            write: "outerHTML",
            init: { headers: { "FX-Request": "true" }, signal: requestSignal },
            viewTransition: { types: ["product-filter"], respectReducedMotion: true },
          });
          if (!requestSignal.aborted) history.replaceState(history.state, "", navigationUrl);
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

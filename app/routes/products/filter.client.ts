import { defineController, swap } from "@mewhhaha/ruwuter/browser";

const searchQuery = (value: string | null) => (value ?? "").trim().slice(0, 100);

export default defineController<{
  refs: { form: HTMLFormElement; query: HTMLInputElement; results: HTMLElement };
}>(({ refs, signal }) => {
  const { form, query: input } = refs;
  let pending: AbortController | undefined;
  let renderedQuery = input.defaultValue;

  async function navigate(url: URL, push: boolean) {
    pending?.abort();
    const current = new AbortController();
    pending = current;
    const requestSignal = AbortSignal.any([signal, current.signal]);
    const query = searchQuery(url.searchParams.get("q"));
    const draft = input.value;
    if (!push) input.value = query;

    function commit() {
      if (push && url.href !== location.href) history.pushState({ q: query }, "", url);
      const shouldSync = !push || input.value === draft;
      input.defaultValue = query;
      if (shouldSync) input.value = query;
    }

    try {
      if (query === renderedQuery) {
        commit();
        return;
      }

      form.setAttribute("aria-busy", "true");
      await swap(url, {
        target: refs.results,
        write: (_, markup) => {
          requestSignal.throwIfAborted();
          refs.results.outerHTML = markup;
          renderedQuery = query;
          commit();
        },
        init: { headers: { "FX-Request": "true" }, signal: requestSignal },
        viewTransition: push ? { types: ["product-filter"], respectReducedMotion: true } : false,
      });
    } catch {
      if (requestSignal.aborted) return;
      if (push) location.assign(url);
      else location.reload();
    } finally {
      if (pending === current) {
        pending = undefined;
        form.removeAttribute("aria-busy");
      }
    }
  }

  form.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();
      const url = new URL(location.href);
      const query = searchQuery(input.value);
      if (query) url.searchParams.set("q", query);
      else url.searchParams.delete("q");
      url.hash = "";
      void navigate(url, true);
    },
    { signal },
  );

  window.addEventListener(
    "popstate",
    () => {
      void navigate(new URL(location.href), false);
    },
    { signal },
  );
});

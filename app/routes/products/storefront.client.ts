import { defineController, viewTransition } from "@mewhhaha/ruwuter/browser";
import { catalogVisit, type CatalogVisit, searchNavigation } from "../../utils/navigation.ts";

const catalog = (path: string) => path === "/" || path === "/products";
const item = (path: string) => /^\/products\/([1-9]\d*)$/.exec(path)?.[1];
const storefront = (url: URL) =>
  url.origin === location.origin &&
  (catalog(url.pathname) ||
    Boolean(item(url.pathname)) ||
    url.pathname === "/cart" ||
    url.pathname === "/account");

type Page = { main: HTMLElement; title: string };
type FormNavigation = { type: "storefront:form"; page: Page };

async function readPage(response: Response): Promise<Page> {
  if (!response.ok && response.status !== 404) throw new Error("Storefront response failed.");
  const page = new DOMParser().parseFromString(await response.text(), "text/html");
  const main = page.getElementById("storefront-main");
  if (!main || !page.title) throw new Error("Storefront content is missing.");
  return { main, title: page.title };
}

export default defineController<{ refs: { error: HTMLParagraphElement } }>(
  ({ root, refs, signal }) => {
    const nav = window.navigation;
    if (!nav || !window.NavigateEvent?.prototype.intercept) return;

    let current = new URL(location.href);
    let main = document.getElementById("storefront-main")!;
    const snapshots = new WeakMap<HTMLElement, symbol>();
    root.setAttribute("data-storefront-navigation", "");

    function captureArt(element: HTMLElement, name: string) {
      const capture = Symbol();
      snapshots.set(element, capture);
      element.style.setProperty("view-transition-name", name);
      element.style.setProperty("view-transition-class", "product-art");
      return () => {
        if (snapshots.get(element) !== capture) return;
        element.style.removeProperty("view-transition-name");
        element.style.removeProperty("view-transition-class");
        snapshots.delete(element);
      };
    }

    async function showPage(page: Page, url: URL, event: NavigateEvent) {
      const update = () => {
        event.signal.throwIfAborted();
        const section = page.main.dataset.storefrontSection;
        main.replaceWith(page.main);
        main = page.main;
        current = url;
        document.title = page.title;
        for (const link of root.querySelectorAll<HTMLElement>("[data-storefront-link]")) {
          if (link.dataset.storefrontLink === section) link.setAttribute("aria-current", "page");
          else link.removeAttribute("aria-current");
        }
        main.focus({ preventScroll: true });
        event.scroll();
      };
      const product = catalog(current.pathname)
        ? item(url.pathname)
        : catalog(url.pathname)
          ? item(current.pathname)
          : undefined;
      const name = product && `product-${product}`;
      const selector = name && `[data-rw-vt="${name}"]`;
      const before = selector && main.querySelector<HTMLElement>(selector);
      const after = selector && page.main.querySelector<HTMLElement>(selector);
      const bounds = before ? before.getBoundingClientRect() : undefined;
      if (
        !name ||
        !before ||
        !after ||
        !bounds ||
        bounds.bottom <= 0 ||
        bounds.top >= innerHeight ||
        event.hasUAVisualTransition ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        update();
        return;
      }

      const clearBefore = captureArt(before, name);
      const clearAfter = captureArt(after, name);
      const cleanup = () => {
        clearBefore();
        clearAfter();
      };
      try {
        const transition = await viewTransition(update);
        if (transition) void transition.finished.then(cleanup, cleanup);
        else cleanup();
      } catch (error) {
        cleanup();
        throw error;
      }
    }

    nav.addEventListener(
      "navigate",
      (event) => {
        const url = new URL(event.destination.url);
        const search = event.info === searchNavigation;
        const info = event.info as FormNavigation | undefined;
        const formPage = info?.type === "storefront:form" ? info.page : undefined;
        const traverse = event.navigationType === "traverse";
        if (
          !event.canIntercept ||
          (event.hashChange && !formPage && !search) ||
          event.downloadRequest !== null ||
          event.formData ||
          event.navigationType === "reload" ||
          !storefront(url)
        )
          return;

        // A plain History API update can come from the search controller's fallback.
        if (event.destination.sameDocument && !traverse && !search && !formPage) return;

        event.intercept({
          focusReset: "manual",
          scroll: "manual",
          async handler() {
            const restoreSearch =
              catalog(current.pathname) &&
              url.pathname === current.pathname &&
              (search || traverse);
            try {
              if (restoreSearch) {
                const form = main.querySelector("[data-catalog-search]");
                const visit: CatalogVisit = { url, search, signal: event.signal };
                form?.dispatchEvent(new CustomEvent<CatalogVisit>(catalogVisit, { detail: visit }));
                if (visit.finished) {
                  await visit.finished;
                  event.signal.throwIfAborted();
                  current = url;
                  if (traverse) event.scroll();
                  return;
                }
              }

              const page = formPage ?? (await readPage(await fetch(url, { signal: event.signal })));
              event.signal.throwIfAborted();
              await showPage(page, url, event);
            } catch {
              if (!event.signal.aborted) location.reload();
            }
          },
        });
      },
      { signal },
    );

    root.addEventListener(
      "submit",
      async (event) => {
        const form = event.target;
        if (
          event.defaultPrevented ||
          !(form instanceof HTMLFormElement) ||
          !form.matches('form[method="post"][action="/demo"]')
        )
          return;
        event.preventDefault();
        if (form.hasAttribute("aria-busy")) return;
        const entry = nav.currentEntry?.key;
        const data = new URLSearchParams();
        for (const [name, value] of new FormData(form, (event as SubmitEvent).submitter))
          data.set(name, String(value));
        refs.error.hidden = true;
        form.setAttribute("aria-busy", "true");
        try {
          const response = await fetch("/demo", { method: "POST", body: data, signal });
          const url = new URL(response.url);
          if (!response.redirected || !storefront(url))
            throw new Error("Storefront redirect failed.");
          // Fetch exposes the redirected URL without its fragment.
          const target = URL.parse(data.get("returnTo") ?? "", url.origin);
          if (target?.origin === url.origin && target.pathname === url.pathname)
            url.hash = target.hash;
          if (entry !== nav.currentEntry?.key) return;
          let page: Page;
          try {
            page = await readPage(response);
          } catch {
            if (entry === nav.currentEntry?.key) location.assign(url);
            return;
          }
          if (entry !== nav.currentEntry?.key) return;
          const info: FormNavigation = { type: "storefront:form", page };
          await nav.navigate(url.href, { info }).finished;
        } catch {
          if (!signal.aborted && entry === nav.currentEntry?.key) {
            refs.error.textContent =
              "Couldn’t confirm the update. Refresh to see the latest changes.";
            refs.error.hidden = false;
          }
        } finally {
          form.removeAttribute("aria-busy");
        }
      },
      { signal },
    );
  },
);

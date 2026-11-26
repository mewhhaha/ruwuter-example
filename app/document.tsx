import type { JSX } from "@mewhhaha/ruwuter";
import { controller } from "@mewhhaha/ruwuter/browser";
import clientRuntime from "@mewhhaha/ruwuter/client.js?url&no-inline";
import { ViewTransitions } from "@mewhhaha/ruwuter/components";
import vtRuntime from "@mewhhaha/ruwuter/vt.js?url&no-inline";
import iconUrl from "./assets/favicon.ico?url";
import productTransitionsUrl from "./assets/product-transitions.js?url&no-inline";
import stylesUrl from "./assets/tailwind.css?url&no-inline";
import { shopping, storefront } from "./controllers.ts";

const links = [
  { href: "/products", label: "Products" },
  { href: "/cart", label: "Cart" },
  { href: "/account", label: "Account" },
] as const;

export function Layout({
  title,
  section,
  transition,
  children,
}: {
  title: string;
  section: (typeof links)[number]["href"];
  transition?: "catalog" | "product";
  children: JSX.HtmlNode;
}) {
  const navigation = controller(storefront);
  const cartControls = section === "/cart" ? undefined : controller(shopping);
  const isCatalog = transition === "catalog";
  return (
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title} · ModernStore</title>
        <link rel="icon" href={iconUrl} />
        {transition && (
          <>
            <ViewTransitions />
            <link
              rel="expect"
              blocking="render"
              href={isCatalog ? "#product-results" : "#item-hero"}
              media="(prefers-reduced-motion: no-preference)"
            />
            <script async blocking="render" src={productTransitionsUrl}></script>
            <script type="module" async blocking="render" src={vtRuntime}></script>
          </>
        )}
        <link rel="stylesheet" href={stylesUrl} />
      </head>
      <body
        {...navigation.root()}
        class="flex min-h-screen flex-col bg-linear-to-br from-slate-50 to-slate-100 text-slate-900"
      >
        <header class="border-b border-slate-200 bg-white">
          <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <a href="/" class="text-xl font-bold text-blue-700">
              ModernStore
            </a>
            <nav aria-label="Main" class="flex items-center gap-4 sm:gap-8">
              {links.map(({ href, label }) => (
                <a
                  href={href}
                  data-storefront-link={href}
                  aria-current={section === href ? "page" : undefined}
                  class="font-medium hover:text-blue-700 aria-[current=page]:text-blue-700"
                >
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </header>
        <main
          {...cartControls?.root()}
          id="storefront-main"
          data-storefront-section={section}
          tabindex={-1}
          class="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8"
        >
          {children}
          {cartControls && (
            <>
              <p ref={cartControls.refs.status} role="status" class="sr-only"></p>
              <p
                ref={cartControls.refs.error}
                role="alert"
                hidden
                class="fixed inset-x-4 bottom-4 z-20 mx-auto max-w-md rounded-lg bg-red-950 p-3 text-white shadow-lg"
              ></p>
            </>
          )}
        </main>
        <footer class="mt-12 border-t border-slate-200 px-4 py-8 text-center text-sm text-slate-600">
          ModernStore ·{" "}
          <a class="underline" href="/products">
            Browse products
          </a>
        </footer>
        <p
          ref={navigation.refs.error}
          role="alert"
          hidden
          class="fixed inset-x-4 bottom-4 z-20 mx-auto max-w-md rounded-lg bg-red-950 p-3 text-white shadow-lg"
        ></p>
        <script type="module" async src={clientRuntime}></script>
      </body>
    </html>
  );
}

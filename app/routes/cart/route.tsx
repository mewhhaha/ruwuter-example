import { html, type HandlerContext } from "@mewhhaha/ruwuter";
import { controller } from "@mewhhaha/ruwuter/browser";
import { Deferred } from "@mewhhaha/ruwuter/components";
import { cart } from "../../controllers.ts";
import { Layout } from "../../document.tsx";
import { subtotalLabel, summarizeCart } from "../../utils/cart.ts";
import { formatPrice, loadProducts, type StoreEnv } from "../../utils/query.ts";

const actions = {
  decrease: { label: "Decrease quantity for", path: "M5 12h14" },
  increase: { label: "Increase quantity for", path: "M12 5v14M5 12h14" },
  remove: {
    label: "Remove",
    path: "M3 6h18M8 6V4h8v2M5 6l1 14h12l1-14M10 10v6m4-6v6",
  },
} as const;

function CartButton({ action, title }: { action: keyof typeof actions; title: string }) {
  return (
    <button
      type="button"
      disabled
      data-cart-action={action}
      aria-label={`${actions[action].label} ${title}`}
      class={`grid size-11 shrink-0 place-items-center rounded-lg transition-colors disabled:opacity-50 aria-disabled:opacity-40 ${
        action === "remove" ? "text-red-600 hover:bg-red-50" : "hover:bg-slate-100"
      }`}
    >
      <svg aria-hidden="true" class="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d={actions[action].path}
        />
      </svg>
    </button>
  );
}

async function CartContents({ apiUrl, signal }: { apiUrl: string; signal: AbortSignal }) {
  const products = await loadProducts(apiUrl, signal, 3);
  const sizes = ["M", "L", "S"];
  const items = products.map((product, index) => ({
    ...product,
    quantity: index + 1,
    unitCents: Math.round(product.price * 100),
    size: sizes[index],
  }));
  const controls = controller(cart, {
    lines: items.map(({ id, quantity, unitCents }) => ({ id, quantity, unitCents })),
  });
  const summary = summarizeCart(items);

  return (
    <div {...controls.root()} class="grid items-start gap-8 lg:grid-cols-3">
      <div class="min-w-0 lg:col-span-2">
        <p
          hidden={items.length > 0}
          ref={controls.refs.empty}
          class="rounded-xl bg-white p-6 text-slate-600 shadow-md"
        >
          Your cart is empty.
        </p>
        <ul class="flex flex-col gap-4" aria-label="Cart items">
          {items.map((item) => (
            <li
              data-cart-line={item.id}
              data-cart-title={item.title}
              class="rounded-xl bg-white p-4 shadow-md sm:p-6"
            >
              <div class="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-3">
                <div class="grid size-16 place-items-center rounded-lg bg-slate-50 p-2 sm:size-20">
                  {item.image ? (
                    <img src={item.image} alt="" class="max-h-full max-w-full object-contain" />
                  ) : (
                    <span aria-hidden="true" class="text-2xl font-bold text-blue-300">
                      {item.title[0]}
                    </span>
                  )}
                </div>
                <div>
                  <h2 class="mb-1 line-clamp-2 text-lg font-semibold">{item.title}</h2>
                  <p class="mb-2 text-sm text-slate-500">{item.category}</p>
                  <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span class="text-sm text-slate-600">Size: {item.size}</span>
                    <span class="text-lg font-bold">{formatPrice(item.unitCents / 100)}</span>
                  </div>
                </div>
                <div class="col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 sm:col-start-2 sm:col-span-1">
                  <div
                    class="flex flex-wrap items-center gap-x-2 gap-y-1"
                    role="group"
                    aria-label={`Quantity for ${item.title}`}
                  >
                    <span class="text-sm text-slate-600">Quantity</span>
                    <div class="flex items-center rounded-lg border border-slate-300">
                      <CartButton action="decrease" title={item.title} />
                      <span
                        data-cart-quantity=""
                        class="min-w-9 border-x border-slate-300 py-2 text-center tabular-nums"
                      >
                        {item.quantity}
                      </span>
                      <CartButton action="increase" title={item.title} />
                    </div>
                  </div>
                  <CartButton action="remove" title={item.title} />
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p ref={controls.refs.status} role="status" class="sr-only"></p>
      </div>
      <section
        aria-labelledby="order-summary"
        class="rounded-xl bg-white p-6 shadow-md lg:sticky lg:top-8"
      >
        <h2 id="order-summary" class="mb-6 text-xl font-semibold">
          Order Summary
        </h2>
        <dl class="space-y-4">
          <div class="flex justify-between gap-2 text-slate-600">
            <dt ref={controls.refs.subtotalLabel}>{subtotalLabel(summary.quantity)}</dt>
            <dd ref={controls.refs.subtotal}>{formatPrice(summary.subtotal / 100)}</dd>
          </div>
          <div class="flex justify-between gap-2 text-slate-600">
            <dt>Shipping</dt>
            <dd ref={controls.refs.shipping}>{formatPrice(summary.shipping / 100)}</dd>
          </div>
          <div class="flex justify-between gap-2 text-slate-600">
            <dt>Estimated tax</dt>
            <dd ref={controls.refs.tax}>{formatPrice(summary.tax / 100)}</dd>
          </div>
          <div class="flex justify-between gap-2 border-t border-slate-200 pt-4 text-lg font-semibold">
            <dt>Total</dt>
            <dd ref={controls.refs.total}>{formatPrice(summary.total / 100)}</dd>
          </div>
        </dl>
        <a
          ref={controls.refs.browse}
          href="/products"
          class="mt-6 block rounded-lg bg-blue-600 px-4 py-3 text-center font-semibold text-white hover:bg-blue-700"
        >
          Continue shopping
        </a>
      </section>
    </div>
  );
}

export function GET({ env, signal }: HandlerContext<StoreEnv>) {
  return html(
    <Layout title="Shopping Cart" section="/cart">
      <div class="mb-8">
        <h1 class="mb-2 text-3xl font-bold text-slate-900">Shopping Cart</h1>
        <p class="text-slate-600">Review your items and update quantities.</p>
      </div>
      <Deferred fallback={<p role="status">Loading your cart…</p>}>
        {() => <CartContents apiUrl={env.FAKE_STORE_API_URL} signal={signal} />}
      </Deferred>

      <section
        class={`
            mt-16 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 p-8
            text-white
          `}
      >
        <div class="text-center">
          <h2 class="mb-4 text-2xl font-bold">Need Help?</h2>
          <p class="mb-6 text-blue-100">Our customer service team is here to assist you</p>
          <div
            class={`
                flex flex-col justify-center gap-4
                sm:flex-row
              `}
          >
            <a
              href="#"
              class={`
                  rounded-lg bg-white/20 px-6 py-3 font-medium text-white
                  transition-colors
                  hover:bg-white/30
                `}
            >
              Live Chat
            </a>
            <a
              href="#"
              class={`
                  rounded-lg bg-white/20 px-6 py-3 font-medium text-white
                  transition-colors
                  hover:bg-white/30
                `}
            >
              Call Support
            </a>
          </div>
        </div>
      </section>
    </Layout>,
  );
}

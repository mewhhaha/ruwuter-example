import { html, type HandlerContext } from "@mewhhaha/ruwuter";
import { controller } from "@mewhhaha/ruwuter/browser";
import { cart } from "../../controllers.ts";
import { DemoForm, Notice, noticeFrom, primary } from "../../demo-ui.tsx";
import { Layout } from "../../document.tsx";
import { maxQuantity, subtotalLabel, summarizeCart } from "../../utils/cart.ts";
import { type DemoNotice, type DemoState, notices } from "../../utils/demo.ts";
import { formatPrice, type StoreEnv } from "../../utils/query.ts";

const actions = {
  decrease: { label: "Decrease quantity for", path: "M5 12h14" },
  increase: { label: "Increase quantity for", path: "M12 5v14M5 12h14" },
  remove: {
    label: "Remove",
    path: "M3 6h18M8 6V4h8v2M5 6l1 14h12l1-14M10 10v6m4-6v6",
  },
} as const;

function CartButton({
  action,
  title,
  product,
  disabled,
}: {
  action: keyof typeof actions;
  title: string;
  product: number;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      name="action"
      value={action}
      id={`cart-${product}-${action}`}
      disabled={disabled}
      aria-label={`${actions[action].label} ${title}`}
      class={`grid size-11 shrink-0 place-items-center rounded-lg transition-colors disabled:opacity-40 ${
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

function CartContents({ state, notice }: { state: DemoState; notice?: DemoNotice }) {
  const items = state.cart;
  const summary = summarizeCart(items);

  return (
    <>
      <Notice notice={notice} />
      <div class="grid items-start gap-8 lg:grid-cols-3">
        <div class="min-w-0 lg:col-span-2">
          <p
            hidden={items.length > 0}

            class="rounded-xl bg-white p-6 text-slate-600 shadow-md"
          >
            Your cart is empty.
          </p>
          <ul class="flex flex-col gap-4" aria-label="Cart items">
            {items.map((item) => (
              <li data-cart-line={item.id} class="rounded-xl bg-white p-4 shadow-md sm:p-6">
                <div class="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-3">
                  <div class="relative grid size-16 place-items-center rounded-lg bg-slate-50 sm:size-20">
                    {item.image ? (
                      <div class="absolute inset-2">
                        <img src={item.image} alt="" class="size-full object-contain" />
                      </div>
                    ) : (
                      <span aria-hidden="true" class="text-2xl font-bold text-blue-300">
                        {item.title[0]}
                      </span>
                    )}
                  </div>
                  <div>
                    <h2 class="mb-1 line-clamp-2 text-lg font-semibold">
                      <a href={`/products/${item.id}`} class="hover:text-blue-700">
                        {item.title}
                      </a>
                    </h2>
                    <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span class="text-lg font-bold">{formatPrice(item.unitCents / 100)}</span>
                    </div>
                  </div>
                  <form
                    method="post"
                    action="/demo"
                    data-cart-form=""
                    class="col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 sm:col-start-2 sm:col-span-1"
                  >
                    <input type="hidden" name="returnTo" value="/cart" />
                    <input type="hidden" name="product" value={String(item.id)} />
                    <div
                      class="flex flex-wrap items-center gap-x-2 gap-y-1"
                      role="group"
                      aria-label={`Quantity for ${item.title}`}
                    >
                      <span class="text-sm text-slate-600">Quantity</span>
                      <div class="flex items-center rounded-lg border border-slate-300">
                        <CartButton
                          action="decrease"
                          title={item.title}
                          product={item.id}
                          disabled={item.quantity <= 1}
                        />
                        <span
                          data-cart-quantity=""
                          class="min-w-9 border-x border-slate-300 py-2 text-center tabular-nums"
                        >
                          {item.quantity}
                        </span>
                        <CartButton
                          action="increase"
                          title={item.title}
                          product={item.id}
                          disabled={item.quantity >= maxQuantity}
                        />
                      </div>
                    </div>
                    <CartButton action="remove" title={item.title} product={item.id} />
                  </form>
                </div>
              </li>
            ))}
          </ul>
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
              <dt>{subtotalLabel(summary.quantity)}</dt>
              <dd>{formatPrice(summary.subtotal / 100)}</dd>
            </div>
            <div class="flex justify-between gap-2 text-slate-600">
              <dt>Shipping</dt>
              <dd>{formatPrice(summary.shipping / 100)}</dd>
            </div>
            <div class="flex justify-between gap-2 text-slate-600">
              <dt>Estimated tax</dt>
              <dd>{formatPrice(summary.tax / 100)}</dd>
            </div>
            <div class="flex justify-between gap-2 border-t border-slate-200 pt-4 text-lg font-semibold">
              <dt>Total</dt>
              <dd>{formatPrice(summary.total / 100)}</dd>
            </div>
          </dl>
          {items.length > 0 && (
            <DemoForm action="checkout" returnTo="/account#orders" class="mt-6">
              <button class={`${primary} w-full`}>Place demo order</button>
            </DemoForm>
          )}
          <a
            id="cart-browse"
            href="/products"
            class="mt-4 block text-center font-medium text-blue-700 underline"
          >
            Continue shopping
          </a>
        </section>
      </div>
    </>
  );
}

export function renderCartUpdate(state: DemoState, notice?: DemoNotice) {
  return html(
    <>
      {notice && (
        <span hidden data-cart-message="">
          {notices[notice]}
        </span>
      )}
      <CartContents state={state} />
    </>,
  );
}

export function GET({ env, request }: HandlerContext<StoreEnv>) {
  const controls = controller(cart);
  return html(
    <Layout title="Shopping Cart" section="/cart">
      <div class="mb-8">
        <h1 class="mb-2 text-3xl font-bold text-slate-900">Shopping Cart</h1>
        <p class="text-slate-600">Review your items and update quantities.</p>
      </div>
      <div {...controls.root()}>
        <div ref={controls.refs.contents} class="aria-busy:opacity-70">
          <CartContents state={env.demo} notice={noticeFrom(request)} />
        </div>
        <p ref={controls.refs.status} class="mt-2 text-sm text-red-700" role="status"></p>
      </div>

      <section
        class={`
            mt-16 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 p-8
            text-white
          `}
      >
        <div class="text-center">
          <h2 class="mb-4 text-2xl font-bold">Need Help?</h2>
          <p class="mb-6 text-blue-100">Try the demo support form.</p>
          <div
            class={`
                flex flex-col justify-center gap-4
                sm:flex-row
              `}
          >
            <a
              href="/account?topic=chat#support"
              class={`
                  rounded-lg bg-white/20 px-6 py-3 font-medium text-white
                  transition-colors
                  hover:bg-white/30
                `}
            >
              Demo chat
            </a>
            <a
              href="/account?topic=callback#support"
              class={`
                  rounded-lg bg-white/20 px-6 py-3 font-medium text-white
                  transition-colors
                  hover:bg-white/30
                `}
            >
              Request demo callback
            </a>
          </div>
        </div>
      </section>
    </Layout>,
  );
}

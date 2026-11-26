import { html, type HandlerContext } from "@mewhhaha/ruwuter";
import { Deferred } from "@mewhhaha/ruwuter/components";
import { Layout } from "../document.tsx";
import { loadProducts, type StoreEnv } from "../utils/query.ts";

export function GET({ env, signal }: HandlerContext<StoreEnv>) {
  return html(
    <Layout title="Shopping Cart" section="/cart">
      <div class="mb-8">
        <h1 class="mb-2 text-3xl font-bold text-slate-900">Shopping Cart</h1>
        <p class="text-slate-600">Review your items and proceed to checkout</p>
      </div>

      <div
        class={`
            grid grid-cols-1 gap-8
            lg:grid-cols-3
          `}
      >
        <div class="lg:col-span-2">
          <Deferred
            fallback={
              <div class="space-y-4">
                {[1, 2, 3].map(() => (
                  <div class="animate-pulse rounded-xl bg-white p-6 shadow-md">
                    <div class="flex items-center space-x-4">
                      <div class="size-20 rounded-lg bg-slate-200"></div>
                      <div class="flex-1">
                        <div class="mb-2 h-4 w-3/4 rounded-sm bg-slate-200"></div>
                        <div class="mb-2 h-3 w-1/2 rounded-sm bg-slate-200"></div>
                        <div class="h-4 w-1/4 rounded-sm bg-slate-200"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            }
          >
            {async () => {
              const products = await loadProducts(env.FAKE_STORE_API_URL, signal, 3);

              const cartItems = products.map((product, index) => ({
                ...product,
                quantity: index + 1,
                size: index === 0 ? "M" : index === 1 ? "L" : "S",
              }));

              return (
                <div class="space-y-4">
                  {cartItems.map((item) => (
                    <div
                      class={`
                          rounded-xl bg-white p-6 shadow-md transition-shadow
                          hover:shadow-lg
                        `}
                    >
                      <div class="flex items-start space-x-4">
                        <img
                          src={item.image}
                          alt={item.image ? item.title : ""}
                          class={`
                              size-20 rounded-lg bg-slate-50 object-contain p-2
                            `}
                        />
                        <div class="min-w-0 flex-1">
                          <h3
                            class={`
                                mb-1 line-clamp-2 text-lg font-semibold
                                text-slate-900
                              `}
                          >
                            {item.title}
                          </h3>
                          <p class="mb-2 text-sm text-slate-500">{item.category}</p>
                          <div class="mb-4 flex items-center space-x-4">
                            <span class="text-sm text-slate-600">Size: {item.size}</span>
                            <span class="text-lg font-bold text-slate-900">${item.price}</span>
                          </div>
                          <div class="flex items-center justify-between">
                            <div class="flex items-center space-x-3">
                              <label class="text-sm text-slate-600">Quantity:</label>
                              <div
                                class={`
                                    flex items-center rounded-lg border
                                    border-slate-300
                                  `}
                              >
                                <button
                                  class={`
                                      p-2 transition-colors
                                      hover:bg-slate-100
                                    `}
                                >
                                  <svg
                                    class="size-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      stroke-linecap="round"
                                      stroke-linejoin="round"
                                      stroke-width="2"
                                      d="M20 12H4"
                                    />
                                  </svg>
                                </button>
                                <span
                                  class={`
                                      min-w-12 border-x border-slate-300 px-4
                                      py-2 text-center
                                    `}
                                >
                                  {item.quantity}
                                </span>
                                <button
                                  class={`
                                      p-2 transition-colors
                                      hover:bg-slate-100
                                    `}
                                >
                                  <svg
                                    class="size-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      stroke-linecap="round"
                                      stroke-linejoin="round"
                                      stroke-width="2"
                                      d="M12 4v16m8-8H4"
                                    />
                                  </svg>
                                </button>
                              </div>
                            </div>
                            <button
                              class={`
                                  p-2 text-red-500 transition-colors
                                  hover:text-red-700
                                `}
                            >
                              <svg
                                class="size-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  stroke-width="2"
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            }}
          </Deferred>
        </div>

        <div class="lg:col-span-1">
          <div class="sticky top-8 rounded-xl bg-white p-6 shadow-md">
            <h2 class="mb-6 text-xl font-semibold text-slate-900">Order Summary</h2>

            <div class="mb-6 space-y-4">
              <div class="flex justify-between text-slate-600">
                <span>Subtotal (3 items)</span>
                <span>$89.97</span>
              </div>
              <div class="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>$9.99</span>
              </div>
              <div class="flex justify-between text-slate-600">
                <span>Tax</span>
                <span>$8.00</span>
              </div>
              <div class="border-t border-slate-200 pt-4">
                <div
                  class={`
                      flex justify-between text-lg font-semibold text-slate-900
                    `}
                >
                  <span>Total</span>
                  <span>$107.96</span>
                </div>
              </div>
            </div>

            <div class="space-y-3">
              <div class="flex items-center space-x-2 text-sm text-slate-600">
                <svg
                  class="size-4 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span>Free returns within 30 days</span>
              </div>
              <div class="flex items-center space-x-2 text-sm text-slate-600">
                <svg
                  class="size-4 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Secure checkout</span>
              </div>
            </div>

            <button
              class={`
                  mt-6 w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold
                  text-white transition-colors
                  hover:bg-blue-700
                `}
            >
              Proceed to Checkout
            </button>

            <div class="mt-4 text-center">
              <a
                href="/products"
                class={`
                    text-sm font-medium text-blue-600 transition-colors
                    hover:text-blue-800
                  `}
              >
                Continue Shopping
              </a>
            </div>
          </div>
        </div>
      </div>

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

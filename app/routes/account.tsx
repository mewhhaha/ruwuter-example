import { html, type HandlerContext } from "@mewhhaha/ruwuter";
import { Deferred } from "@mewhhaha/ruwuter/components";
import { Layout } from "../document.tsx";
import { loadProducts, type StoreEnv } from "../utils/query.ts";

export function GET({ env, signal }: HandlerContext<StoreEnv>) {
  return html(
    <Layout title="My Account" section="/account">
      <div class="mb-8">
        <h1 class="mb-2 text-3xl font-bold text-slate-900">My Account</h1>
        <p class="text-slate-600">Manage your profile, orders, and preferences</p>
      </div>

      <div
        class={`
            grid grid-cols-1 gap-8
            lg:grid-cols-4
          `}
      >
        <div class="lg:col-span-1">
          <div class="sticky top-8 rounded-xl bg-white p-6 shadow-md">
            <div class="mb-6 text-center">
              <img
                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face"
                alt="Profile"
                class="mx-auto mb-4 size-20 rounded-full object-cover"
              />
              <h2 class="text-xl font-semibold text-slate-900">John Doe</h2>
              <p class="text-slate-600">john.doe@example.com</p>
            </div>

            <nav class="space-y-2">
              <a
                href="#profile"
                class={`
                    flex items-center space-x-3 rounded-lg bg-blue-50 px-3 py-2
                    font-medium text-blue-600
                  `}
              >
                <svg class="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <span>Profile</span>
              </a>
              <a
                href="#orders"
                class={`
                    flex items-center space-x-3 rounded-lg px-3 py-2
                    text-slate-600 transition-colors
                    hover:bg-slate-50 hover:text-blue-600
                  `}
              >
                <svg class="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l-1 12H6L5 9z"
                  />
                </svg>
                <span>Orders</span>
              </a>
              <a
                href="#addresses"
                class={`
                    flex items-center space-x-3 rounded-lg px-3 py-2
                    text-slate-600 transition-colors
                    hover:bg-slate-50 hover:text-blue-600
                  `}
              >
                <svg class="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span>Addresses</span>
              </a>
              <a
                href="#wishlist"
                class={`
                    flex items-center space-x-3 rounded-lg px-3 py-2
                    text-slate-600 transition-colors
                    hover:bg-slate-50 hover:text-blue-600
                  `}
              >
                <svg class="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
                <span>Wishlist</span>
              </a>
              <a
                href="#settings"
                class={`
                    flex items-center space-x-3 rounded-lg px-3 py-2
                    text-slate-600 transition-colors
                    hover:bg-slate-50 hover:text-blue-600
                  `}
              >
                <svg class="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span>Settings</span>
              </a>
            </nav>
          </div>
        </div>

        <div class="lg:col-span-3">
          <div class="space-y-8">
            <section class="rounded-xl bg-white p-6 shadow-md">
              <h2 class="mb-6 text-xl font-semibold text-slate-900">Profile Information</h2>
              <form
                class={`
                    grid grid-cols-1 gap-6
                    md:grid-cols-2
                  `}
              >
                <div>
                  <label class="mb-2 block text-sm font-medium text-slate-700">First Name</label>
                  <input
                    type="text"
                    value="John"
                    class={`
                        w-full rounded-lg border border-slate-300 px-3 py-2
                        focus:border-blue-500 focus:ring-2 focus:ring-blue-500
                      `}
                  />
                </div>
                <div>
                  <label class="mb-2 block text-sm font-medium text-slate-700">Last Name</label>
                  <input
                    type="text"
                    value="Doe"
                    class={`
                        w-full rounded-lg border border-slate-300 px-3 py-2
                        focus:border-blue-500 focus:ring-2 focus:ring-blue-500
                      `}
                  />
                </div>
                <div class="md:col-span-2">
                  <label class="mb-2 block text-sm font-medium text-slate-700">Email</label>
                  <input
                    type="email"
                    value="john.doe@example.com"
                    class={`
                        w-full rounded-lg border border-slate-300 px-3 py-2
                        focus:border-blue-500 focus:ring-2 focus:ring-blue-500
                      `}
                  />
                </div>
                <div>
                  <label class="mb-2 block text-sm font-medium text-slate-700">Phone</label>
                  <input
                    type="tel"
                    value="+1 (555) 123-4567"
                    class={`
                        w-full rounded-lg border border-slate-300 px-3 py-2
                        focus:border-blue-500 focus:ring-2 focus:ring-blue-500
                      `}
                  />
                </div>
                <div>
                  <label class="mb-2 block text-sm font-medium text-slate-700">Date of Birth</label>
                  <input
                    type="date"
                    value="1990-01-15"
                    class={`
                        w-full rounded-lg border border-slate-300 px-3 py-2
                        focus:border-blue-500 focus:ring-2 focus:ring-blue-500
                      `}
                  />
                </div>
                <div
                  class={`
                      flex justify-end
                      md:col-span-2
                    `}
                >
                  <button
                    class={`
                        rounded-lg bg-blue-600 px-6 py-2 font-medium text-white
                        transition-colors
                        hover:bg-blue-700
                      `}
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </section>

            <section class="rounded-xl bg-white p-6 shadow-md">
              <h2 class="mb-6 text-xl font-semibold text-slate-900">Recent Orders</h2>
              <Deferred
                fallback={
                  <div class="space-y-4">
                    {[1, 2, 3].map(() => (
                      <div
                        class={`
                            animate-pulse rounded-lg border border-slate-200 p-4
                          `}
                      >
                        <div class="mb-4 flex items-start justify-between">
                          <div>
                            <div class="mb-2 h-4 w-32 rounded-sm bg-slate-200"></div>
                            <div class="h-3 w-24 rounded-sm bg-slate-200"></div>
                          </div>
                          <div class="h-6 w-16 rounded-sm bg-slate-200"></div>
                        </div>
                        <div class="flex items-center space-x-4">
                          <div class="size-16 rounded-lg bg-slate-200"></div>
                          <div class="flex-1">
                            <div class={`mb-2 h-4 w-3/4 rounded-sm bg-slate-200`}></div>
                            <div class="h-3 w-1/2 rounded-sm bg-slate-200"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                }
              >
                {async () => {
                  const products = await loadProducts(env.FAKE_STORE_API_URL, signal, 3);

                  const orders = products.map((product, index) => ({
                    id: `ORD-${1000 + index}`,
                    date: new Date(
                      Date.now() - (index + 1) * 7 * 24 * 60 * 60 * 1000,
                    ).toLocaleDateString(),
                    status: index === 0 ? "Delivered" : index === 1 ? "Shipped" : "Processing",
                    total: (product.price * (index + 1)).toFixed(2),
                    items: [product],
                  }));

                  return (
                    <div class="space-y-4">
                      {orders.map((order) => (
                        <div
                          class={`
                              rounded-lg border border-slate-200 p-4
                              transition-shadow
                              hover:shadow-md
                            `}
                        >
                          <div class="mb-4 flex items-start justify-between">
                            <div>
                              <h3 class="font-semibold text-slate-900">Order #{order.id}</h3>
                              <p class="text-sm text-slate-600">{order.date}</p>
                            </div>
                            <span
                              class={`
                                  rounded-full px-3 py-1 text-sm font-medium
                                  ${
                                    order.status === "Delivered"
                                      ? "bg-green-100 text-green-800"
                                      : order.status === "Shipped"
                                        ? "bg-blue-100 text-blue-800"
                                        : "bg-yellow-100 text-yellow-800"
                                  }
                                `}
                            >
                              {order.status}
                            </span>
                          </div>
                          {order.items.map((item) => (
                            <div class="mb-4 flex items-center space-x-4">
                              <img
                                src={item.image}
                                alt={item.image ? item.title : ""}
                                class={`
                                    size-16 rounded-lg bg-slate-50
                                    object-contain p-2
                                  `}
                              />
                              <div class="flex-1">
                                <h4
                                  class={`
                                      line-clamp-1 font-medium text-slate-900
                                    `}
                                >
                                  {item.title}
                                </h4>
                                <p class="text-slate-600">${item.price}</p>
                              </div>
                            </div>
                          ))}
                          <div
                            class={`
                                flex items-center justify-between border-t
                                border-slate-200 pt-4
                              `}
                          >
                            <span class="font-semibold text-slate-900">Total: ${order.total}</span>
                            <div class="space-x-2">
                              <button
                                class={`
                                    text-sm font-medium text-blue-600
                                    hover:text-blue-800
                                  `}
                              >
                                View Details
                              </button>
                              <button
                                class={`
                                    text-sm font-medium text-blue-600
                                    hover:text-blue-800
                                  `}
                              >
                                Reorder
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                      <div class="text-center">
                        <a
                          href="#"
                          class={`
                              font-medium text-blue-600
                              hover:text-blue-800
                            `}
                        >
                          View All Orders
                        </a>
                      </div>
                    </div>
                  );
                }}
              </Deferred>
            </section>

            <section class="rounded-xl bg-white p-6 shadow-md">
              <h2 class="mb-6 text-xl font-semibold text-slate-900">Account Security</h2>
              <div class="space-y-4">
                <div
                  class={`
                      flex items-center justify-between rounded-lg border
                      border-slate-200 p-4
                    `}
                >
                  <div class="flex items-center space-x-3">
                    <svg
                      class="size-5 text-green-500"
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
                    <div>
                      <p class="font-medium text-slate-900">Password</p>
                      <p class="text-sm text-slate-600">Last updated 3 months ago</p>
                    </div>
                  </div>
                  <button
                    class={`
                        font-medium text-blue-600
                        hover:text-blue-800
                      `}
                  >
                    Change
                  </button>
                </div>
                <div
                  class={`
                      flex items-center justify-between rounded-lg border
                      border-slate-200 p-4
                    `}
                >
                  <div class="flex items-center space-x-3">
                    <svg
                      class="size-5 text-green-500"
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
                    <div>
                      <p class="font-medium text-slate-900">Two-Factor Authentication</p>
                      <p class="text-sm text-slate-600">Enabled via SMS</p>
                    </div>
                  </div>
                  <button
                    class={`
                        font-medium text-blue-600
                        hover:text-blue-800
                      `}
                  >
                    Manage
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </Layout>,
  );
}

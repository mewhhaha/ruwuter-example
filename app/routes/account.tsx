import { html, type HandlerContext, type JSX } from "@mewhhaha/ruwuter";
import { DemoForm, fieldClass, Notice, noticeFrom, primary, secondary } from "../demo-ui.tsx";
import { Layout } from "../document.tsx";
import { ShoppingCart } from "../shopping-cart.tsx";
import { formatPrice, type StoreEnv } from "../utils/query.ts";

const sections = [
  ["profile", "Profile"],
  ["orders", "Orders"],
  ["addresses", "Addresses"],
  ["wishlist", "Wishlist"],
  ["settings", "Settings"],
  ["support", "Support"],
] as const;
type SectionId = (typeof sections)[number][0];

function Panel({ id, children }: { id: SectionId; children: JSX.HtmlNode }) {
  const heading = sections.find(([key]) => key === id)?.[1];
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      class="scroll-mt-6 rounded-xl bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 id={`${id}-title`} class="mb-4 text-xl font-semibold">
        {heading}
      </h2>
      {children}
    </section>
  );
}

function Field({
  label,
  name,
  value,
  max,
  type = "text",
}: {
  label: string;
  name: string;
  value?: string;
  max: number;
  type?: "text" | "email";
}) {
  return (
    <label class="block space-y-1 font-medium">
      <span>{label}</span>
      <input name={name} type={type} value={value} maxlength={max} required class={fieldClass} />
    </label>
  );
}

export function GET({ env: { demo }, request }: HandlerContext<StoreEnv>) {
  const topic = new URL(request.url).searchParams.get("topic");
  return html(
    <Layout title="My Account" section="/account">
      <div class="mb-8">
        <h1 class="mb-2 text-3xl font-bold">My Account</h1>
        <p class="text-slate-600">
          Manage your demo profile, orders, and preferences. Use sample details.
        </p>
      </div>
      <div class="grid items-start gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav
          aria-label="Account sections"
          class="flex flex-wrap gap-2 rounded-xl bg-white p-4 shadow-sm lg:sticky lg:top-8 lg:flex-col"
        >
          {sections.map(([id, label]) => (
            <a
              href={`#${id}`}
              class="rounded-lg px-3 py-2 font-medium text-blue-700 hover:bg-blue-50"
            >
              {label}
            </a>
          ))}
        </nav>
        <div class="min-w-0 space-y-6">
          <Notice notice={noticeFrom(request)} />
          <Panel id="profile">
            <DemoForm
              action="profile"
              returnTo="/account#profile"
              class="grid gap-4 sm:grid-cols-2"
            >
              <Field label="First name" name="first" max={40} value={demo.profile.first} />
              <Field label="Last name" name="last" max={40} value={demo.profile.last} />
              <Field label="Email" name="email" type="email" max={120} value={demo.profile.email} />
              <div class="sm:col-span-2">
                <button class={primary}>Save profile</button>
              </div>
            </DemoForm>
          </Panel>
          <Panel id="orders">
            {demo.orders.length ? (
              <ul class="space-y-3">
                {demo.orders.map((order) => (
                  <li class="rounded-lg border border-slate-200 p-4">
                    <p class="font-semibold">
                      Order #{order.id.slice(0, 8)} · {formatPrice(order.total / 100)}
                    </p>
                    <p class="text-sm text-slate-600">
                      <time datetime={order.date}>{order.date.slice(0, 10)}</time>
                    </p>
                    <details class="mt-3">
                      <summary class="cursor-pointer font-medium text-blue-700">
                        View order details
                      </summary>
                      <ul class="mt-2 list-inside list-disc space-y-1">
                        {order.lines.map((line) => (
                          <li>
                            {line.quantity} ×{" "}
                            <a class="text-blue-700 underline" href={`/products/${line.id}`}>
                              {line.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </details>
                    <DemoForm
                      action="reorder"
                      returnTo="/cart"
                      fields={{ order: order.id }}
                      class="mt-3"
                    >
                      <button class={secondary}>Reorder</button>
                    </DemoForm>
                  </li>
                ))}
              </ul>
            ) : (
              <p class="text-slate-600">
                No demo orders yet.{" "}
                <a href="/cart" class="text-blue-700 underline">
                  Go to your cart
                </a>
              </p>
            )}
          </Panel>
          <Panel id="addresses">
            <DemoForm
              action="address"
              returnTo="/account#addresses"
              class="grid gap-4 sm:grid-cols-2"
            >
              <div class="sm:col-span-2">
                <Field
                  label="Street address"
                  name="street"
                  max={100}
                  value={demo.address?.street}
                />
              </div>
              <Field label="City" name="city" max={60} value={demo.address?.city} />
              <Field label="Postal code" name="postal" max={20} value={demo.address?.postal} />
              <div class="sm:col-span-2">
                <button class={primary}>Save address</button>
              </div>
            </DemoForm>
            {demo.address && (
              <DemoForm action="remove-address" returnTo="/account#addresses" class="mt-3">
                <button class={secondary}>Remove address</button>
              </DemoForm>
            )}
          </Panel>
          <Panel id="wishlist">
            {demo.wishlist.length ? (
              <ul class="space-y-4">
                {demo.wishlist.map((item) => (
                  <li class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <a href={`/products/${item.id}`} class="font-medium text-blue-700 underline">
                      {item.title}
                    </a>
                    <div class="flex flex-wrap gap-2">
                      <ShoppingCart
                        product={item}
                        quantity={demo.cart.find((line) => line.id === item.id)?.quantity ?? 0}
                        returnTo="/account#wishlist"
                        class="min-w-40"
                      />
                      <DemoForm
                        action="unsave"
                        returnTo="/account#wishlist"
                        fields={{ product: item.id }}
                      >
                        <button class={secondary} aria-label={`Remove ${item.title} from wishlist`}>
                          Remove
                        </button>
                      </DemoForm>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p class="text-slate-600">
                Nothing saved yet.{" "}
                <a href="/products" class="text-blue-700 underline">
                  Browse products
                </a>
              </p>
            )}
          </Panel>
          <Panel id="settings">
            <DemoForm action="settings" returnTo="/account#settings" class="space-y-3">
              <label class="flex items-center gap-2">
                <input type="checkbox" name="updates" value="yes" checked={demo.updates} /> Demo
                product updates
              </label>
              <button class={primary}>Save preferences</button>
            </DemoForm>
            <details class="mt-4 border-t border-slate-200 pt-4">
              <summary class="cursor-pointer font-medium text-slate-700">Reset this demo</summary>
              <p class="my-2 text-sm text-slate-600">
                Clear your cart, orders, and other demo changes.
              </p>
              <DemoForm action="reset" returnTo="/account#settings">
                <button class={secondary}>Reset demo data</button>
              </DemoForm>
            </details>
          </Panel>
          <Panel id="support">
            <DemoForm action="support" returnTo="/account#support" class="space-y-3">
              <label class="block space-y-1 font-medium">
                <span>Request type</span>
                <select class={fieldClass} name="topic">
                  <option value="chat" selected={topic !== "callback"}>
                    Demo chat
                  </option>
                  <option value="callback" selected={topic === "callback"}>
                    Demo callback
                  </option>
                </select>
              </label>
              <label class="block space-y-1 font-medium">
                <span>Message</span>
                <textarea class={fieldClass} name="message" maxlength="400" rows="3" required />
              </label>
              <button class={primary}>Save demo request</button>
            </DemoForm>
            {demo.tickets.length > 0 && (
              <ul class="mt-4 space-y-2 text-sm text-slate-700" aria-label="Saved support requests">
                {demo.tickets.map((ticket) => (
                  <li class="wrap-break-word rounded-lg bg-slate-50 p-3">
                    {ticket.topic === "chat" ? "Chat" : "Callback"} · {ticket.message}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </Layout>,
  );
}

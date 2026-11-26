import { vt } from "@mewhhaha/ruwuter/components";
import { ShoppingCart } from "./shopping-cart.tsx";
import { formatPrice, type Product } from "./utils/query.ts";

export function ProductArt({ product, routes }: { product: Product; routes?: string | string[] }) {
  const transition = routes && vt(`product-${product.id}`, { for: routes, share: "product-art" });

  return (
    <div class="relative aspect-4/3 rounded-xl bg-white">
      <div class="absolute inset-6 grid place-items-center">
        {product.image ? (
          <img
            {...transition}
            src={product.image}
            alt={product.title}
            class="absolute inset-0 m-auto size-full max-h-56 object-contain"
          />
        ) : (
          <span {...transition} aria-hidden="true" class="text-5xl font-bold text-blue-300">
            {product.title[0]}
          </span>
        )}
      </div>
    </div>
  );
}

export function ProductCards({
  products,
  sharedArt = false,
  cart,
  returnTo,
}: {
  products: Product[];
  sharedArt?: boolean;
  cart: readonly { id: number; quantity: number }[];
  returnTo: string;
}) {
  return (
    <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => {
        const href = `/products/${product.id}`;
        return (
          <li
            id={sharedArt ? `product-card-${product.id}` : undefined}
            class="flex scroll-mt-[min(38vh,19rem)] flex-col rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            <a href={href} class="block rounded-xl hover:text-blue-700">
              <ProductArt product={product} routes={sharedArt ? href : undefined} />
              <div class="border-t border-slate-100 p-5">
                <p class="text-sm text-slate-600">{product.category}</p>
                <h3 class="mt-1 text-lg font-semibold">{product.title}</h3>
                <p class="mt-2 font-medium">{formatPrice(product.price)}</p>
              </div>
            </a>
            <ShoppingCart
              product={product}
              quantity={cart.find((line) => line.id === product.id)?.quantity ?? 0}
              returnTo={sharedArt ? `${returnTo}#product-card-${product.id}` : returnTo}
              class="mt-auto px-5 pb-5"
            />
          </li>
        );
      })}
    </ul>
  );
}

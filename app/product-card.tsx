import { ViewTransition } from "@mewhhaha/ruwuter/components";
import { formatPrice, type Product } from "./utils/query.ts";

export function ProductArt({ product, routes }: { product: Product; routes: string | string[] }) {
  return (
    <ViewTransition
      name={`product-${product.id}`}
      for={routes}
      share="product-art"
      class="grid aspect-4/3 place-items-center rounded-xl bg-white p-6"
    >
      {product.image ? (
        <img src={product.image} alt={product.title} class="max-h-56 max-w-full object-contain" />
      ) : (
        <span aria-hidden="true" class="text-5xl font-bold text-blue-300">
          {product.title[0]}
        </span>
      )}
    </ViewTransition>
  );
}

export function ProductCards({ products }: { products: Product[] }) {
  return (
    <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => {
        const href = `/products/${product.id}`;
        return (
          <li class="rounded-xl border border-slate-200 bg-white shadow-sm">
            <a href={href} class="block rounded-xl hover:text-blue-700">
              <ProductArt product={product} routes={href} />
              <div class="border-t border-slate-100 p-5">
                <p class="text-sm text-slate-600">{product.category}</p>
                <h3 class="mt-1 text-lg font-semibold">{product.title}</h3>
                <p class="mt-2 font-medium">{formatPrice(product.price)}</p>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

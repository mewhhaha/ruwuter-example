import { html, type HandlerContext } from "@mewhhaha/ruwuter";
import { Notice, noticeFrom, secondary } from "../demo-ui.tsx";
import { Layout } from "../document.tsx";
import { ProductArt, ProductCards } from "../product-card.tsx";
import { ShoppingCart } from "../shopping-cart.tsx";
import { formatPrice, loadProduct, loadProducts, type StoreEnv } from "../utils/query.ts";

export async function GET({
  params,
  env,
  request,
  signal,
}: HandlerContext<StoreEnv, { id: string }>) {
  const id = Number(params.id);
  const apiUrl = env.FAKE_STORE_API_URL;
  const validId = /^[1-9]\d*$/.test(params.id) && Number.isSafeInteger(id);
  const [product, catalog] = validId
    ? await Promise.all([loadProduct(apiUrl, id, signal), loadProducts(apiUrl, signal, 4)])
    : ([undefined, []] as const);

  if (!product) {
    return html(
      <Layout title="Product unavailable" section="/products">
        <h1 class="text-3xl font-bold">Product unavailable</h1>
        <a class="text-blue-700 underline" href="/products">
          Back to products
        </a>
      </Layout>,
      { status: 404 },
    );
  }

  const related = catalog.filter((item) => item.id !== id);
  const saved = env.demo.wishlist.some((item) => item.id === id);
  const returnTo = `/products/${id}`;
  return html(
    <Layout title={product.title} section="/products" transition="product">
      <a href={`/products#product-card-${product.id}`} class="font-medium text-blue-700 underline">
        Back to products
      </a>
      <Notice notice={noticeFrom(request)} />
      <article id="item-hero" class="my-8 grid items-center gap-8 md:grid-cols-2">
        <ProductArt product={product} routes={["/", "/products"]} />
        <div>
          <p class="text-slate-600">{product.category}</p>
          <h1 class="mt-2 text-3xl font-bold">{product.title}</h1>
          <p class="mt-4 text-xl font-semibold">{formatPrice(product.price)}</p>
          <p class="mt-4 leading-relaxed text-slate-700">{product.description}</p>
          <div class="mt-5 flex flex-wrap gap-2">
            <ShoppingCart
              product={product}
              quantity={env.demo.cart.find((line) => line.id === id)?.quantity ?? 0}
              returnTo={returnTo}
              class="min-w-40"
            />
            <form
              action="/demo"
              method="post"
              data-shop-wishlist={id}
              data-shop-title={product.title}
            >
              <input type="hidden" name="product" value={String(id)} />
              <input type="hidden" name="returnTo" value={returnTo} />
              <button
                type="submit"
                name="action"
                value={saved ? "unsave" : "save"}
                aria-label={`Wishlist: ${product.title}`}
                aria-pressed={saved ? "true" : "false"}
                class={`${secondary} flex h-11 w-36 items-center justify-center gap-2 aria-pressed:border-blue-300 aria-pressed:bg-blue-50 aria-pressed:text-blue-800`}
              >
                <span aria-hidden="true" data-wishlist-icon class="w-5 text-center text-lg">
                  {saved ? "♥" : "♡"}
                </span>
                Wishlist
              </button>
            </form>
          </div>
        </div>
      </article>
      <section aria-labelledby="related-title">
        <h2 class="mb-4 text-2xl font-bold" id="related-title">
          More products
        </h2>
        {related.length ? (
          <ProductCards products={related} cart={env.demo.cart} returnTo={returnTo} />
        ) : (
          <p>No other products available.</p>
        )}
      </section>
    </Layout>,
  );
}

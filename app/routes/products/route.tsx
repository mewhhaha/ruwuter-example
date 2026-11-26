import { html, type HandlerContext } from "@mewhhaha/ruwuter";
import { controller } from "@mewhhaha/ruwuter/browser";
import { Deferred } from "@mewhhaha/ruwuter/components";
import { click, filter } from "../../controllers.ts";
import { Layout } from "../../document.tsx";
import { ProductCards } from "../../product-card.tsx";
import { loadProducts, type StoreEnv } from "../../utils/query.ts";

export function GET({ env, request, signal }: HandlerContext<StoreEnv>) {
  const query = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 100);
  const headers = { Vary: "FX-Request" };
  const filters = controller(filter);
  const renderResults = async () => {
    const products = await loadProducts(env.FAKE_STORE_API_URL, signal);
    const search = query.toLowerCase();
    const matching = products.filter(
      ({ title, category }) =>
        title.toLowerCase().includes(search) || category.toLowerCase().includes(search),
    );
    return (
      <section
        id="product-results"
        ref={filters.refs.results}
        aria-label="Product results"
        aria-live="polite"
      >
        {matching.length ? (
          <ProductCards products={matching} sharedArt />
        ) : (
          <p>No products matched your search.</p>
        )}
      </section>
    );
  };

  if (request.headers.get("FX-Request") === "true") {
    return html(renderResults(), { headers });
  }

  const counter = controller(click, { initial: 4 });

  return html(
    <Layout title="Products" section="/products" transition="catalog">
      <h1 class="text-3xl font-bold">Featured Products</h1>
      <button
        type="button"
        {...counter.root()}
        class="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium"
      >
        Clicked{" "}
        <span class="tabular-nums" ref={counter.refs.count}>
          4
        </span>
      </button>
      <div class="mt-8" {...filters.root()}>
        <form
          class="mb-6 flex flex-wrap items-center gap-3"
          action="/products"
          method="get"
          ref={filters.refs.form}
        >
          <label for="catalog-query" class="font-medium">
            Search products
          </label>
          <input
            id="catalog-query"
            name="q"
            value={query}
            maxlength={100}
            class="rounded-lg border border-slate-300 bg-white px-3 py-2"
          />
          <button type="submit" class="rounded-lg bg-blue-700 px-4 py-2 font-medium text-white">
            Search
          </button>
        </form>
        <Deferred fallback={<p role="status">Loading products…</p>}>{renderResults}</Deferred>
      </div>
    </Layout>,
    { headers },
  );
}

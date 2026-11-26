import clsx from "clsx";
import { primary } from "./demo-ui.tsx";
import { maxQuantity } from "./utils/cart.ts";

export function ShoppingCart({
  product,
  quantity,
  returnTo,
  class: classes,
}: {
  product: { id: number; title: string };
  quantity: number;
  returnTo: string;
  class?: string;
}) {
  const adjust =
    "grid size-11 shrink-0 place-items-center rounded-md text-xl hover:bg-emerald-100 disabled:opacity-40";
  return (
    <form
      action="/demo"
      method="post"
      data-shop-product={product.id}
      data-shop-title={product.title}
      class={clsx("aria-busy:opacity-70", classes)}
    >
      <input type="hidden" name="product" value={String(product.id)} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <button
        type="submit"
        name="action"
        value="add"
        hidden={quantity > 0}
        class={`${primary} h-11 w-full`}
        aria-label={`Add to cart: ${product.title}`}
      >
        Add to cart
      </button>
      <div
        data-shop-quantity
        hidden={quantity === 0}
        class="flex h-11 min-w-0 items-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-950"
      >
        <button
          type="submit"
          name="action"
          value="decrease"
          class={adjust}
          aria-label={`Decrease quantity for ${product.title}`}
        >
          −
        </button>
        <span class="flex-1 whitespace-nowrap text-center text-sm font-semibold tabular-nums">
          <span aria-hidden="true">✓ </span>
          <span data-shop-count>{quantity}</span> in cart
        </span>
        <button
          type="submit"
          name="action"
          value="increase"
          class={adjust}
          aria-label={`Increase quantity for ${product.title}`}
          disabled={quantity >= maxQuantity}
        >
          +
        </button>
      </div>
    </form>
  );
}

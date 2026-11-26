import * as $_index from "./routes/_index.tsx";
import * as $account from "./routes/account.tsx";
import * as $cart from "./routes/cart/route.tsx";
import * as $products from "./routes/products/route.tsx";
import * as $products__id from "./routes/products.$id.tsx";

export const routes = [
  [new URLPattern({ pathname: "/products/:id" }), $products__id],
  [new URLPattern({ pathname: "/account" }), $account],
  [new URLPattern({ pathname: "/cart" }), $cart],
  [new URLPattern({ pathname: "/products" }), $products],
  [new URLPattern({ pathname: "/" }), $_index]
] as const;

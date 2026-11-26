import { router } from "@mewhhaha/ruwuter";
import { routes } from "../app/routes.ts";
import { renderCartUpdate } from "../app/routes/cart/route.tsx";
import { emptyDemo } from "../app/utils/demo.ts";
import { shoppingSnapshot, type DemoBindings, demoPage, demoRequest } from "./demo-request.ts";

export { DemoRegistry, DemoSession } from "./demo-objects.ts";

const site = router(routes);

export default {
  fetch(request: Request, env: DemoBindings) {
    const { pathname } = new URL(request.url);
    if (pathname === "/demo") {
      if (request.method === "GET") return demoRequest(request, env, shoppingSnapshot);
      if (request.method === "POST") return demoRequest(request, env, renderCartUpdate);
      return new Response(null, { status: 405, headers: { Allow: "GET, POST" } });
    }
    if (request.method === "GET" && demoPage(pathname)) {
      return demoRequest(request, env, (demo) => site.fetch(request, { ...env, demo }));
    }
    return site.fetch(request, { ...env, demo: emptyDemo() });
  },
};

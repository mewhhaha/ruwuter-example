import { router } from "@mewhhaha/ruwuter";
import { routes } from "../app/routes.ts";
import { renderCartUpdate } from "../app/routes/cart/route.tsx";
import { emptyDemo } from "../app/utils/demo.ts";
import { type DemoBindings, demoPage, demoRequest } from "./demo-request.ts";

export { DemoRegistry, DemoSession } from "./demo-objects.ts";

const site = router(routes);

export default {
  fetch(request: Request, env: DemoBindings) {
    const { pathname } = new URL(request.url);
    if (pathname === "/demo") {
      if (request.method !== "POST")
        return new Response(null, { status: 405, headers: { Allow: "POST" } });
      return demoRequest(request, env, renderCartUpdate);
    }
    if (request.method === "GET" && demoPage(pathname)) {
      return demoRequest(request, env, (demo) => site.fetch(request, { ...env, demo }));
    }
    return site.fetch(request, { ...env, demo: emptyDemo() });
  },
};

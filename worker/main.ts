import { router } from "@mewhhaha/ruwuter";
import { routes } from "../app/routes.ts";

export default { fetch: router(routes).fetch };

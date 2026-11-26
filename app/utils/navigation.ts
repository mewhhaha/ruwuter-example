export const catalogVisit = "storefront:catalog-visit";
export const searchNavigation = "storefront:search";

export type CatalogVisit = {
  url: URL;
  search: boolean;
  signal: AbortSignal;
  finished?: Promise<void>;
};

const isCatalog = (path) => path === "/" || path === "/products";
const isProduct = (path) => /^\/products\/[1-9]\d*$/.test(path);

const from = window.navigation?.activation?.from?.url;
if (!from || !isProduct(new URL(from).pathname)) {
  // Ordinary catalog visits can paint the shell while the results stream in.
  document.getElementById("expect-product-results")?.remove();
}

window.addEventListener("pageswap", ({ viewTransition, activation }) => {
  if (!viewTransition) return;

  // The browser rejects the outgoing ready promise when the old page is hidden.
  void viewTransition.ready.catch(() => {});
  const destination = activation?.entry?.url;
  const to = destination ? new URL(destination).pathname : "";
  const movingBetweenCardAndDetail = isCatalog(location.pathname) ? isProduct(to) : isCatalog(to);
  if (!movingBetweenCardAndDetail) viewTransition.skipTransition();
});

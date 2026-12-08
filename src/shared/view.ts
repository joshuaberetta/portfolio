// Two ways to see the site: the terminal, or a simple page with the same
// content for people who'd rather not. The choice is remembered between
// visits, and a link with ?view=simple (or ?view=terminal) overrides it.
// index.html does the same check before first paint; keep them in step.

export type View = "terminal" | "simple";

const KEY = "view";

export function initialView(): View {
  const asked = new URLSearchParams(location.search).get(KEY);
  return (asked ?? localStorage.getItem(KEY)) === "simple" ? "simple" : "terminal";
}

/** Remember the view, and put it in the URL so a copied link opens the same one. */
export function saveView(view: View) {
  localStorage.setItem(KEY, view);
  const url = new URL(location.href);
  if (view === "simple") url.searchParams.set(KEY, view);
  else url.searchParams.delete(KEY);
  history.replaceState(null, "", url);
}

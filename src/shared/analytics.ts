// Visitor counts with GoatCounter (https://www.goatcounter.com): no cookies,
// nothing personal stored. Off when `site.goatcounter` in content.yaml is
// empty, and in `npm run dev`. GoatCounter itself ignores localhost, and
// visiting /#toggle-goatcounter stops counting your own browser.
//
// Events only ever carry fixed names (a section key, a command name, a file
// name), never what a visitor typed.
import { SITE } from "./siteContent";

interface GoatCounter {
  count?: (vars: { path: string; title?: string; event?: boolean; referrer?: string }) => void;
  path?: string;
}

declare global {
  interface Window {
    goatcounter?: GoatCounter;
  }
}

// Events sent before the script has loaded.
const queue: { path: string; title: string }[] = [];

function enabled() {
  return Boolean(SITE.site.goatcounter) && !import.meta.env.DEV;
}

/** Load GoatCounter, which counts this page view. Call once, at startup. */
export function initAnalytics() {
  if (!enabled()) return;
  // The page view, with the #section a shared link opened on. Taken now,
  // before the terminal rewrites the hash as sections open.
  window.goatcounter = { path: location.pathname + location.hash };
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://gc.zgo.at/count.js";
  script.dataset.goatcounter = `https://${SITE.site.goatcounter}.goatcounter.com/count`;
  script.onload = () => {
    for (const e of queue.splice(0)) send(e.path, e.title);
  };
  document.head.append(script);
}

function send(path: string, title: string) {
  // No referrer, so referrer stats count visits rather than every click.
  window.goatcounter?.count?.({ path, title, event: true, referrer: "" });
}

/** Count an event, e.g. `section/travel` or `download/thesis.pdf`. */
export function track(path: string, title = path) {
  if (!enabled()) return;
  if (window.goatcounter?.count) send(path, title);
  else queue.push({ path, title });
}

/** Count a click on a link: a download, an email, or another site. */
export function trackLink(href: string, download?: string) {
  if (download) track(`download/${download}`);
  else if (href.startsWith("mailto:")) track("outbound/email");
  else if (/^https?:/.test(href)) {
    const host = new URL(href).hostname.replace(/^www\./, "");
    if (host !== location.hostname) track(`outbound/${host}`);
  }
}

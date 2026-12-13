// Places from a section's `map` in content.yaml, shared by the /travel map
// and the `/travel list` command.
import WORLD from "./world-grid.json";
import { Section } from "../shared/siteContent";

export { WORLD };
export const NAMES: readonly string[] = WORLD.names;
export const CONTINENTS: readonly string[] = WORLD.continents;

export type Status = "lived" | "visited";

export interface Place {
  status: Status;
  /** Cities or regions, from "Country (note)" in content.yaml. */
  note?: string;
  /** Where I am right now (the map's `now`). */
  now?: boolean;
}

/** "Sweden (Stockholm)" → ["Sweden", "Stockholm"] */
function splitPlace(entry: string): [string, string | undefined] {
  const m = entry.match(/^(.*?)\s*\((.+)\)\s*$/);
  return m ? [m[1], m[2]] : [entry.trim(), undefined];
}

/** Places by country id. Lived wins over visited for a country in both. */
export function placesOf(map: NonNullable<Section["map"]>): Map<number, Place> {
  const out = new Map<number, Place>();
  for (const [status, list] of [["visited", map.visited], ["lived", map.lived]] as const) {
    for (const entry of list ?? []) {
      const [name, note] = splitPlace(entry);
      const id = NAMES.indexOf(name);
      if (id >= 0) out.set(id, { status, note });
    }
  }
  // The current country counts as visited even before it's listed.
  const here = map.now ? NAMES.indexOf(map.now.country) : -1;
  if (here >= 0) out.set(here, { status: "visited", ...out.get(here), now: true });
  return out;
}

/** "2026-12-13" → "13 Dec 2026" */
export function formatDay(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** The hidden `/where` command: where I am right now, country only. */
export function whereIs(now: NonNullable<Section["map"]>["now"], simple = false): string {
  if (!now) {
    return `**Where is Josh?**\n\nNo signal. The backpack has gone quiet. Try ${simple ? "[Contact](#contact)" : "`/contact`"}.`;
  }
  return [
    "**Where is Josh?**",
    "",
    "`locating backpack… triangulating airport wifi… cross-checking coffee receipts…`",
    "",
    `📍 Last seen in **${now.country}**${now.since ? ` · as of ${formatDay(now.since)}` : ""}`,
    "",
    "*Country level only. I'm probably packing again by the time you read this.*",
    simple
      ? "*It blinks on the map under [Travel](#travel).*"
      : "*Type `/travel` to see it blink on the map.*",
  ].join("\n");
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Every place as markdown, grouped by continent, biggest group first. */
export function travelList(map: NonNullable<Section["map"]>): string {
  const places = placesOf(map);
  const groups = new Map<string, number[]>();
  for (const id of places.keys()) {
    const continent = CONTINENTS[id];
    groups.set(continent, [...(groups.get(continent) ?? []), id]);
  }
  const lived = [...places.values()].filter((p) => p.status === "lived").length;
  const out = [
    `**${places.size} countries and territories · ${plural(groups.size, "continent", "continents")}**`,
    `*lived in ${lived}, visited ${places.size - lived}*`,
  ];
  const sorted = [...groups.entries()].sort(
    ([a, x], [b, y]) => y.length - x.length || a.localeCompare(b)
  );
  for (const [continent, ids] of sorted) {
    out.push("", `**${continent}** · ${ids.length}`);
    for (const id of ids.sort((a, b) => NAMES[a].localeCompare(NAMES[b]))) {
      const { status, note } = places.get(id)!;
      out.push(
        `- ${NAMES[id]}${status === "lived" ? " · *lived*" : ""}${note ? ` · ${note}` : ""}`
      );
    }
  }
  return out.join("\n");
}

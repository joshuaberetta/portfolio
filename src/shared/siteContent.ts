// Typed view of src/content.yaml, which is loaded by the yaml-content plugin
// in vite.config.ts. Asset file names arrive here already resolved to URLs.
import content from "../content.yaml";

export interface Section {
  key: string;
  label: string;
  hint?: string;
  body: string;
  /** Replaces `body` in the simple view, where there's nowhere to type. */
  simple?: string;
  files?: { file: string; fileName: string; fileSize: number; label: string }[];
  /** Country names for a world map under the body, "Country (note)" allowed. */
  map?: {
    lived: string[];
    visited: string[];
    /** Where I am right now, country only; `since` is when it was last set. */
    now?: { country: string; since?: string };
  };
}

export interface SiteContent {
  site: { title: string; cv?: string; goatcounter?: string };
  header: {
    image: string;
    name: string;
    version: string;
    subtitle: string;
    path: string;
  };
  banner: string;
  intro: { prompt: string; section: string };
  window: string;
  sections: Section[];
}

const raw = content as SiteContent;

/** Where I am right now, from the travel map's `now`, if one is set. */
export const NOW = raw.sections.find((s) => s.map?.now)?.map?.now;

/** Fill `{now}` in section text with the current country. */
const fill = (text: string | undefined) =>
  text && NOW ? text.replaceAll("{now}", NOW.country) : text;

export const SITE: SiteContent = {
  ...raw,
  sections: raw.sections.map((s) => ({
    ...s,
    body: fill(s.body)!,
    simple: fill(s.simple),
  })),
};

import React, { useEffect, useLayoutEffect } from "react";

import TravelMap from "../terminal/TravelMap";
import { renderSpan } from "../terminal/Response";
import { Line, parseMarkdown } from "../terminal/markdown";
import { applyTheme } from "../terminal/themes";
import { travelList, whereIs } from "../terminal/travel";
import { trackLink } from "../shared/analytics";
import { NOW, SITE, Section } from "../shared/siteContent";

const spans = (line: Line) => line.spans.map((s, i) => renderSpan(s, s.text, i));

/** Section markdown as ordinary paragraphs and lists. */
const Prose: React.FC<{ source: string }> = ({ source }) => {
  // Neighbouring lines of the same kind make one paragraph or list.
  const blocks: Line[][] = [];
  let previous: Line["kind"] = "blank";
  for (const line of parseMarkdown(source)) {
    if (line.kind !== "blank") {
      if (line.kind === previous) blocks.at(-1)!.push(line);
      else blocks.push([line]);
    }
    previous = line.kind;
  }
  return blocks.map((lines, i) =>
    lines[0].kind === "bullet" ? (
      <ul key={i}>
        {lines.map((line, j) => (
          <li key={j}>{spans(line)}</li>
        ))}
      </ul>
    ) : (
      <p key={i}>
        {lines.map((line, j) => (
          <React.Fragment key={j}>
            {j > 0 && <br />}
            {spans(line)}
          </React.Fragment>
        ))}
      </p>
    )
  );
};

const SectionBlock: React.FC<{ section: Section }> = ({ section }) => (
  <section id={section.key}>
    <h2>{section.label}</h2>
    <Prose source={section.simple ?? section.body} />
    {section.files?.map((f) => (
      <a
        key={f.file}
        className="button"
        href={f.file}
        download={f.fileName}
        onClick={() => trackLink(f.file, f.fileName)}
      >
        {f.label}
      </a>
    ))}
    {section.map && (
      <>
        <TravelMap
          lived={section.map.lived}
          visited={section.map.visited}
          now={section.map.now}
          touch={window.matchMedia("(pointer: coarse)").matches}
        />
        <details>
          <summary>See the full list</summary>
          <Prose source={travelList(section.map)} />
        </details>
      </>
    )}
  </section>
);

/** The same content as the terminal, as one ordinary scrolling page. */
const SimpleView: React.FC<{ onTerminal: () => void }> = ({ onTerminal }) => {
  // Always the light palette, leaving the terminal's saved theme alone.
  useLayoutEffect(() => applyTheme("paper", false), []);

  // Open at the section in the URL, e.g. the one last read in the terminal.
  useEffect(() => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);

  const { header } = SITE;
  return (
    <div className="simple">
      <title>{SITE.site.title}</title>
      <header>
        <img src={header.image} alt="" width={112} height={112} />
        <div>
          <h1>{header.name}</h1>
          <p>{header.subtitle}</p>
        </div>
        <button className="button" onClick={onTerminal}>
          Terminal view
        </button>
      </header>
      <nav aria-label="Sections">
        {SITE.sections.map((s) => (
          <a key={s.key} href={`#${s.key}`}>
            {s.label}
          </a>
        ))}
      </nav>
      <main>
        {/* The hidden /where answer, only for a #where link (joshuaberetta.com/#where). */}
        {location.hash.toLowerCase() === "#where" && (
          <section id="where">
            <Prose source={whereIs(NOW, true)} />
          </section>
        )}
        {SITE.sections.map((s) => (
          <SectionBlock key={s.key} section={s} />
        ))}
      </main>
    </div>
  );
};

export default SimpleView;

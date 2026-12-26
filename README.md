# Portfolio

Source for [joshuaberetta.com](https://joshuaberetta.com), my personal portfolio site.

A single page styled as a terminal app running in tmux: pick a section from the slash-command menu (arrows, number keys, typing or tapping) and its text streams in. Built with React and TypeScript, bundled with Vite. Hosted on GitHub Pages.

For visitors who don't use terminals, each section ends with a button to the next one, in `content.yaml` order, and **Simple view** (or `/simple`) shows the same content as an ordinary page. The choice is remembered, and [joshuaberetta.com/?view=simple](https://joshuaberetta.com/?view=simple) links straight to it.

## Running locally

Requires Node 22.22 or later.

```sh
npm install
npm run dev
```

The dev server runs at [http://localhost:5173](http://localhost:5173) and reloads on save.

To build a production bundle into `build/`:

```sh
npm run build
npm run preview  # serve the build locally
```

`npm run build` type-checks with `tsc` before bundling.

## Editing content

Everything on the page lives in [`src/content.yaml`](src/content.yaml). Edit that file; no code changes are needed.

- Each entry under `sections` becomes a `/command` in the menu. `body` is light markdown: `**bold**`, `*italic*`, `` `code` ``, `[text](url)`, `- ` bullets and blank-line paragraph breaks.
- Downloads go under a section's `files`, each with a `file` in `assets/` and a `label`.
- A section's `map` draws a dot-matrix world map under its body (used by `/travel`): `lived` and `visited` are country names, and `"Country (note)"` adds a note shown on hover. A name the map doesn't know fails the build and suggests close matches. `/travel list` lists them by continent, with counts.
- The map's `now` is where I am right now: `country` (country level only, the site is public) and `since`, the date it was last set. That country blinks on the map, `{now}` in any section's text is replaced with it, and the hidden `/where` command (or typing "where is josh?") reveals it. [joshuaberetta.com/#where](https://joshuaberetta.com/#where) opens straight on it, in either view. When I move, change those two lines; a country that isn't in `visited` yet still counts as visited.
- A section's optional `simple` replaces its `body` in the simple view, for text that mentions typing commands.
- `intro` is the question typed in on first load and which section answers it. A link like `/#research` opens that section instead.
- Put images and PDFs in `assets/` and refer to them by file name in an `image:` or `file:` field. Spaces in names are fine.
- The CV download is made from the same file, so there's no second place to update. See below.
- The build fails if a named file is missing or its capitalisation doesn't match the file on disk, so a broken link never gets deployed.

With `npm run dev` running, changes to `content.yaml` show up in the browser straight away.

## CV

The PDF behind `/cv` is made from `src/content.yaml` on every deploy: `scripts/cv.py` runs the Typst template `scripts/cv.typ` before the site builds. Edit the content file, push, and both change. It's also at a fixed address, [joshuaberetta.com/cv.pdf](https://joshuaberetta.com/cv.pdf).

- `cv` at the top of `content.yaml` holds what only the CV shows: summary, languages, contact links, and which sections it lists, in `order`.
- A section's optional `cv` replaces its `body` in the CV. Only trainings use it, for the full list, so a new training goes in both lines, one above the other.
- The PDF in `assets/cv/` is a copy for running the site locally and doesn't need updating by hand. To see the current one: `pip install typst`, then `python3 scripts/cv.py`.

## Project layout

- `src/terminal/`: the terminal page: `Tmux.tsx` (pane layout, `ctrl+b` keys, theme and status bar), `Pane.tsx` (one session: menu, keyboard and streaming), `PixelAvatar.tsx` (pixelates the profile photo on a canvas), `Response.tsx`, `Spinner.tsx`, `StatusBar.tsx` and the markdown parser.
- `src/shared/analytics.ts`: GoatCounter visitor counts (see Analytics).
- `src/terminal/TravelMap.tsx`: the `/travel` map. It draws `src/terminal/world-grid.json`, a coarse grid of countries in the Equal Earth projection with each country's continent, made by `node scripts/world-grid.mjs` from Natural Earth and `world-countries` data, with the UK split into England, Scotland, Wales and Northern Ireland (`scripts/uk-nations.json`). `src/terminal/travel.ts` reads the places and builds `/travel list`. Rerun that only to change the grid size.
- `src/terminal/shell.ts`: the hidden shell commands, run with a leading `!` like in Claude Code (`! help`, `! ls`, `! cat`, `! sudo`, `! vim`, `! neofetch`…). Add one by adding an entry to `COMMANDS`; slash commands that aren't sections (`/help`, `/travel list`, `/where`) live in `SLASH`.
- `src/terminal/themes.ts`: theme names for `/theme`; their colours are CSS variables in `src/index.css`.
- `src/simple/SimpleView.tsx`: the simple view. `src/shared/view.ts` picks and remembers which view to show.
- `src/content.yaml`: all site text (see above).
- `src/index.css`: styles and the colour palette (CSS variables at the top).
- `assets/`: profile picture and research PDFs referenced from `content.yaml`.
- `index.html`: the HTML entry point.
- `public/`: static assets and `CNAME`.

## Analytics

Visits are counted with [GoatCounter](https://www.goatcounter.com): no cookies and nothing personal stored, so no consent banner is needed. Stats are at `https://<code>.goatcounter.com`, where the code is `site.goatcounter` in `content.yaml`; leave it empty to turn counting off. The script lives in `src/shared/analytics.ts`.

- Each page load is a visit, with its referrer and the `#section` a link opened on.
- Events: sections opened (`section/travel`), slash and shell commands by name (`slash/travel list`, `shell/sudo`), `question` for free text, switching views (`view/simple`, `view/terminal`), downloads (`download/…`) and links to other sites (`outbound/linkedin.com`, `outbound/email`). What a visitor types is never sent: anything that isn't a known command is `unknown`.
- Nothing is counted in `npm run dev` or on localhost. To stop counting your own visits, open [joshuaberetta.com/#toggle-goatcounter](https://joshuaberetta.com/#toggle-goatcounter) once in each browser (open it again to undo).

## Deployment

Every push to `main` triggers `.github/workflows/deploy.yml`, which builds the site and deploys it to GitHub Pages. You can also start it by hand from the Actions tab. The custom domain comes from `public/CNAME`.

# AGENTS.md

Website of Guénola SAHUT (guenola-sahut.fr), a French painter: static Astro site published on GitHub Pages. It replaces an Odoo website. Part of the [espace-de-travail](https://github.com/Guenola-SAHUT/espace-de-travail).

## Constraints

- Keep the URL paths of the former site (`/huile`, `/huile/galerie`, `/aquarelle/portraits-de-maison`, `/aquarelle/portraits-de-vie`, `/aquarelle/villes-et-paysages`, `/sanguine`, `/stages`, `/moi`, `/terms`). GitHub Pages cannot send 301 redirects.
- Artwork images come from the [oeuvres](https://github.com/Guenola-SAHUT/oeuvres) repository (corrected web sources). Do not add artwork images by hand.
- The mark is the painted signature of the artist (`src/assets/brand/signature.svg`, master in `identite/signature`), in madder `#8a1346` or in white. The brand colour is the blue `#365f6b` (buttons, footer, icon ground): it has the hue of `#88A2AA`, the blue of the logo of 2019, which is too light for white text. The logo of 2019 is not in use.
- The colours of the pages come from the works: `src/utilities/colour.ts` measures them. Do not choose a wall colour by hand.
- Show each work whole. Do not crop a work with `object-fit: cover` or a fixed frame. The close-ups of `src/components/CloseUp.astro` are the only exception.
- DNS is on Cloudflare. Mail uses Cloudflare Email Routing: never change the MX or the SPF record.

## Rules

- User-facing content is in French, with correct accents, and in English under `/en`. Change both languages together: `src/content/pages/` and `src/content/english/`, and the `fr` and `en` texts of the components. Never use the em dash or the en dash (the long dashes).
- Commit directly on `main`. Messages follow Conventional Commits, in English. Do not mention AI tools or assistants, and add no `Co-Authored-By` or "Generated with" lines.
- Never commit the original photographs or scans (often 100 MB to 1 GB), and never commit anything from `Contacts/` or `Devis & Factures/` in the asset folder: they hold private client data.
- Do not use `/tmp`. Put scratch files in `~/.cache/guenola-sahut-scratch/`.

## Texts

- The words of the artist come first. Her website of 2020 and 2021 (WordPress, on web.archive.org) holds the texts that she wrote about her studio, oil painting, sanguine and house portraits. The later Odoo texts replaced them with stock phrases: do not bring those back.
- Write facts: what happens, how long, how much, where. Do not write a sentence that would fit the website of any other painter.
- Do not use these patterns: "chaque projet est unique", "n'hésitez pas", "parenthèse enchantée", "capturer l'essence", a list of benefits with one title and one sentence each, three adjectives in a row.
- Do not change a testimonial, except its typography. The English page translates it.

## Design work

- Use the Impeccable design skill for design, critique, audit and polish work: `/impeccable` in Claude Code, `$impeccable` in Codex. Copies for Claude Code, Codex, Antigravity and Mistral Vibe are in `.claude/`, `.agents/`, `.agent/` and `.vibe/`. They come from [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (Apache 2.0). Do not edit them by hand: replace them with a newer copy.
- The constraints above take precedence over the skill.
- Telemetry is off in `.impeccable/config.json`. Keep it off unless the owner decides otherwise.
- The skill downloads its engine binary once into `~/.impeccable/`. The design hook is not installed.

## Layout

| Path | Contents |
| --- | --- |
| `src/content/pages/` | French Markdown pages and their metadata. |
| `src/content/english/` | English text of the same pages, under the same names. The works, the prices and the order come from the French page. |
| `src/content.config.ts` | Page and artwork collection schemas. |
| `src/utilities/language.ts` | Addresses of the pages in each language, prices and sizes. |
| `src/utilities/artwork-loader.ts` | Imports validated AVIF or JPEG sources and artwork details from the catalogue. |
| `src/pages/` | Static routes for the pages, galleries, artwork and crawler instructions. |
| `src/components/`, `src/layouts/` | Shared components and page layout. |
| `src/utilities/colour.ts` | Measures the accent, the wall, the wash and the colour families of each work. |
| `src/styles/website.css` | Fonts, variables, surfaces and the parts that every page uses. |
| `src/styles/home.css`, `gallery.css`, `artwork.css`, `pages.css` | Styles of the home page, the works in rows and the gallery, the artwork page and the other pages. |
| `src/components/Prose.astro` | Groups the HTML of the Markdown pages into sections, blocks, testimonials, term lists and chapters for the layout. Slots add a figure, an aside or a chapter image. |
| `src/components/Home.astro`, `Stripes.astro` | Home page. Each stripe has the accent of one painting and shows it on its wall. |
| `src/components/Opener.astro` | Opening of the inner pages: the text, and one whole work to the edge of the window. |
| `src/components/Hang.astro`, `src/utilities/hang.ts` | Works in full rows of equal height, each one whole, with its label. |
| `src/components/Rooms.astro`, `ColourFilter.astro` | The series as rooms, and the choice of the works by colour. |
| `src/components/Commissions.astro`, `Agenda.astro`, `Contact.astro` | The portraits to order, the workshop dates and the contact part. |
| `src/components/Vignette.astro` | Small drawing of the studio board, used as an illustration. |
| `scripts/check-*.mjs` | Checks of the workshops, the rows and the contrast of the colours. `npm run check` runs them. |
| `scripts/make-studio-vignettes.sh` | Cuts the vignettes out of the scan of the studio board. |
| `public/brand/`, `public/favicon*`, `public/apple-touch-icon.png` | Default sharing image and icons, made by `scripts/make-brand-images.sh`. |
| `public/fonts/` | Young Serif and Ysabeau (SIL OFL 1.1), WOFF2, with their licence files. |
| `src/assets/atelier/` | Studio plan and its vignettes (`plan-atelier.jpg`, `plan/vignettes/`), studio perspective, photographs of the artist and workshop photographs (`stages/`): illustrations of the site, not works of the catalogue. |
| `PRODUCT.md`, `DESIGN.md` | Product facts and design rules that the design work must keep. |
| `.github/workflows/deploy-website.yml` | Build and deployment workflow for GitHub Pages. |
| `mise.toml` | Node.js version for local work and deployment. |

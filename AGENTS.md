# AGENTS.md

Website of Guénola SAHUT (guenola-sahut.fr), a French painter: static Astro site published on GitHub Pages. It replaces an Odoo website. Part of the [espace-de-travail](https://github.com/Guenola-SAHUT/espace-de-travail).

## Constraints

- Keep the URL paths of the former site (`/huile`, `/huile/galerie`, `/aquarelle/portraits-de-maison`, `/aquarelle/portraits-de-vie`, `/aquarelle/villes-et-paysages`, `/sanguine`, `/stages`, `/moi`, `/terms`). GitHub Pages cannot send 301 redirects.
- Artwork images come from the [oeuvres](https://github.com/Guenola-SAHUT/oeuvres) repository (corrected web sources). Do not add artwork images by hand.
- Keep the original logo and the brand colour `#88A2AA`. Do not redraw or recolour the logo. The brand colour is a background (the wall of the exhibition): text on it uses the ink colour of `src/styles/website.css`, never white.
- Show each work whole. Do not crop a work with `object-fit: cover` or a fixed frame.
- DNS is on Cloudflare. Mail uses Cloudflare Email Routing: never change the MX or the SPF record.

## Rules

- User-facing content is in French, with correct accents. Never use the em dash or the en dash (the long dashes).
- Commit directly on `main`. Messages follow Conventional Commits, in English. Do not mention AI tools or assistants, and add no `Co-Authored-By` or "Generated with" lines.
- Never commit the original photographs or scans (often 100 MB to 1 GB), and never commit anything from `Contacts/` or `Devis & Factures/` in the asset folder: they hold private client data.
- Do not use `/tmp`. Put scratch files in `~/.cache/guenola-sahut-scratch/`.

## Design work

- Use the Impeccable design skill for design, critique, audit and polish work: `/impeccable` in Claude Code, `$impeccable` in Codex. Copies for Claude Code, Codex, Antigravity and Mistral Vibe are in `.claude/`, `.agents/`, `.agent/` and `.vibe/`. They come from [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (Apache 2.0). Do not edit them by hand: replace them with a newer copy.
- The constraints above take precedence over the skill.
- Telemetry is off in `.impeccable/config.json`. Keep it off unless the owner decides otherwise.
- The skill downloads its engine binary once into `~/.impeccable/`. The design hook is not installed.

## Layout

| Path | Contents |
| --- | --- |
| `src/content/pages/` | French Markdown pages and their metadata. |
| `src/content.config.ts` | Page and artwork collection schemas. |
| `src/utilities/artwork-loader.ts` | Imports validated AVIF or JPEG sources and artwork details from the catalogue. |
| `src/pages/` | Static routes for the pages, galleries, artwork and crawler instructions. |
| `src/components/`, `src/layouts/` | Shared gallery components and page layout. |
| `src/styles/website.css` | Colour, font and spacing variables, their contrast ratios, and the styles that every page uses. |
| `src/styles/home.css`, `gallery.css`, `artwork.css`, `pages.css` | Styles of the home page, the galleries, the artwork page and the text pages. |
| `src/components/Prose.astro` | Groups the HTML of the Markdown pages into sections, blocks, testimonials, term lists and chapters for the layout. Slots add a figure, an aside or a chapter image. |
| `src/components/Home.astro` | Home page: the studio plan with its numbered places, then one wall of works for each technique. |
| `src/utilities/home.ts` | Works of the walls of the home page. |
| `src/components/Hang.astro`, `src/utilities/hang.ts` | Salon hang: several works on one wall, each one whole. The layout comes from the proportions of the images. |
| `src/components/Vignette.astro` | Small drawing of the studio board, used as an illustration. |
| `scripts/make-studio-vignettes.sh` | Cuts the vignettes out of the scan of the studio board. |
| `public/brand/`, `public/favicon*`, `public/apple-touch-icon.png` | Original logo and icon (from `identite/originale`), favicon and default sharing image, made by `scripts/make-brand-images.sh`. |
| `public/fonts/` | Newsreader and Lato (SIL OFL 1.1), WOFF2, with their licence files. |
| `src/assets/atelier/` | Studio plan, its crops and its vignettes (`plan-atelier.jpg`, `plan/`, `plan/vignettes/`), studio perspective, photographs of the artist and workshop photographs (`stages/`): illustrations of the site, not works of the catalogue. |
| `PRODUCT.md`, `DESIGN.md` | Product facts and design rules that the design work must keep. |
| `.github/workflows/deploy-website.yml` | Build and deployment workflow for GitHub Pages. |
| `mise.toml` | Node.js version for local work and deployment. |

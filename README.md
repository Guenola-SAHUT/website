# Guénola SAHUT website

Static [Astro](https://astro.build/) website for Guénola Sahut, painter. It presents oil paintings, watercolours, sanguine drawings and painting workshops. GitHub Pages hosts the [test site](https://test.guenola-sahut.fr/).

This repository is part of the [espace-de-travail](https://github.com/Guenola-SAHUT/espace-de-travail).

## Run locally

Check out [oeuvres](https://github.com/Guenola-SAHUT/oeuvres) next to this repository. Install the Node.js version in `mise.toml`, then install the dependencies and start the development server.

```sh
mise install
mise exec -- npm ci
mise exec -- npm run dev
```

Open `http://localhost:4321/website/`. To check the types and build the static site in `dist/`, run:

```sh
mise exec -- npm run check
mise exec -- npm run build
mise exec -- npm run preview
```

## Artwork catalogue

Set `ARTWORK_CATALOGUE` to the root of the catalogue repository. The default is `../oeuvres`, relative to the website root. Astro reads the entries in `catalogue/<series>/<slug>.yaml`. The slug must be unique across the catalogue because it identifies the work at `/oeuvres/<slug>`.

A production build includes entries with `valide: true`. Each validated entry requires `images/<series>/<slug>.avif` or `images/<series>/<slug>.jpg`. The loader prefers AVIF. A preview build also reads `apercus/<series>/<slug>.avif` for unvalidated entries. Pages that show these working versions display a notice. The loader warns and skips malformed drafts. Astro makes responsive AVIF and WebP files from the selected source. The build shows gallery sections and links when artwork is available.

The preview deployment reads the working versions from the `apercus` branch of `oeuvres`. To build the preview locally, extract the published catalogue and working versions into a new directory. A new directory excludes files removed from the current branch.

```sh
mkdir -p "$HOME/.cache/guenola-sahut-scratch"
artwork_catalogue=$(mktemp -d "$HOME/.cache/guenola-sahut-scratch/catalogue-site-XXXXXXXX")
git -C ../oeuvres fetch origin main apercus
git -C ../oeuvres archive origin/main | tar -xf - -C "$artwork_catalogue"
git -C ../oeuvres archive origin/apercus | tar -xf - -C "$artwork_catalogue"
ARTWORK_CATALOGUE="$artwork_catalogue" WEBSITE_ORIGIN=https://test.guenola-sahut.fr mise exec -- npm run build
```

Remove the temporary catalogue directory after the build.

To see unvalidated images locally, start the development server with:

```sh
ARTWORK_REVIEW_IMAGES="$HOME/.cache/guenola-sahut-scratch/revue/images" mise exec -- npm run dev
```

For unvalidated entries, the development server with a preview origin checks the review directory for an AVIF or JPEG before it checks `apercus/`. Restart the development server after changes to the external catalogue. Builds ignore `ARTWORK_REVIEW_IMAGES`, even when it is set.

## Deployment and indexing

The workflow deploys on a push to `main`, manual dispatch, or on the daily schedule at 04:23 UTC. The daily build hides ended workshop sessions using the Europe/Paris date and picks up artwork approved in the public catalogue. Edit `src/utilities/workshops.ts` to change the workshop dates. The workflow checks out the catalogue next to the website and caches the image derivatives in `node_modules/.astro/assets`. In the GitHub Pages settings, use GitHub Actions as the source.

Set the Actions repository variable `WEBSITE_ORIGIN` to `https://www.guenola-sahut.fr` when the domain moves. Use the same variable to check a local production build. The test site uses `https://test.guenola-sahut.fr`. The default origin is `https://guenola-sahut.github.io`, where the build uses `/website`. Other origins use `/`. Only `https://www.guenola-sahut.fr` is a production build: every other origin adds `noindex`, omits the sitemap and does not load the Umami statistics. Each former path keeps its slash-less URL. The `/terms` page points to the legal notice and is excluded from the sitemap. Preserve the Cloudflare mail records during the domain move.

## Visual identity

The site uses the original logo and icon of 2019 from the [identite](https://github.com/Guenola-SAHUT/identite) repository (`originale/`), and the brand colour `#88A2AA`.

The art direction is "the hanging": the site is an exhibition. The brand colour is the wall. The header, the opening of each page and the surface behind a work use it, with the white logo as it was designed. The reading content is on a warm paper colour. A work is always shown whole, with a label (title, technique and dimensions) like a museum label. `src/styles/website.css` holds the colour, font and spacing variables, and the contrast ratio of every text and background pair.

- Fonts: Cormorant Garamond (headings, titles of works, quotations and numbers; variable font) and Lato (text and labels, and the typeface of the logo). Both are under the SIL Open Font License 1.1. `public/fonts/` holds only the files in use, in WOFF2, with the licence files.
- Text on the wall uses the ink colour. White on the brand colour has a contrast ratio of 2.69:1, so only the logo uses it.
- `src/assets/atelier/` holds the watercolour drawing of the studio and three photographs of the artist. They are illustrations of the site, not works of the catalogue.
- Motion: the works of the home page change with a slow fade, the blocks appear on scroll, and the pages use a view transition. All motion stops when the visitor asks for reduced motion. The home page has previous, next and pause buttons.
- Galleries: `/huile/galerie` groups the works in chapters, one for each `galleryGroups` entry, with a series navigation that stays in view. The rows have an equal height and no image is cropped.
- Favicon and default sharing image: `sh scripts/make-brand-images.sh` makes `public/favicon.svg`, the PNG icons at 16, 32 and 180 pixels and `public/brand/partage.png` (1200 x 630 pixels) from the SVG masters of `../identite/originale`. Pages without artwork use this sharing image.
- `src/components/Prose.astro` groups the HTML of the Markdown pages: one section for each second-level heading, blocks for the third-level headings, figures for the testimonials and terms for the price and career lists. Keep the Markdown structure (`##`, `###`, a quotation followed by "Name, Technique - Year") so that the layout stays correct.

## Open choices

- Decide whether to add an enquiry form. Visitors currently contact the artist by email or telephone.
- Choose the newsletter service and how visitors subscribe. The static site has no subscription form.
- Complete the legal notice with the publisher’s legal status, professional address, and SIREN or SIRET number.
- Complete the legal notice with the workshop consumer mediator’s name, postal address, and website.

## About

Guénola SAHUT holds the rights to the artwork, photographs of artwork and visual identity. Code by [Alix ANNERAUD](https://alix.anneraud.fr/).

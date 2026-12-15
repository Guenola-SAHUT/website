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

A production build includes entries with `valide: true`. Each validated entry requires `images/<series>/<slug>.avif` or `images/<series>/<slug>.jpg`. The loader prefers AVIF. A preview build also reads `apercus/<series>/<slug>.avif` for unvalidated entries. The loader warns and skips malformed drafts. Astro makes responsive AVIF and WebP files from the selected source. The build shows gallery sections and links when artwork is available.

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

## Select works for the home page and the technique overviews

- In [accueil.md](src/content/pages/accueil.md), edit `walls` for the home page walls and `planCardWorks` for the studio plan cards. Both fields use the keys `huile`, `aquarelle` and `sanguine`. Only `accueil.md` reads `walls` and `planCardWorks`.
- In [huile/index.md](src/content/pages/huile/index.md) and [aquarelle/index.md](src/content/pages/aquarelle/index.md), edit `wall` for the opening hang on each overview.
- The other pages ignore `wall`, `walls` and `planCardWorks`.

List the catalogue identifiers in order of preference. Each identifier is the name of the catalogue file without its extension. Every identifier must exist in the catalogue and match the technique of its key, or the technique of its page for `wall`. An unknown identifier, an identifier of the wrong technique or a duplicate in the same list fails the build and names the page file, the key and the identifier. The technique check covers well-formed draft entries. A draft that cannot be parsed has no technique check.

The build also fails in these cases:

- The home page file `src/content/pages/accueil.md` is missing.
- Two catalogue files parse successfully and have the same basename, even in different directories or without images.

The home page shows up to 7 oils, 6 watercolours and 6 sanguine drawings. The oil and watercolour overviews each show up to 5 works. Each wall takes available works from its list in order, then fills any places with other available works of the same technique. Each plan card uses the first available work of its list. When none is available, the card uses the first work of that technique in catalogue order.

Production skips unvalidated works. A preview can use them when a preview image is available. A malformed draft catalogue entry is skipped with a warning, while a malformed published entry fails the build.

## Deployment and indexing

The workflow deploys on a push to `main`, manual dispatch, or on the daily schedule at 04:23 UTC. The daily build hides ended workshop sessions using the Europe/Paris date and picks up artwork approved in the public catalogue. Edit `src/utilities/workshops.ts` to change the workshop dates. The workflow checks out the catalogue next to the website and caches the image derivatives in `node_modules/.astro/assets`. In the GitHub Pages settings, use GitHub Actions as the source.

Set the Actions repository variable `WEBSITE_ORIGIN` to `https://www.guenola-sahut.fr` when the domain moves. Use the same variable to check a local production build. The test site uses `https://test.guenola-sahut.fr`. The default origin is `https://guenola-sahut.github.io`, where the build uses `/website`. Other origins use `/`. Only `https://www.guenola-sahut.fr` is a production build: every other origin adds `noindex`, omits the sitemap and does not load the Umami statistics. Each former path keeps its slash-less URL. The `/terms` page gives contact details for orders and workshops and links to the legal notice. The page carries `noindex` and is excluded from the sitemap. Preserve the Cloudflare mail records during the domain move.

## Visual identity

The site uses the original logo and icon of 2019 from the [identite](https://github.com/Guenola-SAHUT/identite) repository (`originale/`), and the brand colour `#88A2AA`.

The art direction is "the studio of an architect-painter". The pages are on white watercolour paper. The brand colour is a wall of the studio: the header, the surface behind an oil painting and the contact band use it, with the white logo as it was designed. One accent, the red of the sanguine drawings, marks the numbers and the current item. Bands across the page use white paper, stone and the wall colour. A work is always shown whole, with a label (title, technique and dimensions). [DESIGN.md](DESIGN.md) describes the design rules. [PRODUCT.md](PRODUCT.md) holds the product facts.

- Styles: `src/styles/website.css` holds the colour, font and spacing variables, the contrast ratio of every text and background pair, and the parts that every page uses. `home.css`, `gallery.css`, `artwork.css` and `pages.css` hold the styles of the pages.
- Fonts: Newsreader (titles and titles of works; variable font with optical sizes) and Lato (text and labels, and the typeface of the logo). Both are under the SIL Open Font License 1.1. `public/fonts/` holds only the files in use, in WOFF2, with the licence files.
- Text on the wall uses the ink colour. White on the brand colour has a contrast ratio of 2.69:1, so only the logo uses it.
- Home page: the watercolour board of the studio is the map of the site. `src/components/Home.astro` holds the list of places. Each place has a position in fractions of the drawing (`x`, `y`), a link and a preview. Each place is one link: the row of the key, the numbered ring on the drawing and the preview card. The links work without JavaScript. The preview cards appear on hover and on keyboard focus, on wide screens only.
- Walls of works: `src/components/Hang.astro` shows several works on one wall, each one whole. `src/utilities/hang.ts` computes the layout from the proportions of the images. The home page has one wall for each technique. The pages "Huile" and "Aquarelle" and the commission pages use the same component.
- Vignettes: `sh scripts/make-studio-vignettes.sh <scan of the studio board>` cuts the small drawings of the board, with their handwritten labels, into `src/assets/atelier/plan/vignettes/`. `src/components/Vignette.astro` shows a vignette. The pages use the vignettes as illustrations beside the headings, the prices, the testimonials and the contact band. The script requires ImageMagick 7 and the 8226 pixel scan.
- `src/assets/atelier/` holds the illustrations of the site. They are not works of the catalogue.
  - `plan-atelier.jpg` is the watercolour board of the studio (3200 pixels, from an 8226 pixel scan that stays out of the repository). `plan/` holds the crops of the board for the key of the plan, and `plan/vignettes/` holds the vignettes.
  - `atelier.jpg` is the watercolour perspective of the studio.
  - `stages/` holds the workshop photographs of the former site (2400 pixels at most, without metadata). Confirm the consent of the participants before you publish a photograph in which a person can be recognised.
  - The three photographs of the artist are for the page "À propos": one for each chapter of the text.
- Motion: the rings of the plan appear one after the other, the pages use a view transition, and links and images react to the pointer. All motion stops when the visitor asks for reduced motion.
- Galleries: `/huile/galerie` groups the works in chapters, one for each `galleryGroups` entry, with a chapter navigation that stays in view. The rows have an equal height and no image is cropped. A work with a known width of 110 cm or more takes a full row on the wall. The "Accrochage" and "Index" buttons change the size of the images.
- Artwork page: the work, its label and its actions fit in one viewport. "Agrandir" opens the image in a `dialog`. "Voir le détail" shows it at full size. The left and right arrow keys open the previous and the next work.
- Every preview page shows a "Version de travail" strip above the header. On pages with unvalidated images, it explains that the artist still needs to check the colours and framing. On other preview pages it identifies the site as a test version. Production pages omit the strip.
- Favicon and default sharing image: `sh scripts/make-brand-images.sh` makes `public/favicon.svg`, the PNG icons at 16, 32 and 180 pixels and `public/brand/partage.png` (1200 x 630 pixels) from the SVG masters of `../identite/originale`. Pages without artwork use this sharing image.
- `src/components/Prose.astro` groups the HTML of the Markdown pages: one section for each second-level heading, blocks for the third-level headings, figures for the testimonials and terms for the price and career lists. Keep the Markdown structure (`##`, `###`, a quotation followed by "Name, Technique - Year") so that the layout stays correct. The text before the first second-level heading is the introduction: the page layout shows it beside the title.

## Open choices

- Decide whether to add an enquiry form. Visitors currently contact the artist by email or telephone.
- Choose the newsletter service and how visitors subscribe. The static site has no subscription form.
- Complete the legal notice with the publisher’s legal status, professional address, and SIREN or SIRET number.
- Complete the legal notice with the workshop consumer mediator’s name, postal address, and website.

## About

Guénola SAHUT holds the rights to the artwork, photographs of artwork and visual identity. Code by [Alix ANNERAUD](https://alix.anneraud.fr/).

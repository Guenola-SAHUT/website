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

## Languages

The site is in French, and in English under `/en`. Each file of `src/content/pages/` has a file with the same name in `src/content/english/`: the build fails when it is absent. The French file also holds the works, the order and the prices of the page. The short texts of the components are in the component, in one object for each language.

`src/utilities/language.ts` translates the addresses: `/aquarelle/portraits-de-maison` becomes `/en/watercolour/house-portraits`. The identifier of a work and the anchors (`#tarifs`) stay the same in both languages. The catalogue holds the English titles and descriptions (`title_english`, `description_english`). Without them, an English page shows the French title and no description.

The legal notice and the privacy policy have an English translation. The French version is the reference. GitHub Pages has one page for wrong addresses: it is in both languages.

## Artwork catalogue

Set `ARTWORK_CATALOGUE` to the root of the catalogue repository. The default is `../oeuvres`, relative to the website root. Astro reads the entries in `catalogue/<series>/<slug>.yaml`. The slug must be unique across the catalogue because it identifies the work at `/oeuvres/<slug>`.

A production build includes entries with `valide: true`. Each validated entry requires `images/<series>/<slug>.avif` or `images/<series>/<slug>.jpg`. The loader prefers AVIF. A preview build also reads `apercus/<series>/<slug>.avif` for unvalidated entries. The loader skips the works with `withheld: true`. It warns and skips malformed drafts. Astro makes responsive AVIF and WebP files from the selected source. The build shows gallery sections and links when artwork is available.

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

- In [accueil.md](src/content/pages/accueil.md), edit `stripes` for the paintings of the stripes (the first one opens the page) and `wall` for the rows below. Both hold oil paintings.
- In a technique or commission page, edit `opener` for the work that opens the page. The page takes its colour.
- In [galerie.md](src/content/pages/huile/galerie.md), edit `cover` in `galleryGroups` for the work that gives its colour to a room. `hang` lists the works in their order on the wall, and can take a work from another series. `last` lists the works that close the room.

List the catalogue identifiers in order of preference. Each identifier is the name of the catalogue file without its extension. Every identifier must exist in the catalogue and match the technique of its page. An unknown identifier, an identifier of the wrong technique or a duplicate in the same list fails the build and names the page file, the key and the identifier. The technique check covers well-formed draft entries. A draft that cannot be parsed has no technique check.

The build also fails in these cases:

- The home page file `src/content/pages/accueil.md` is missing.
- Two catalogue files parse successfully and have the same basename, even in different directories or without images.

The home page shows up to 12 stripes and 9 oil paintings. Each list takes its available works in order, then fills the other places with available works of the same technique.

Production skips unvalidated works. A preview can use them when a preview image is available. A malformed draft catalogue entry is skipped with a warning, while a malformed published entry fails the build.

## Deployment and indexing

The workflow deploys on a push to `main`, manual dispatch, or on the daily schedule at 04:23 UTC. The daily build hides ended workshop sessions using the Europe/Paris date and picks up artwork approved in the public catalogue. Edit `src/utilities/workshops.ts` to change the workshop dates. The workflow checks out the catalogue next to the website and caches the image derivatives in `node_modules/.astro/assets`. In the GitHub Pages settings, use GitHub Actions as the source.

Set the Actions repository variable `WEBSITE_ORIGIN` to `https://www.guenola-sahut.fr` when the domain moves. Use the same variable to check a local production build. The test site uses `https://test.guenola-sahut.fr`. The default origin is `https://guenola-sahut.github.io`, where the build uses `/website`. Other origins use `/`. Only `https://www.guenola-sahut.fr` is a production build: every other origin adds `noindex`, omits the sitemap and does not load the Umami statistics. Each former path keeps its slash-less URL. The `/terms` page gives contact details for orders and workshops and links to the legal notice. The page carries `noindex` and is excluded from the sitemap. Preserve the Cloudflare mail records during the domain move.

## Visual identity

The colours of the site are the colours of the paintings. [DESIGN.md](DESIGN.md) describes the design rules. [PRODUCT.md](PRODUCT.md) holds the product facts.

- Mark: the painted signature of the artist, digitised in the [identite](https://github.com/Guenola-SAHUT/identite) repository (`signature/`). `sh scripts/make-brand-images.sh` copies it and makes the icons and the default sharing image (1200 x 630 pixels). It needs Inkscape, ImageMagick 7 and `ARTWORK_CATALOGUE`.
- Colours of a work: `src/utilities/colour.ts` measures them when the catalogue is loaded. `scripts/check-colours.mjs` checks the text contrast for every hue.
- Fonts: Young Serif (headings) and Ysabeau (text). Both are under the SIL Open Font License 1.1. `public/fonts/` holds only the files in use, in WOFF2, with the licence files.
- Home page: a stripe shows its painting and changes the wall colour. Without JavaScript the stripe is a link to the page of the work.
- Gallery: `/huile/galerie` has one room for each `galleryGroups` entry. The buttons at the top show only the works that hold a colour. They need JavaScript.
- Artwork page: "Agrandir" opens the image in a `dialog`. "Voir le détail" shows it at full size. The left and right arrow keys open the previous and the next work.
- `src/assets/atelier/` holds the illustrations of the site. They are not works of the catalogue. Confirm the consent of the participants before you publish a workshop photograph in which a person can be recognised.
- `sh scripts/make-studio-vignettes.sh <scan of the studio board>` cuts the small drawings of the board into `src/assets/atelier/plan/vignettes/`. It needs ImageMagick 7 and the 8226 pixel scan.
- Every preview page shows a "Version de travail" strip above the header. Production pages omit it.
- `src/components/Prose.astro` groups the HTML of the Markdown pages: one section for each second-level heading, blocks for the third-level headings, figures for the testimonials and terms for the price and career lists. Keep the Markdown structure (`##`, `###`, a quotation followed by "Name, Technique - Year") so that the layout stays correct.

## Open choices

- Decide whether to add an enquiry form. Visitors currently contact the artist by email or telephone.
- Choose the newsletter service and how visitors subscribe. The static site has no subscription form.
- Confirm the new visual identity with the artist.
- Write the deposit and cancellation terms of the workshops. The page "Stages" does not state any.
- Complete the legal notice with the workshop consumer mediator’s name, postal address, and website.

## About

Guénola SAHUT holds the rights to the artwork, photographs of artwork and visual identity. Code by [Alix ANNERAUD](https://alix.anneraud.fr/).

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

To see unvalidated images locally, start the development server with:

```sh
ARTWORK_REVIEW_IMAGES="$HOME/.cache/guenola-sahut-scratch/revue/images" mise exec -- npm run dev
```

For unvalidated entries, the development server with a preview origin checks the review directory for an AVIF or JPEG before it checks `apercus/`. Restart the development server after changes to the external catalogue. Builds ignore `ARTWORK_REVIEW_IMAGES`, even when it is set.

## Deployment and indexing

The workflow deploys on a push to `main`, manual dispatch, or on the daily schedule at 04:23 UTC. The daily build hides ended workshop sessions using the Europe/Paris date and picks up artwork approved in the public catalogue. Edit `src/utilities/workshops.ts` to change the workshop dates. The workflow checks out the catalogue next to the website and caches the image derivatives in `node_modules/.astro/assets`. In the GitHub Pages settings, use GitHub Actions as the source.

Set the Actions repository variable `WEBSITE_ORIGIN` to `https://www.guenola-sahut.fr` when the domain moves. Use the same variable to check a local production build. The test site uses `https://test.guenola-sahut.fr`. The default origin is `https://guenola-sahut.github.io`, where the build uses `/website`. Other origins use `/`. Only `https://www.guenola-sahut.fr` is a production build: every other origin adds `noindex`, omits the sitemap and does not load the Umami statistics. Each former path keeps its slash-less URL. The `/terms` page points to the legal notice and is excluded from the sitemap. Preserve the Cloudflare mail records during the domain move.

## Open choices

- Decide whether to add an enquiry form. Visitors currently contact the artist by email or telephone.
- Choose the newsletter service and how visitors subscribe. The static site has no subscription form.
- Complete the legal notice with the publisher’s legal status, professional address, and SIREN or SIRET number.
- Complete the legal notice with the workshop consumer mediator’s name, postal address, and website.
- Choose a default sharing image when the visual identity is ready. Pages without artwork currently have no sharing image. The shared variables in `src/styles/website.css` control colours, fonts and spacing.

## About

Guénola SAHUT holds the rights to the artwork, photographs of artwork and visual identity. Code by [Alix ANNERAUD](https://alix.anneraud.fr/).

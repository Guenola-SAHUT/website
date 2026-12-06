# Guénola SAHUT website

Static [Astro](https://astro.build/) website for Guénola Sahut, painter. It presents oil paintings, watercolours, sanguine drawings and painting workshops. GitHub Pages hosts the [preview](https://guenola-sahut.github.io/website/).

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

On this machine, set `TMPDIR` and `npm_config_cache` to disk-backed directories under `$HOME/.cache/guenola-sahut-scratch/`.

## Artwork catalogue

Set `ARTWORK_CATALOGUE` to the root of the catalogue repository. The default is `../oeuvres`, relative to the website root. Astro reads the entries in `catalogue/<series>/<slug>.yaml`. The slug must be unique across the catalogue because it identifies the work at `/oeuvres/<slug>`.

A production build includes an entry only if `valide: true` and `images/<series>/<slug>.avif` or `images/<series>/<slug>.jpg` exists. The loader prefers AVIF. Astro makes responsive AVIF and WebP files from the selected source. Galleries can be empty until the artist validates artwork, at which point the build creates the artwork pages and the corresponding series pages.

To see unvalidated images locally, start the development server with:

```sh
ARTWORK_REVIEW_IMAGES="$HOME/.cache/guenola-sahut-scratch/revue/images" mise exec -- npm run dev
```

The development server prefers a validated web source where available. It then checks the review directory for an AVIF or JPEG. Restart the development server after changes to the external catalogue. The production build ignores `ARTWORK_REVIEW_IMAGES`, even when it is set.

## Deployment and indexing

The workflow deploys on a push to `main`, manual dispatch or a `repository_dispatch` event of type `catalogue-updated`. It checks out the public artwork repository next to the website. In the GitHub Pages settings, use GitHub Actions as the source.

| Setting | Preview default | Custom domain |
| --- | --- | --- |
| `WEBSITE_ORIGIN` | `https://guenola-sahut.github.io` | `https://www.guenola-sahut.fr` |
| `WEBSITE_BASE` | `/website` | `/` |

Set these as Actions repository variables when the domain moves. Use the same values as shell environment variables to check the build locally. The hostname controls indexing. A `github.io` hostname adds `noindex` and generates a `robots.txt` that disallows all paths. Crawlers read `robots.txt` at the origin root, so the preview relies on the page metadata. The custom domain allows indexing and advertises the sitemap in `robots.txt`. Preserve the Cloudflare mail records during the domain move.

## Open choices

- Confirm the public email address. Until then, the site shows the public phone number and a placeholder for the email.
- Choose how visitors send workshop and artwork enquiries. The static site has no enquiry form.
- Choose the newsletter service and how visitors subscribe. The static site has no subscription form.
- Confirm the terms of sale before the domain moves. The `/terms` page retains the legacy template, including its English clauses.
- Apply the visual identity when it is ready. The shared variables in `src/styles/website.css` control colours, fonts and spacing.

## About

Guénola SAHUT holds the rights to the artwork, photographs of artwork and visual identity. Code by [Alix ANNERAUD](https://alix.anneraud.fr/).

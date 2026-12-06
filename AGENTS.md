# AGENTS.md

Website of Guénola SAHUT (guenola-sahut.fr), a French painter: static Astro site published on GitHub Pages. It replaces an Odoo website. Part of the [espace-de-travail](https://github.com/Guenola-SAHUT/espace-de-travail).

## Constraints

- Keep the URL paths of the former site (`/huile`, `/huile/galerie`, `/aquarelle/portraits-de-maison`, `/aquarelle/portraits-de-vie`, `/aquarelle/villes-et-paysages`, `/sanguine`, `/stages`, `/moi`, `/terms`). GitHub Pages cannot send 301 redirects.
- Artwork images come from the [oeuvres](https://github.com/Guenola-SAHUT/oeuvres) repository (corrected web sources). Do not add artwork images by hand.
- DNS is on Cloudflare. Mail uses Cloudflare Email Routing: never change the MX or the SPF record.

## Rules

- User-facing content is in French, with correct accents. Never use the em dash or the en dash (the long dashes).
- Commit directly on `main`. Messages follow Conventional Commits, in English. Do not mention AI tools or assistants, and add no `Co-Authored-By` or "Generated with" lines.
- Never commit the original photographs or scans (often 100 MB to 1 GB), and never commit anything from `Contacts/` or `Devis & Factures/` in the asset folder: they hold private client data.
- Do not use `/tmp`. Put scratch files in `~/.cache/guenola-sahut-scratch/`.

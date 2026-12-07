# Product

<!-- impeccable:product-schema 1 -->

This file records the product facts that the design work must keep. It comes from the content of this repository and from the decisions of the owner. Facts marked "(inferred)" come from the content and are not yet confirmed by the artist.

## Platform

web

## Users

- Visitors who look for a painting, or who want to see the work of the artist. They browse the works by technique and by series.
- People who want to order a work: a house portrait, a life portrait or a town view in watercolour, or a child portrait in sanguine. They need examples, the steps of an order, the prices and a way to contact the artist.
- People who want to join a painting workshop. They need the programme, the dates, the prices and a way to contact the artist.
- Most visitors use a telephone (inferred).

## Product Purpose

The website presents the work of Guénola SAHUT, a French painter: oil paintings, watercolours, sanguine drawings and painting workshops. It replaces an Odoo website on `guenola-sahut.fr`. A visit succeeds when the visitor sees the works well and contacts the artist by email or by telephone.

## Positioning

The artist studied architecture (DPLG diploma) and paints from life. She drew her own studio in watercolour, with handwritten labels: a board of views around a floor plan. No other painter has this drawing. The home page uses it as the map of the site.

## Operating Context

- Static Astro site on GitHub Pages. There is no form and no shop: the visitor contacts the artist by email or by telephone.
- The artwork images come from the `oeuvres` catalogue repository. A daily build picks up the validated works and hides the workshop sessions that ended.
- Every origin other than `https://www.guenola-sahut.fr` is a preview build. Preview builds disable indexing and statistics and omit the sitemap. Every preview page shows a "Version de travail" notice. On pages with unvalidated images, the notice explains that the artist still needs to check the colours and framing.

## Capabilities and Constraints

- Keep the URL paths of the former site: `/huile`, `/huile/galerie`, `/aquarelle/portraits-de-maison`, `/aquarelle/portraits-de-vie`, `/aquarelle/villes-et-paysages`, `/sanguine`, `/stages`, `/moi`, `/terms`.
- Show each work whole. Do not crop a work.
- User-facing content is in French. Do not use the em dash or the en dash.
- Do not invent facts. Use the content of `src/content/`, the catalogue and what the images show.
- Most works of the catalogue have no dimensions. Do not build a layout that depends on the real size of a work.
- Open decisions: an enquiry form, a newsletter, the deposit and cancellation terms of the workshops, and the consent of the workshop participants who appear in photographs.

## Brand Commitments

- The original logo and icon of 2019 stay unchanged.
- The brand colour `#88A2AA` stays. It is a background, with dark ink text on it. White text on it is not allowed (contrast ratio 2.69:1). Only the logo is white on it.
- Lato is the typeface of the logo and of the text.
- The voice is the first person of the artist: warm, direct and joyful.

## Evidence on Hand

- The catalogue: oil paintings in series, watercolours in three series, sanguine portraits. A build counts the works, so the pages never state a fixed number.
- The watercolour board of the studio (`src/assets/atelier/plan-atelier.jpg`) and the watercolour perspective of the studio (`src/assets/atelier/atelier.jpg`).
- Three photographs of the artist at work outdoors, and the workshop photographs of the former site.
- Testimonials with a first name, an initial and a year, in the Markdown pages.
- Not available: dimensions for most works, photographs of works on a wall, detail photographs of the paint surface. Do not fabricate them.

## Product Principles

1. The works and the hand of the artist lead. The interface stays behind them.
2. The studio drawing is the signature of the site. Use her own words from the drawing.
3. Every page answers a practical question fast: what does it look like, how much, when, how to contact.
4. A fact that the content does not state does not appear on the site.

## Accessibility & Inclusion

WCAG 2.2 level AA: text contrast, visible focus, landmarks, keyboard access to every link and control, touch targets of at least 44 px, and no motion for visitors who ask for reduced motion.

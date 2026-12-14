---
name: Guénola SAHUT website
description: The studio of an architect-painter, full of her works and of her own drawings.
colors:
  paper: "#ffffff"
  stone: "#efebe2"
  wash: "#e7edef"
  wall: "#88a2aa"
  night: "#1e2c31"
  ink: "#152024"
  muted: "#4d585c"
  sanguine: "#9e3c20"
  rule: "#d1ccc2"
  rule-wall: "rgb(21 32 36 / 0.22)"
typography:
  display:
    fontFamily: "Newsreader, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2.4rem, 1.7rem + 2.5vw, 3.6rem)"
    fontWeight: 300
    lineHeight: 1.04
    letterSpacing: "-0.022em"
  h2:
    fontFamily: "Newsreader, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(1.85rem, 1.45rem + 1.5vw, 2.6rem)"
    fontWeight: 300
    lineHeight: 1.1
    letterSpacing: "-0.018em"
  h3:
    fontFamily: "Newsreader, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(1.5rem, 1.3rem + 0.9vw, 2.05rem)"
    fontWeight: 300
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  sub:
    fontFamily: "Newsreader, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(1.3rem, 1.15rem + 0.5vw, 1.55rem)"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "-0.005em"
  title:
    fontFamily: "Newsreader, Iowan Old Style, Georgia, serif"
    fontSize: "1.15rem"
    fontWeight: 400
    lineHeight: 1.3
  body:
    fontFamily: "Lato, Helvetica Neue, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  ui:
    fontFamily: "Lato, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.015em"
  meta:
    fontFamily: "Lato, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.01em"
  micro:
    fontFamily: "Lato, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.3
rounded:
  none: "0"
  ring: "50%"
spacing:
  gutter: "clamp(1rem, 4vw, 3.25rem)"
  section: "clamp(3rem, 6vw, 5rem)"
  band: "clamp(2.5rem, 5vw, 4.25rem)"
  page-width: "88rem"
  text-width: "35rem"
components:
  header:
    backgroundColor: "{colors.paper}"
    signatureBackgroundColor: "{colors.wall}"
    textColor: "{colors.ink}"
  callout-ring:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.sanguine}"
    rounded: "{rounded.ring}"
    size: "1.75rem"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "2.75rem"
  contact-band:
    backgroundColor: "{colors.wall}"
    textColor: "{colors.ink}"
  footer:
    backgroundColor: "{colors.night}"
    textColor: "{colors.wash}"
---

# Design System: Guénola SAHUT website

`src/styles/website.css` is the source of the values. This file explains how to use them. `PRODUCT.md` holds the product facts.

## Overview

The site is the studio of a painter who studied architecture. The pages are sheets of white watercolour paper. The brand colour is a wall of the studio. The home page opens on her watercolour board of the studio: numbered callouts on the drawing lead to the parts of the site.

The works and the drawings of the artist carry the colour. The interface uses thin rules, numbered rings and one accent. It has no ornament of its own.

The studio is full, and the site is full. A page shows several works together, as on the walls of the studio. The small drawings of the studio board, with the handwriting of the artist, illustrate the parts of a page that have text only. Bands of colour across the page separate the parts.

## Colours and surfaces

| Token | Value | Use |
| --- | --- | --- |
| `--colour-paper` | `#ffffff` | Page ground, plan, popovers, rings and white mats |
| `--colour-stone` | `#efebe2` | Studio perspective, selected bands and gallery view switch |
| `--colour-wash` | `#e7edef` | Preview notice background and main text on night |
| `--colour-wall` | `#88a2aa` | Fixed brand background and footer labels |
| `--colour-night` | `#1e2c31` | Footer and enlarged artwork viewer |
| `--colour-ink` | `#152024` | Main text, controls and focus on light surfaces and wall |
| `--colour-muted` | `#4d585c` | Secondary text on paper, stone and wash |
| `--colour-sanguine` | `#9e3c20` | Rings, active gallery tabs, list markers and accents on light surfaces |
| `--colour-rule` | `#d1ccc2` | Decorative 1 px rules and paper edges |
| `--colour-rule-wall` | Ink at 22% opacity | Decorative 1 px rules on wall |

Components inherit `--surface-text`, `--surface-muted`, `--surface-accent` and `--surface-rule` from their surface. On the wall all three text roles use ink. Only the original logo and icon use white on the wall. The wall has a light gradient over the fixed brand colour. The theme colour in the HTML metadata uses the same fixed value.

### Contrast

These ratios use WCAG 2.2 relative luminance on the solid palette values. The AA minimum is 4.5:1 for normal text and 3:1 for large text and control indicators. Ink on the wall is measured against the base colour before its light texture. Focus uses the main text colour. Rules and picture frames are decorative. Active states and button outlines use a contrasting colour.

| Background | Main text and focus | Secondary text | Accent |
| --- | --- | --- | --- |
| Paper | Ink 16.61:1 | Muted 7.33:1 | Sanguine 6.73:1 |
| Stone | Ink 13.97:1 | Muted 6.16:1 | Sanguine 5.66:1 |
| Wash | Ink 14.05:1 | Muted 6.20:1 | Sanguine 5.69:1 |
| Wall | Ink 6.17:1 | Ink 6.17:1 | Ink 6.17:1 |
| Night | Wash 12.16:1 | Wall 5.34:1 | Paper 14.39:1 |
| Ink, inverted light control | Paper 16.61:1 | | |
| Wash, inverted viewer control | Night 12.16:1 | | |
| Sanguine, active callout | Paper 6.73:1 | | |

Over a black image, the sticky navigation’s 90% paper background has minimum ratios of 13.25:1 for ink, 5.84:1 for muted and 5.37:1 for sanguine.

On wall, paper gives 2.69:1, muted gives 2.72:1 and sanguine gives 2.50:1. These colours are unsuitable for text or controls on wall. Sanguine on night gives 2.14:1.

### Surface map

Every page has a paper header with the original signature on a wall-colour plaque, and a night footer. Preview builds add a wash notice above the header.

| Page | Surfaces between header and footer |
| --- | --- |
| Home | Paper plan, stone studio, paper creation heading and oil introduction, wall oil hang, paper watercolours, stone sanguines, paper workshops, wall contact |
| `/huile` | Paper introduction and series, wall oil alcove, stone testimonials, wall contact |
| `/huile/galerie` | Paper chapters and sticky navigation, wall behind monumental oils in the `Accrochage` view |
| `/aquarelle` | Paper introduction and opening hang, stone house portraits, paper life portraits, stone towns and landscapes, wall contact |
| Watercolour commissions and `/sanguine` | Paper introduction, gallery and order steps, stone testimonials when present, paper prices, wall contact |
| `/stages` | Paper introduction, agenda, workshops and studio photographs, stone testimonials, paper booking notes, wall contact |
| `/moi` | Paper biography, stone career |
| Artwork | Wall for oil or paper for other techniques, paper pagination, night viewer |
| Legal pages | Paper content |
| `/404` | Wall with the studio sign in a white mat |

## Typography

Newsreader is the serif face. Use weight 300 for display headings and 400 for reading sizes and individual artwork titles. Lato is the face for running text, controls, labels and numbers. Use bold for key labels, numbered rings and career years.

| Token | Size | Line height | Tracking | Use |
| --- | --- | --- | --- | --- |
| `--text-display` | `clamp(2.4rem, 1.7rem + 2.5vw, 3.6rem)` | 1.04 | -0.022 em | Main headings |
| `--text-h2` | `clamp(1.85rem, 1.45rem + 1.5vw, 2.6rem)` | 1.10 | -0.018 em | Section headings, home techniques and legal page titles |
| `--text-h3` | `clamp(1.5rem, 1.3rem + 0.9vw, 2.05rem)` | 1.15 | -0.01 em | Gallery chapters, workshops, artwork page titles, contact and mobile menu links |
| `--text-sub` | `clamp(1.3rem, 1.15rem + 0.5vw, 1.55rem)` | 1.25 | -0.005 em | Block headings, series cards, introductory quotations and single testimonials |
| `--text-title` | `1.15rem` | 1.30 | Default | Artwork labels, studio place names, dates in the agenda, prices and grouped testimonials |
| `--text-body` | `1rem` | 1.65 | Default | Running text |
| `--text-ui` | `0.9375rem` | 1.40 | 0.015 em | Navigation, controls, link lists and footer links |
| `--text-meta` | `0.875rem` | 1.40 | 0.01 em | Counts, dimensions, attributions, captions and the preview notice |
| `--text-micro` | `0.75rem` | 1.30 | 0.12 em for caps | Footer labels, chapter tab counts, mobile preview notice and ring numbers |

- Italic Newsreader is for artwork titles and the artist's words in quotations and studio labels.
- Full uppercase is for footer labels. The active mobile navigation item stays upright and carries a sanguine underline.
- Use tabular numerals for counts, dimensions, dates, prices and ring numbers.
- Limit running text to 35 rem where the page layout sets a text column.

## Layout

- The page is 88 rem wide at most, with a gutter of 1 rem to 3.25 rem.
- A band is a surface across the whole width of the window. Its content keeps the page width. `.band-stone` and `.wall` set the band surface. The page ground is paper. `.band-bleed` extends a block inside the page container to the edges of the window. `--space-band` is the padding of a band and `--space-section` is the space between two parts.
- No row is half empty. A block of text has a wall of works, a photograph or a vignette beside it.
- A salon hang (`Hang.astro`) shows several works on one wall. `src/utilities/hang.ts` computes it from the proportions of the images: columns of one or two works from 48 rem, rows below. No work is cropped. One link holds a work and its title. From 48 rem the titles share a line below the wall. Below 48 rem each title sits under its work. From 48 rem a wall with one or two works limits the height of the images to the smaller of 85% of the viewport height and 44 rem. With `direction="rows"` the works are in rows that fill the width: the commission pages use it.
- An inner page opens with its title, its introduction and, when there is one, a work, a wall of works, a photograph or a vignette beside them. From 62 rem they are in two columns. Below, the order is: title, image, text.
- The page "À propos" has three chapters. Each chapter has a photograph of the artist beside its text. The side of the photograph alternates from 62 rem.
- From 56 rem the testimonials and the career have two columns: the heading and a vignette, then the content. Several testimonials use two or three columns of text. One testimonial alone is large.
- Galleries use rows of equal height (16 rem, then 24 rem from 64 rem). Below 40 rem they use two columns. No image is cropped.
- A work with a known width of 110 cm or more takes a full row on the wall.
- The home plan keeps its square ratio. Its callouts use positions in percent of the drawing. Below 62 rem the key of the plan is a list below the drawing. From 62 rem the key has the height of the drawing. Each row of the key shows the crop of its place from 72 rem wide and 50 rem high.
- Breakpoints in use: 30, 36, 40, 48 (menu), 52, 56, 60, 62, 64, 68 and 72 rem.

## Elevation & Depth

- `--shadow-canvas` shows the thickness of an oil canvas. The compact gallery index removes this shadow.
- `--shadow-popover` lifts the plan pins, hover cards and open mobile menu.
- A work on paper has one 1 px rule at its edge.
- A vignette on the wall has a straight white mat with 0.6 rem padding and a 1 px wall rule.
- Decorative 1 px rules separate sections. They inherit `--surface-rule`.

## Shapes

- All corners are square. The only round shape is the callout ring.
- Photographs may be cropped by their frame. Works are never cropped.

## Components

### Controls and links

- Buttons have square corners, a 1 px border in the main text colour and a height of at least 2.75 rem. Hover and expanded controls use inverted colours. The gallery switch uses a stone track with a paper fill and ink border for the pressed choice.
- Primary links use a 1 px accent underline and an arrow in the text colour. Agenda rows use their row rule in place of the underline and share the same arrow. The arrow moves 0.25 em on hover.
- Inline and jump links use 1 px underlines. Prose links use the text colour and quiet link lists use the surface rule. On hover, links use the surface accent. Underlined links on the wall use a 2 px underline on hover.
- Navigation and artwork links have no default underline. Artwork titles gain a 1 px accent underline on hover.
- Focus indicators use a 2 px outline in the main text colour with a 3 px offset. Sticky gallery links use a 2 px inner offset.

### Navigation

- The shared header is on paper, with the original logo and emblem on a compact wall-colour plaque. The five section labels and the counts sit in ink on paper.
- The active desktop header link has a 1.5 px sanguine bar. Below 48 rem a "Menu" button opens a paper index. The active mobile link has a 2 px sanguine bar. The index scrolls on short screens. Without JavaScript the list stays visible.
- The oil gallery has a chapter navigation that stays in view. The right edge fades when the tabs extend past it. The current chapter has a 2 px sanguine underline.

### Studio plan (home page)

- Each place of the plan is one link. It holds the row of the key, the ring on the drawing and the preview card. So the keyboard meets each place once.
- The preview card appears on hover and on keyboard focus, from 62 rem and on a device with a pointer that can hover.
- The words of the key are the words of the drawing ("Peintures à l’huile", "Grande table centrale").
- The plan and the order steps share the 28 px paper ring. Interactive plan rings invert on hover or focus. On load the pins appear one after the other. With reduced motion they are present at once.

### Vignette

- A vignette (`Vignette.astro`) is a small drawing of the studio board with its handwritten label. `scripts/make-studio-vignettes.sh` cuts the vignettes out of the scan of the board into `src/assets/atelier/plan/vignettes/`.
- The paper of a vignette is white, and the image uses `mix-blend-mode: multiply`: the paper takes the colour of the surface. Do not put an element that isolates the blending (a transform, a filter, `container-type`) between a vignette and its surface.
- On the wall the multiply mode makes the drawing too dark. Use the `sheet` option there.
- A vignette is decorative: its `alt` is empty. Give it an `alt` only when it is the only content that carries a meaning.
- Use a vignette where the subject of the drawing agrees with the text: the oil paints for the oil wall, the watercolour box for the watercolours, the file shelf for the prices, the outdoor easel for a workshop without a photograph, the studio sign for the page that is not found.

### Home walls

- "Mes créations" has one wall for each technique: oil paintings on the wall colour, watercolours on white, sanguines on stone. `src/utilities/home.ts` holds the list of the works of each wall. A work that is not in the build is replaced by the next work of the same technique. A technique without works shows its heading and its link only.
- The workshop block shows the next dates from the workshop data.

### Cartel

- The label of a work: its title in italic Newsreader, then the technique and the dimensions in Lato. It has no box.

### Artwork page

- The work, its label and its actions fit in one viewport.
- "Agrandir" opens a `dialog` on a night background. "Voir le détail" shows the image at full size and lets the visitor scroll.

### Preview notice

- Every preview page shows the "Version de travail" strip above the header on a wash background. If the page shows unvalidated images, the strip tells the visitor that the artist still needs to check the colours and framing. On other preview pages it identifies the site as a test version. Production pages omit the strip.

## Do's and Don'ts

### Do:

- Show each work whole.
- Use the words and the drawings of the artist before any new decoration.
- Keep touch targets at 44 px or more.
- Keep every motion optional: `prefers-reduced-motion` removes it.

### Don't:

- Do not redraw or recolour the logo.
- Do not use `object-fit: cover` or a fixed frame on a work.
- Do not change the ground of the page: the paper of the studio drawing is white. Colour comes from the bands, the works and the vignettes.
- Do not leave a block of text alone on a wide row.
- Do not draw new decoration. A vignette is always a part of the studio board.
- Do not state a number of works in the text: the build counts them.
- Do not write facts that the content, the catalogue or an image does not show.

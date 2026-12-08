---
name: Guénola SAHUT website
description: The studio of an architect-painter, full of her works and of her own drawings.
colors:
  wall: "#88a2aa"
  ink: "#152024"
  night: "#1e2c31"
  deep: "#354b53"
  muted: "#4a5a60"
  white: "#ffffff"
  paper: "#fbfaf7"
  wash: "#e7edef"
  rule: "#d3dadc"
  sanguine: "#9e3c20"
  clay: "#f4e3d7"
  footer-text: "#e3eaec"
  footer-label: "#96b0b8"
typography:
  page-title:
    fontFamily: "Newsreader, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(2.5rem, 1.8rem + 2.6vw, 3.75rem)"
    fontWeight: 300
    lineHeight: 1.1
    letterSpacing: "-0.022em"
  section-title:
    fontFamily: "Newsreader, Iowan Old Style, Georgia, serif"
    fontSize: "clamp(1.9rem, 1.5rem + 1.6vw, 2.75rem)"
    fontWeight: 300
    lineHeight: 1.1
    letterSpacing: "-0.018em"
  block-title:
    fontFamily: "Newsreader, Iowan Old Style, Georgia, serif"
    fontSize: "1.4rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0em"
  work-title:
    fontFamily: "Newsreader, Iowan Old Style, Georgia, serif"
    fontSize: "1.2rem"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "0em"
  body:
    fontFamily: "Lato, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.03125rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  label:
    fontFamily: "Lato, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.01em"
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
    backgroundColor: "{colors.wall}"
    textColor: "{colors.ink}"
  callout-ring:
    backgroundColor: "{colors.white}"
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
    textColor: "{colors.footer-text}"
---

# Design System: Guénola SAHUT website

`src/styles/website.css` is the source of the values. This file explains how to use them. `PRODUCT.md` holds the product facts.

## Overview

The site is the studio of a painter who studied architecture. The pages are sheets of white watercolour paper. The brand colour is a wall of the studio. The home page opens on her watercolour board of the studio: numbered callouts on the drawing lead to the parts of the site.

The works and the drawings of the artist carry the colour. The interface uses thin rules, numbered rings and one accent. It has no ornament of its own.

The studio is full, and the site is full. A page shows several works together, as on the walls of the studio. The small drawings of the studio board, with the handwriting of the artist, illustrate the parts of a page that have text only. Bands of colour across the page separate the parts.

## Colors

### Primary

- **wall** is the brand colour `#88A2AA`. It is fixed. It is a background only: the header, the surface behind an oil painting and the contact band. The text on it is **ink**. Only the logo is white on it.

### Secondary

- **sanguine** is the red chalk of the sanguine drawings. It marks the callout rings, the numbers, the current item of a navigation, the list markers and the underline of a link on hover. Do not use it for backgrounds or for text on the wall (contrast ratio 2.50:1).
- **clay** is a wash of the red chalk. It is the surface of a band: the testimonials and the sanguine wall of the home page. A rule on clay uses `--colour-rule-clay`.

### Neutral

- **paper** is the page. **white** is the surface of a band (the studio text and the watercolour wall of the home page, a series of the watercolour page, the career) and of the mat around a work on paper.
- **wash** is a pale tint of the wall: the "Version de travail" strip and the active side of the view switch of a gallery.
- **ink** is the text. **deep** and **muted** are for secondary text. **rule** is for 1 px rules only.
- **night** is the footer, with **footer-text** and **footer-label**.

### Named Rules

- **Wall rule.** Never put white or sanguine text on the wall.
- **Band rule.** Two bands that touch have different surfaces: paper, white, wall, clay, then the night footer. Clay is for a band only. It is never the ground of a whole page.
- **Contrast rule.** The header comment of `src/styles/website.css` lists the contrast ratio of each text and background pair. Add each new pair to it. The minimum is WCAG 2.2 level AA.

## Typography

- **Newsreader** (variable, optical sizes 6 to 72) is for titles. Titles are upright and light (weight 300).
- **Lato** is the typeface of the logo. It is for text, labels, navigation and numbers.
- Italic Newsreader has two uses only: the title of a work, and the words of the artist herself (her quotations, the labels of her studio drawing).
- A line of text is 35 rem wide at most (about 80 characters).

### Named Rules

- **No small capitals label above a title.** The parent page is a plain link above the title.
- **Numbers carry a sequence.** Use a numbered ring only for the callouts of the plan and the steps of an order.

## Layout

- The page is 88 rem wide at most, with a gutter of 1 rem to 3.25 rem.
- A band is a surface across the whole width of the window. Its content keeps the page width. `.band-white`, `.band-clay` and `.wall` set the surface. `.band-bleed` extends a block inside the page container to the edges of the window. `--space-band` is the padding of a band and `--space-section` is the space between two parts.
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

- One shadow, `--shadow-canvas`, is for an oil painting on the wall: a canvas has a thickness.
- A work on paper has no shadow. It has a 1 px rule and a white mat.
- A vignette on the wall is a sheet of white paper (`sheet`): it has a small shadow and a rotation of 1.5 degrees.
- No other surface has a shadow. Rules of 1 px separate the parts of a page.

## Shapes

- All corners are square. The only round shape is the callout ring.
- Photographs may be cropped by their frame. Works are never cropped.

## Components

### Buttons

- A button has a 1 px ink border, square corners and a height of 2.75 rem at least: "Menu", "Agrandir", "Voir le détail", "Fermer", and the view switch of a gallery.
- The main action of a block is an arrow link: text with a 1 px underline and an arrow that moves 0.25 em on hover.

### Navigation

- The header is a band of wall with the logo, the five sections and the number of works of each technique.
- Below 48 rem a "Menu" button opens the list. Without JavaScript the list stays visible.
- The oil gallery has a chapter navigation that stays in view. The current chapter has a 2 px sanguine underline.

### Studio plan (home page)

- Each place of the plan is one link. It holds the row of the key, the ring on the drawing and the preview card. So the keyboard meets each place once.
- The preview card appears on hover and on keyboard focus, from 62 rem and on a device with a pointer that can hover.
- The words of the key are the words of the drawing ("Peintures à l’huile", "Grande table centrale").
- On load the rings appear one after the other. With reduced motion they are present at once.

### Vignette

- A vignette (`Vignette.astro`) is a small drawing of the studio board with its handwritten label. `scripts/make-studio-vignettes.sh` cuts the vignettes out of the scan of the board into `src/assets/atelier/plan/vignettes/`.
- The paper of a vignette is white, and the image uses `mix-blend-mode: multiply`: the paper takes the colour of the surface. Do not put an element that isolates the blending (a transform, a filter, `container-type`) between a vignette and its surface.
- On the wall the multiply mode makes the drawing too dark. Use the `sheet` option there.
- A vignette is decorative: its `alt` is empty. Give it an `alt` only when it is the only content that carries a meaning.
- Use a vignette where the subject of the drawing agrees with the text: the oil paints for the oil wall, the watercolour box for the watercolours, the file shelf for the prices, the outdoor easel for a workshop without a photograph, the studio sign for the page that is not found.

### Home walls

- "Mes créations" has one wall for each technique: oil paintings on the wall colour, watercolours on white, sanguines on clay. `src/utilities/home.ts` holds the list of the works of each wall. A work that is not in the build is replaced by the next work of the same technique. A technique without works shows its heading and its link only.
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

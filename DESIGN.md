---
name: Guénola SAHUT website
description: The colours of the paintings make the site. Each work brings its own wall.
colors:
  paper: "#ffffff"
  ink: "#1c1a24"
  quiet: "#5b5762"
  rule: "#d9d6dc"
  blue: "#365f6b"
  madder: "#8a1346"
  lemon: "#f0c02c"
typography:
  h1:
    fontFamily: "Young Serif, Rockwell, Georgia, serif"
    fontSize: "clamp(2.5rem, 1.75rem + 3.1vw, 4.5rem)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  h2:
    fontFamily: "Young Serif, Rockwell, Georgia, serif"
    fontSize: "clamp(1.875rem, 1.55rem + 1.4vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Ysabeau, Gill Sans, Trebuchet MS, sans-serif"
    fontSize: "clamp(1.125rem, 1.09rem + 0.15vw, 1.1875rem)"
    fontWeight: 450
    lineHeight: 1.5
rounded:
  none: "0"
spacing:
  gutter: "clamp(1rem, 4vw, 3.25rem)"
  section: "clamp(3.5rem, 7vw, 6.5rem)"
  page-width: "88rem"
  text-width: "38rem"
---

# Design System: Guénola SAHUT website

`src/styles/website.css` is the source of the values. This file explains how to use them. `PRODUCT.md` holds the product facts.

## Overview

The artist is a colourist, and she says it first: "La couleur est au cœur de ma vie". Apart from one blue, the site takes its colours from the paintings, by measurement. A visitor goes from one painting to another and the room changes colour.

The motif is the stripe: the awnings of her cafés, the deck chairs, the beach tents of Cabourg.

## Colours and surfaces

`src/utilities/colour.ts` measures four values in each work:

| Value | Definition | Use |
| --- | --- | --- |
| Accent | The liveliest colour of the work | Stripes of the home page, band above the footer |
| Wall | A deep colour (OKLCH lightness 0.33) in the hue of the shadows of the work | Ground of an oil painting and of a room, with white text |
| Wash | A light tint (OKLCH lightness 0.945) | Ground of a work on paper, with ink text |
| Pale | A mean lightness (OKLCH) above 0.697 | The page of a pale oil painting has the wash as its ground: a deep wall crushes it |
| Families | The colour families that cover a visible part of the work | Choice by colour in the gallery |

The lightness of the walls and of the washes is fixed: every hue passes WCAG AA. `scripts/check-colours.mjs` measures the ratios and fails under 4.5:1.

Blue `#365f6b` is the brand colour: buttons on light grounds, footer, ground of the icon of the home screen. It keeps the hue of `#88A2AA`, the blue of the logo of 2019, with a lower lightness (OKLCH 0.46): white text has a contrast of 7.0 instead of 2.7.

Two fixed colours come from paintings:

- Madder `#8a1346`, from the signature in *Fontaine de Provence*: the signature on light grounds only.
- Lemon `#f0c02c`, from *Citrons et azulejos*: everything about the workshops, the preview notice and the page that is not found.

A surface sets `--text`, `--quiet`, `--line`, `--action` and `--on-action`. Components use only these properties, so they work on every ground.

## Typography

- Young Serif for headings, prices and dates. It has one weight. Do not embolden it.
- Ysabeau for everything else. Its small letters are low, so the text size is 1.125 rem or more. Weight 450 for text, 600 to 650 for labels and links.
- Titles of works are in Ysabeau 600, under the work. There is no italic.

## Layout

- The page is 88 rem wide at most.
- An opening (`Opener.astro`) has the text on the left and one whole work on the right. The work touches the right edge of the window. Below 60 rem the image comes first.
- On the home page the painting hangs in the middle of its part of the wall, with a space on each side, and it has the whole height under the stripes. The main heading is larger than on the other pages.
- The works are in full rows of equal height (`Hang.astro`). Each work has its own label below it. No work is cropped. A work alone in a row is lower than the window. On a telephone a work takes at least 30 % of its row (`minPart`): a narrower one gets its own row.
- On `/huile` the series are rooms: panels side by side, without a space between them, each on the wall of its cover. In the gallery a white interval separates the rooms. `hang` in `galerie.md` is the order on the wall: a strong work opens the room, a calm one closes it, and two works of the same strong colour are not neighbours. The boards on white paper close their room (`last`).
- Breakpoints: 48 rem (rows) and 60 rem (columns, navigation).

## Shapes and depth

All corners are square. There is no shadow. A work on paper has a line of 1 px at its edge.

## Components

- Button: filled, at least 3.25 rem high, one for each part. The second action is an underlined link.
- Stripes: the current stripe hangs lower. A short text invites the visitor to choose a colour. The stripes unroll once when the page opens.
- Band above the footer: one thin line with a stripe for each work. It does not compete with the stripes of the home page.
- Agenda: one row for each date, in the order of the calendar, with its duration, its price and its own enquiry.
- Header: the techniques, the workshops and the page about the artist. `/commander` and `/contact` are in the footer only: the pages lead to them with their buttons.
- Language link: beside the menu, on every page. It opens the same page in the other language.
- Close-up (`CloseUp.astro`): the brushwork at full size, under the whole work, on the home page with the words of the artist, and for each step of her way of painting on `/huile`. The place is chosen by eye (`detail` in the catalogue). It is the only case where a part of a work stands alone, and the whole work is always beside it or one link away.
- Diptychs (`Diptychs.astro`): the same person drawn as a child and painted later, on `/sanguine` (`pairs` in `sanguine.md`). Each person fills the window. The caption gives the first name, the technique and the year that the artist wrote on the drawing.
- To scale (`ToScale.astro`): a work above a sofa of 2 m, only when its dimensions are known. The formats to order are drawn to scale with an A4 sheet.
- Video (`Video.astro`): an image of the site with a play mark. The player of YouTube comes only when the visitor starts the video, so the pages load nothing from another site.
- Mail help (`MailHelp.astro`): it appears only if the window keeps the focus after a click on an email link, because no mail program opened. It shows the address and copies it.
- Page about the artist: her own first words open the page. The places where she exhibited stand beside the film of an exhibition.
- Contact: the button opens a message with the subject and, for a commission, the questions that the artist needs answered. The address and the telephone number stay visible as text. The footer shows them only on the pages without this part.
- Vignette: a small drawing of the studio board. Use it only where the subject of the drawing agrees with the text. The site uses four: the paint box and the oil tubes beside the materials of the workshops, the painter at her desk in the contact part, and the sign on the page that is not found. They take the place of icons: do not add an icon set.

## Motion

Each motion says something about the work of the artist. There is no other one: no text that slides in on scroll, no parallax.

- The stripes unroll once when the home page opens.
- The opening of the home page goes once through the paintings, one every 7 seconds, and the wall changes with the painting. It waits under the pointer, a choice stops it, and a button pauses it.
- A painting moves from its place in a list to its own page, and back (view transitions between pages).
- On `/sanguine` the drawing of the child is there first. The young man appears beside it.
- The signature of the footer signs itself, stroke after stroke, in the order of the hand (`SignedSignature.astro`).

`prefers-reduced-motion` stops all of it. Without JavaScript everything is visible from the start.

## Rules

- Show each work whole. Do not use `object-fit: cover` on a work, except on a close-up. It is allowed on a photograph of the workshops.
- Do not add a colour that does not come from a painting. The brand blue is the only exception.
- Do not put two saturated grounds of the same hue one after the other.
- Do not state a number of works in the text: the build counts them.
- Do not write facts that the content, the catalogue or an image does not show.
- Touch targets are 44 px or more. A telephone shows eight stripes instead of twelve for this reason.
- Do not alternate the side of the images from one part to the next: the text stays on the left.
- Do not enlarge a testimonial into a coloured band.
- Say a practical fact once on a page (hours, address, lunch).

// The colours of a work, measured in its image when the catalogue is loaded.
//
// The site takes its colours from the paintings:
// - `accent`: the liveliest colour of the work, for its stripe;
// - `wall`: a deep wall for an oil painting. Its hue comes from the shadows of the work, and
//   differs from the hue of the accent when the work allows it, so that the accent stands out.
//   A blue work keeps a blue wall;
// - `wash`: a light tint for a work on paper, from its skies and its trees when it has some;
// - `families`: the colour families that cover a visible part of the work, for the gallery;
// - `pale`: a light painting, for example a beach at noon. A deep wall crushes it: its page has
//   the wash as its ground.
//
// The calculation uses the OKLCH colour space. The walls and the washes have a fixed
// lightness. So white text on every wall and ink text on every wash pass WCAG AA:
// scripts/check-colours.mjs checks the extreme hues.
import sharp from 'sharp';

export const colourFamilies = ['rouges', 'ocres', 'jaunes', 'verts', 'bleus'] as const;
export type ColourFamily = (typeof colourFamilies)[number];

export interface WorkColours {
  accent: string;
  wall: string;
  wash: string;
  families: ColourFamily[];
  pale: boolean;
}

interface Colour {
  lightness: number;
  chroma: number;
  hue: number;
}

interface Cluster extends Colour {
  // Part of the image, from 0 to 1.
  share: number;
}

type Point = [number, number, number];

export const wallLightness = 0.33;
export const washLightness = 0.945;
// Mean lightness (OKLCH) above which a work is pale.
const paleLightness = 0.697;

function toLinear(channel: number) {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function toOklab(red: number, green: number, blue: number): Point {
  const [r, g, b] = [toLinear(red), toLinear(green), toLinear(blue)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

// sRGB hexadecimal notation. The chroma decreases until the colour fits in sRGB.
export function toHex({ lightness, chroma, hue }: Colour): string {
  for (let c = chroma; ; c -= 0.004) {
    const a = Math.max(c, 0) * Math.cos((hue * Math.PI) / 180);
    const b = Math.max(c, 0) * Math.sin((hue * Math.PI) / 180);
    const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const channels = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
    if (c > 0 && channels.some((value) => value < -0.0005 || value > 1.0005)) continue;
    return `#${channels.map((value) => {
      const limited = Math.min(Math.max(value, 0), 1);
      const encoded = limited <= 0.0031308 ? limited * 12.92 : 1.055 * limited ** (1 / 2.4) - 0.055;
      return Math.round(encoded * 255).toString(16).padStart(2, '0');
    }).join('')}`;
  }
}

// The hue and the chroma count more than the lightness.
function distance(first: Point, second: Point) {
  return (first[0] - second[0]) ** 2 + 4 * (first[1] - second[1]) ** 2 + 4 * (first[2] - second[2]) ** 2;
}

// Groups the pixels in 8 colours (k-means). The first centres are the median lightness, then
// each time the pixel that is the farthest from the others: the result is always the same.
function clusters(points: Point[]): Cluster[] {
  const sorted = points.toSorted((first, second) => first[0] - second[0]);
  let centres: Point[] = [sorted[sorted.length >> 1]];
  const nearest = points.map((point) => distance(point, centres[0]));
  while (centres.length < 8) {
    const farthest = nearest.indexOf(Math.max(...nearest));
    const centre = points[farthest];
    centres.push(centre);
    points.forEach((point, index) => { nearest[index] = Math.min(nearest[index], distance(point, centre)); });
  }
  let sizes: number[] = [];
  for (let round = 0; round < 14; round += 1) {
    const sums = centres.map((): Point => [0, 0, 0]);
    sizes = centres.map(() => 0);
    for (const point of points) {
      const distances = centres.map((centre) => distance(point, centre));
      const index = distances.indexOf(Math.min(...distances));
      sizes[index] += 1;
      for (const axis of [0, 1, 2] as const) sums[index][axis] += point[axis];
    }
    centres = centres.map((centre, index) =>
      (sizes[index] ? sums[index].map((sum) => sum / sizes[index]) as Point : centre));
  }
  return centres.map(([lightness, a, b], index) => ({
    lightness,
    chroma: Math.hypot(a, b),
    hue: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
    share: sizes[index] / points.length,
  })).filter(({ share }) => share > 0);
}

// Difference between two colours in hexadecimal notation, to sort works by likeness.
export function colourDifference(first: string, second: string) {
  const [one, two] = [first, second].map((colour) =>
    toOklab(...[1, 3, 5].map((index) => Number.parseInt(colour.slice(index, index + 2), 16)) as Point));
  return distance(one, two);
}

function hueDistance(first: number, second: number) {
  const difference = Math.abs(first - second) % 360;
  return Math.min(difference, 360 - difference);
}

// A dark yellow or ochre is a brown or an olive: it dulls a painting.
const isMuddy = (hue: number) => hue > 42 && hue < 118;

function family({ hue }: Colour): ColourFamily {
  if (hue >= 340 || hue < 42) return 'rouges';
  if (hue < 84) return 'ocres';
  if (hue < 107) return 'jaunes';
  if (hue < 175) return 'verts';
  return 'bleus';
}

const best = (candidates: Cluster[], score: (cluster: Cluster) => number) =>
  candidates.toSorted((first, second) => score(second) - score(first))[0];

export async function workColours(image: string): Promise<WorkColours> {
  const pixels = await sharp(image).resize(64, 64, { fit: 'fill' }).removeAlpha().toColourspace('srgb').raw().toBuffer();
  const points: Point[] = [];
  for (let index = 0; index < pixels.length; index += 3) {
    points.push(toOklab(pixels[index], pixels[index + 1], pixels[index + 2]));
  }
  const colours = clusters(points);
  const accent = best(colours, ({ chroma, share }) => chroma * share ** 0.3);
  const shadows = colours.filter(({ lightness, share }) => lightness < 0.72 && share > 0.02);
  const shadow = best(shadows.length > 0 ? shadows : colours, ({ hue, chroma, share }) =>
    share ** 0.6 * (Math.min(chroma, 0.13) + 0.008)
    * (isMuddy(hue) ? 0.12 : 1)
    * (family(accent) !== 'bleus' && hueDistance(hue, accent.hue) < 40 ? 0.35 : 1));
  const hue = isMuddy(shadow.hue) ? (shadow.hue < 70 ? 35 : 130) : shadow.hue;
  const tint = best(colours, ({ hue, chroma, share }) => share ** 0.5 * chroma * (hue < 107 || hue > 340 ? 0.3 : 1));
  const chroma = Math.min(Math.max(shadow.chroma * 1.25, 0.045), 0.1);
  // Her blues are quiet next to the warm colours: they count from a lower chroma.
  const families = new Set(colours
    .filter((cluster) => cluster.chroma > (family(cluster) === 'bleus' ? 0.045 : 0.065) && cluster.share > 0.07)
    .map(family));
  if (accent.chroma > 0.05) families.add(family(accent));

  return {
    accent: toHex(accent),
    wall: toHex({ lightness: wallLightness, chroma, hue }),
    wash: toHex({ lightness: washLightness, chroma: 0.03, hue: tint.hue }),
    families: colourFamilies.filter((name) => families.has(name)),
    pale: points.reduce((sum, [lightness]) => sum + lightness, 0) / points.length > paleLightness,
  };
}

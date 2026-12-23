// Checks the text contrast of the site (WCAG 2.2): white on the walls, ink on the washes and
// the fixed colours of src/styles/website.css. The walls and the washes come from the works, so
// the check goes through every hue at the lowest and the highest chroma of colour.ts.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { toHex, wallLightness, washLightness } from '../src/utilities/colour.ts';

const styles = await readFile(new URL('../src/styles/website.css', import.meta.url), 'utf8');
const colour = (name) => styles.match(new RegExp(`--colour-${name}: (#[0-9a-f]{6})`))[1];

const channels = (hex) => [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16));
function luminance(hex) {
  const [red, green, blue] = channels(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}
function contrast(first, second) {
  const [light, dark] = [luminance(first), luminance(second)].toSorted((one, two) => two - one);
  return (light + 0.05) / (dark + 0.05);
}
// White with an opacity of 84 %, on a ground: --quiet on the walls.
const quietWhite = (ground) =>
  `#${channels(ground).map((channel) => Math.round(255 * 0.84 + channel * 0.16).toString(16).padStart(2, '0')).join('')}`;

const lowest = {};
function check(name, first, second) {
  const ratio = contrast(first, second);
  assert.ok(ratio >= 4.5, `${name}: ${first} on ${second} has a contrast of ${ratio.toFixed(2)}, below 4.5.`);
  lowest[name] = Math.min(lowest[name] ?? Infinity, ratio);
}

const [ink, quiet, blue, madder, lemon] = ['ink', 'quiet', 'blue', 'madder', 'lemon'].map(colour);
check('ink on white', ink, '#ffffff');
check('quiet on white', quiet, '#ffffff');
check('madder on white', madder, '#ffffff');
check('blue on white', blue, '#ffffff');
check('quiet white on blue', quietWhite(blue), blue);
check('ink on lemon', ink, lemon);
for (let hue = 0; hue < 360; hue += 5) {
  for (const chroma of [0.045, 0.1]) {
    const wall = toHex({ lightness: wallLightness, chroma, hue });
    check('white on a wall', '#ffffff', wall);
    check('quiet white on a wall', quietWhite(wall), wall);
  }
  const wash = toHex({ lightness: washLightness, chroma: 0.03, hue });
  check('ink on a wash', ink, wash);
  check('quiet on a wash', quiet, wash);
  check('madder on a wash', madder, wash);
  check('blue on a wash', blue, wash);
}
for (const [name, ratio] of Object.entries(lowest)) console.log(`${name}: ${ratio.toFixed(2)}`);

import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import sharp from 'sharp';

// The close-up of a work: a part of the image at its full size, where the brushwork is visible.
// It covers 62 % of the width at most. A close-up less than 1000 pixels wide would look blurred
// across the window: the function makes none.
const share = 0.62;
const smallest = 1000;
const largest = 1400;
const proportions = 1.7;

export async function closeUp(source: string, [x, y]: [number, number], target: string) {
  const { width, height } = await sharp(source).metadata();
  const detailWidth = Math.round(Math.min(width * share, largest, height * 0.8 * proportions));
  if (detailWidth < smallest) return undefined;
  const detailHeight = Math.round(detailWidth / proportions);
  const start = (centre: number, length: number, total: number) =>
    Math.round(Math.min(Math.max(centre * total - length / 2, 0), total - length));
  await mkdir(dirname(target), { recursive: true });
  await sharp(source)
    .extract({ left: start(x, detailWidth, width), top: start(y, detailHeight, height), width: detailWidth, height: detailHeight })
    .webp({ quality: 95 })
    .toFile(target);
  return target;
}

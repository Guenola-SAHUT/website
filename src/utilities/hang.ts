// Layout of a salon hang: several works on one wall, close together, each one whole.
//
// The works keep their order. The layout puts them in groups: columns of stacked works on a
// wide wall, rows of works side by side on a narrow wall. Every column has the height of the
// wall, and every row has its width, so the hang is a full rectangle. The catalogue has no
// dimensions for most works: the sizes come from the proportions of the images only.
//
// All lengths are fractions of the width of the wall.

export interface HangBox {
  x: number;
  y: number;
  width: number;
}

export interface HangLayout {
  // Width of the wall divided by its height.
  aspect: number;
  boxes: HangBox[];
}

interface HangOptions {
  // Wanted proportions of the wall.
  aspect: number;
  // Space between two works.
  gap: number;
  // `columns` stacks the works of a group, `rows` sets them side by side.
  direction: 'columns' | 'rows';
  // Largest number of works in one group.
  maxGroup?: number;
}

// Every way to cut `count` works, in order, into groups of `maxGroup` works at most.
function groupings(count: number, maxGroup: number): number[][] {
  if (count === 0) return [[]];
  const result: number[][] = [];
  for (let size = 1; size <= Math.min(maxGroup, count); size += 1) {
    for (const rest of groupings(count - size, maxGroup)) result.push([size, ...rest]);
  }
  return result;
}

function layout(ratios: number[], sizes: number[], gap: number, direction: HangOptions['direction']): HangLayout {
  const groups: number[][] = [];
  let index = 0;
  for (const size of sizes) {
    groups.push(ratios.slice(index, index + size));
    index += size;
  }
  const boxes: HangBox[] = [];

  if (direction === 'rows') {
    let y = 0;
    for (const group of groups) {
      const height = (1 - (group.length - 1) * gap) / group.reduce((sum, ratio) => sum + ratio, 0);
      let x = 0;
      for (const ratio of group) {
        boxes.push({ x, y, width: ratio * height });
        x += ratio * height + gap;
      }
      y += height + gap;
    }
    return { aspect: 1 / (y - gap), boxes };
  }

  // Columns: a column of height H with k works has the width (H - (k - 1) gap) / S, where S
  // is the sum of 1 / ratio of its works. The widths and the gaps add up to 1.
  const inverse = groups.map((group) => group.reduce((sum, ratio) => sum + 1 / ratio, 0));
  const height = (1 - (groups.length - 1) * gap + gap * groups.reduce((sum, group, column) => sum + (group.length - 1) / inverse[column], 0))
    / inverse.reduce((sum, value) => sum + 1 / value, 0);
  let x = 0;
  groups.forEach((group, column) => {
    const width = (height - (group.length - 1) * gap) / inverse[column];
    let y = 0;
    for (const ratio of group) {
      boxes.push({ x, y, width });
      y += width / ratio + gap;
    }
    x += width + gap;
  });
  return { aspect: 1 / height, boxes };
}

// The grouping whose wall is closest to the wanted proportions, without very small works
// beside very large ones.
export function hang(ratios: number[], { aspect, gap, direction, maxGroup = 2 }: HangOptions): HangLayout {
  let best: { score: number; layout: HangLayout } | undefined;
  for (const sizes of groupings(ratios.length, maxGroup)) {
    const candidate = layout(ratios, sizes, gap, direction);
    const areas = candidate.boxes.map(({ width }, index) => width * width / ratios[index]);
    const score = Math.abs(Math.log(candidate.aspect / aspect))
      + 0.12 * Math.log(Math.max(...areas) / Math.min(...areas));
    if (!best || score < best.score) best = { score, layout: candidate };
  }
  return best?.layout ?? { aspect, boxes: [] };
}

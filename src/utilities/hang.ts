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
  // Smallest part of a row that a work can take. A work that would be narrower gets another row.
  minPart?: number;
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

// A row contributes its height and a gap. A column contributes its width at the
// wanted wall height and a gap. In either direction these contributions add up.
function groupSpans(ratios: number[], { aspect, gap, direction, maxGroup = 2 }: HangOptions): number[][] {
  return ratios.map((_, start) => {
    let sum = 0;
    return ratios.slice(start, start + maxGroup).map((ratio, index) => {
      sum += direction === 'rows' ? ratio : 1 / ratio;
      return gap + (direction === 'rows' ? 1 - index * gap : 1 / aspect - index * gap) / sum;
    });
  });
}

// For each group count, keep the partition with the smallest total squared
// deviation from the mean span. Compare those partitions using their actual
// wall proportions and the range of artwork sizes.
export function hang(ratios: number[], options: HangOptions): HangLayout {
  const { aspect, gap, direction, maxGroup = 2, minPart = 0 } = options;
  const count = ratios.length;
  if (count === 0) return { aspect, boxes: [] };

  const spans = groupSpans(ratios, options);
  const targetSpan = (direction === 'rows' ? 1 / aspect : 1) + gap;
  let best: { score: number; layout: HangLayout } | undefined;

  for (let groupCount = Math.ceil(count / maxGroup); groupCount <= count; groupCount += 1) {
    // When the gaps alone take up the wall, more columns cannot fit.
    if (direction === 'columns' && groupCount > 1 && (groupCount - 1) * gap >= 1) break;

    const mean = targetSpan / groupCount;
    const steps: number[][] = [];
    let costs = Array<number>(count + 1).fill(Infinity);
    costs[0] = 0;

    for (let group = 1; group <= groupCount; group += 1) {
      const next = Array<number>(count + 1).fill(Infinity);
      const sizes = Array<number>(count + 1).fill(0);
      const remaining = groupCount - group;
      const firstEnd = Math.max(group, count - remaining * maxGroup);
      const lastEnd = Math.min(group * maxGroup, count - remaining);
      for (let end = firstEnd; end <= lastEnd; end += 1) {
        for (let size = 1; size <= Math.min(end, maxGroup); size += 1) {
          const start = end - size;
          const group = ratios.slice(start, end);
          if (Math.min(...group) < minPart * group.reduce((sum, ratio) => sum + ratio, 0)) continue;
          const cost = costs[start] + (spans[start][size - 1] - mean) ** 2;
          if (cost < next[end]) {
            next[end] = cost;
            sizes[end] = size;
          }
        }
      }
      steps.push(sizes);
      costs = next;
    }

    // No partition respects the smallest part with this number of groups.
    if (costs[count] === Infinity) continue;

    let end = count;
    const sizes = steps.reverse().map((step) => {
      const size = step[end];
      end -= size;
      return size;
    }).reverse();
    const candidate = layout(ratios, sizes, gap, direction);
    if (candidate.boxes.some(({ width }) => width <= 0)) continue;
    const areas = candidate.boxes.map(({ width }, index) => width * width / ratios[index]);
    const score = Math.abs(Math.log(candidate.aspect / aspect))
      + 0.12 * Math.log(Math.max(...areas) / Math.min(...areas));
    if (!best || score < best.score) best = { score, layout: candidate };
  }

  return best?.layout ?? layout(ratios, ratios.map(() => 1), gap, 'rows');
}

export interface HangRow {
  // Part of the width of the row that the work takes, without the spaces between the works.
  part: number;
  // Number of works in the row.
  count: number;
}

// Splits the works in full rows. `row` is the wanted proportion of a row (width / height).
export function hangRows(ratios: number[], row: number, maxGroup: number, minPart = 0): HangRow[] {
  const sum = ratios.reduce((total, ratio) => total + ratio, 0);
  const rows = Math.max(1, Math.round(sum / row));
  const { boxes } = hang(ratios, { aspect: sum / rows ** 2, gap: 0, direction: 'rows', maxGroup, minPart });
  const groups: number[][] = [];
  for (const box of boxes) {
    if (box.x === 0) groups.push([]);
    groups.at(-1)!.push(box.width);
  }
  return groups.flatMap((group) => group.map((part) => ({ part, count: group.length })));
}

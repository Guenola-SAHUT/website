import { getCollection } from 'astro:content';
import { getArtwork, portraitPairs, roomWorks, type Artwork } from './artwork';
import { colourDifference } from './colour';

// One page for each work, with its neighbours in the gallery and the works of near colours.
export async function artworkPaths() {
  const works = await getArtwork();
  const pairs = await portraitPairs();
  const groups = (await getCollection('pages', ({ id }) => id === 'huile/galerie'))[0]?.data.galleryGroups ?? [];
  // The oil paintings follow the order of /huile/galerie: the groups in their order,
  // then the other series. The other works follow the gallery of their series page.
  const oils = works.filter((work) => work.data.technique === 'huile');
  const oilOrder = [
    ...groups.flatMap((group) => roomWorks(oils, group, groups)),
    ...oils.filter((work) => !groups.some((group) => group.series.includes(work.data.series))),
  ];
  return works.map((work) => {
    const siblings = work.data.technique === 'huile'
      ? oilOrder
      : works.filter((other) => other.data.series === work.data.series);
    const index = siblings.indexOf(work);
    // The works of the same technique with the nearest colours, except the two neighbours.
    const difference = (other: Artwork) =>
      colourDifference(work.data.colours.accent, other.data.colours.accent)
      + colourDifference(work.data.colours.wall, other.data.colours.wall);
    const related = works
      .filter((other) => other.data.technique === work.data.technique && ![work, siblings[index - 1], siblings[index + 1]].includes(other))
      .toSorted((first, second) => difference(first) - difference(second))
      .slice(0, 4);
    return {
      params: { slug: work.id },
      props: {
        work,
        previous: siblings[index - 1],
        next: siblings[index + 1],
        related,
        // The other portrait of the same person.
        grown: pairs.find(({ child }) => child.id === work.id)?.grown,
        child: pairs.find(({ grown }) => grown.id === work.id)?.child,
      },
    };
  });
}

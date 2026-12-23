import { getEntry } from 'astro:content';
import { getArtwork, pickWorks } from './artwork';

// The works of the home page. Each list shows the available works of a preferred list, then
// other oil paintings when the catalogue does not hold enough of them.
export async function homeWorks() {
  const [works, page] = await Promise.all([getArtwork(), getEntry('pages', 'accueil')]);
  if (!page) throw new Error('Missing page "accueil" (src/content/pages/accueil.md): the home page reads "stripes" and "wall" from it.');
  const isOil = (work: (typeof works)[number]) => work.data.technique === 'huile';
  return {
    works,
    // One stripe for each work. The first work is the one that the page opens with.
    stripeWorks: pickWorks(works, page.data.stripes ?? [], 12, isOil),
    oilWall: pickWorks(works, page.data.wall ?? [], 9, isOil),
  };
}

import { getEntry } from 'astro:content';
import { getArtwork, pickWork, pickWorks, type Artwork } from './artwork';

// The works of the home page. Each wall shows the available works of a preferred list, then
// other works of the technique when the catalogue does not hold enough of them.
export async function homeWorks() {
  const [works, page] = await Promise.all([getArtwork(), getEntry('pages', 'accueil')]);
  if (!page) throw new Error('Missing page "accueil" (src/content/pages/accueil.md): the home page reads "walls" and "planCardWorks" from it.');
  const { walls, planCardWorks } = page.data;
  const technique = (name: Artwork['data']['technique']) => (work: Artwork) => work.data.technique === name;
  return {
    works,
    oilWall: pickWorks(works, walls?.huile ?? [], 7, technique('huile')),
    watercolourWall: pickWorks(works, walls?.aquarelle ?? [], 6, technique('aquarelle')),
    sanguineWall: pickWorks(works, walls?.sanguine ?? [], 6, technique('sanguine')),
    // One work for each card of the studio plan.
    oil: pickWork(works, planCardWorks?.huile ?? [], technique('huile')),
    watercolour: pickWork(works, planCardWorks?.aquarelle ?? [], technique('aquarelle')),
    sanguine: pickWork(works, planCardWorks?.sanguine ?? [], technique('sanguine')),
  };
}

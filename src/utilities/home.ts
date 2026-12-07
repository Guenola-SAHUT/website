import { getArtwork, pickWork, type Artwork } from './artwork';

// The works of the home page: one large oil painting on the wall, then one work for each
// other technique. Each choice is the first available work of a preferred list.
export async function homeWorks() {
  const works = await getArtwork();
  const technique = (name: Artwork['data']['technique']) => (work: Artwork) => work.data.technique === name;
  const oil = pickWork(works, ['cabourg', 'mer-agitee', 'place-du-marche'], technique('huile'));
  return {
    works,
    oil,
    // A second oil painting, for the card of the studio plan.
    oilDetail: pickWork(works.filter((work) => work !== oil), ['bateau-orange', 'le-bureau-des-annees-40'], technique('huile')),
    watercolour: pickWork(works, ['ile-de-re', 'les-falaises-dyport', 'la-maison-familiale'], technique('aquarelle')),
    sanguine: pickWork(works, ['chloe', 'edouard'], technique('sanguine')),
  };
}

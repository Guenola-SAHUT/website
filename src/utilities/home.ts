import { getArtwork, pickWork, pickWorks, type Artwork } from './artwork';

// The works of the home page. Each wall shows the available works of a preferred list, then
// other works of the technique when the catalogue does not hold enough of them.
export async function homeWorks() {
  const works = await getArtwork();
  const technique = (name: Artwork['data']['technique']) => (work: Artwork) => work.data.technique === name;
  const oilWall = pickWorks(works, [
    'belle-de-mai', 'transats-rouges-sous-le-pommier', 'cabourg', 'petit-dejeuner', 'bateau-orange',
    'mer-agitee', 'marche-daix-en-provence',
  ], 7, technique('huile'));
  const watercolourWall = pickWorks(works, [
    'ile-de-re', 'lyon', 'chez-pascale', 'cuisine-de-chateau', 'bateau-sur-la-saone', 'provence',
  ], 6, technique('aquarelle'));
  const sanguineWall = pickWorks(works, ['chloe', 'edouard', 'marie', 'tom', 'clement-sanguine', 'quentin-sanguine'], 6, technique('sanguine'));
  return {
    works,
    oilWall,
    watercolourWall,
    sanguineWall,
    // One work for each card of the studio plan.
    oil: pickWork(works, ['bateau-orange', 'le-bureau-des-annees-40'], technique('huile')),
    watercolour: pickWork(works, ['ile-de-re', 'les-falaises-dyport', 'la-maison-familiale'], technique('aquarelle')),
    sanguine: pickWork(works, ['chloe', 'edouard'], technique('sanguine')),
  };
}

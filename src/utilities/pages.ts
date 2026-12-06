export function pagePath(id: string) {
  if (id === 'accueil') return '/';
  return `/${id.replace(/\/index$/, '')}`;
}

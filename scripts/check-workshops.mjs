import assert from 'node:assert/strict';
import { emailLink } from '../src/utilities/contact.ts';
import { courseInstances, workshopSession } from '../src/utilities/workshops.ts';

const july = { dates: ['2027-07-06', '2027-07-08', '2027-07-09'] };
assert.equal(courseInstances([july]), undefined);
assert.equal(courseInstances([]), undefined);

const mixed = courseInstances([
  { dates: ['2027-01-13'] },
  { dates: ['2027-03-29'], endDate: '2027-04-05' },
  july,
  { dates: ['2028-02-28', '2028-02-29', '2028-03-01'] },
]);
assert.deepEqual(mixed.map(({ startDate, endDate }) => [startDate, endDate]), [
  ['2027-01-13', '2027-01-13'],
  ['2027-03-29', '2027-04-05'],
  ['2028-02-28', '2028-03-01'],
]);

// A studio enquiry keeps every day of a split session in a single draft.
const oil = workshopSession({ name: 'Stage d’huile (3 jours)', agendaName: 'Huile' }, july, { inStudio: true });
assert.equal(oil.dateLabel, 'Les 6, 8 et 9 juillet 2027');
assert.equal(oil.label, 'Les 6, 8 et 9 juillet 2027 - Huile');
assert.equal(oil.emailLink, emailLink(
  'Disponibilités : stage d’huile (3 jours), les 6, 8 et 9 juillet 2027',
  ['Nombre de personnes', 'Avez-vous déjà peint'],
));
assert.equal(workshopSession({ name: 'Voyage' }, { dates: ['2027-03-29'], endDate: '2027-04-05' }).emailLink, undefined);

// The English pages use the same sessions.
const english = (session) => workshopSession({ name: 'Oil painting workshop' }, session, { language: 'en' }).dateLabel;
assert.equal(english(july), '6, 8 and 9 July 2027');
assert.equal(english({ dates: ['2027-01-13'] }), '13 January 2027');
assert.equal(english({ dates: ['2027-03-29'], endDate: '2027-04-05' }), '29 March to 5 April 2027');
// A stay over the end of a year keeps both years.
assert.equal(english({ dates: ['2027-12-28'], endDate: '2028-01-03' }), '28 December 2027 to 3 January 2028');

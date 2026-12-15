import assert from 'node:assert/strict';
import { courseInstances } from '../src/utilities/workshops.ts';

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

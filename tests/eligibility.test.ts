import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ageOn, checkCycle, meetsQualification } from '../src/lib/eligibility.ts';
import type { ExamCycle } from '../src/lib/schema.ts';

// Synthetic fixture for testing the checker logic only. These are NOT real
// exam rules; real rules live in content/exams/*.yaml with sources.
const prov = { source: 'https://example.org/test', verified_on: null, verified_by: null };
const fixture: ExamCycle = {
  exam: 'test-exam',
  cycle: 'fixture',
  status: 'notified',
  age_ref_date: '2030-01-01',
  qualification: ['graduate_any'],
  vacancies: { total: null, provenance: prov },
  provenance: prov,
  notes: [],
  posts: [
    { node: 'n1', name: 'Post A', pay_level: 4, age: { min: 20, max: 30, relax: { OBC: 3, SC: 5 } }, provenance: prov },
    { node: 'n2', name: 'Post B', pay_level: 6, age: null, provenance: prov },
  ],
};

test('ageOn counts completed years', () => {
  assert.equal(ageOn('2000-01-01', '2030-01-01'), 30);
  assert.equal(ageOn('2000-01-02', '2030-01-01'), 29);
  assert.equal(ageOn('2000-02-29', '2030-02-28'), 29);
});

test('qualification ranks upward', () => {
  assert.equal(meetsQualification('postgraduate_any', ['graduate_any']), true);
  assert.equal(meetsQualification('12th', ['graduate_any']), false);
});

test('upper age boundary and category relaxation', () => {
  const at = (dob: string, category: 'GEN' | 'OBC' | 'SC') =>
    checkCycle(fixture, { dob, category, qualification: 'graduate_any' })[0];
  assert.equal(at('2000-01-01', 'GEN').eligible, true); // exactly 30
  assert.equal(at('1999-01-02', 'GEN').eligible, true); // 30 years 364 days: still 30
  assert.equal(at('1999-01-01', 'GEN').eligible, false); // turns 31 on the ref date
  assert.equal(at('1996-06-01', 'OBC').eligible, true); // 33 with +3
  assert.equal(at('1996-06-01', 'GEN').age.status, 'too-old');
  assert.equal(at('2010-06-01', 'SC').age.status, 'too-young');
});

test('agesOutAfter is the last day the applicant is still within the limit', () => {
  const v = checkCycle(fixture, { dob: '2005-03-15', category: 'GEN', qualification: 'graduate_any' })[0];
  assert.equal(v.age.status, 'ok');
  if (v.age.status === 'ok') assert.equal(v.age.agesOutAfter, '2036-03-14');
});

test('missing age rule yields undecided, missing qualification yields ineligible', () => {
  const ok = checkCycle(fixture, { dob: '2005-03-15', category: 'GEN', qualification: 'graduate_any' });
  assert.equal(ok[1].eligible, null);
  const noDegree = checkCycle(fixture, { dob: '2005-03-15', category: 'GEN', qualification: '12th' });
  assert.deepEqual(noDegree.map((v) => v.eligible), [false, false]);
});

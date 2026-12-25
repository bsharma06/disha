import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadRoadmap, trustMeta } from '../src/lib/content.ts';
import { lastUpdated } from '../src/lib/updated.ts';

test('trust meta counts node provenance and lists unique sources', () => {
  const m = trustMeta(loadRoadmap('after-12th-science'));
  assert.ok(m.facts.total > 0);
  assert.equal(m.facts.verified, 0, 'no fact is verified yet, so none may be shown as verified');
  assert.equal(m.lastVerified, null);
  assert.equal(new Set(m.sources).size, m.sources.length, 'sources are unique');
  assert.deepEqual(m.languages, ['hi', 'en']);
});

test('vacancy provenance is not counted (vacancies are not shown on the page)', () => {
  const r = loadRoadmap('ssc-cgl');
  const m = trustMeta(r);
  assert.equal(m.facts.total, 1 + (r.cycle?.posts.length ?? 0));
});

test('verified status needs every fact verified', () => {
  const r = structuredClone(loadRoadmap('ssc-cgl'));
  r.cycle!.provenance.verified_on = '2026-12-01';
  const m = trustMeta(r);
  assert.equal(m.facts.verified, 1);
  assert.ok(m.facts.verified < m.facts.total);
  assert.equal(m.lastVerified, '2026-12-01');
});

test('lastUpdated returns an ISO date or null, never a guess', () => {
  const d = lastUpdated(['content/roadmaps/ssc-cgl']);
  assert.ok(d === null || /^\d{4}-\d{2}-\d{2}$/.test(d));
  assert.equal(lastUpdated(['content/does-not-exist']), null);
});

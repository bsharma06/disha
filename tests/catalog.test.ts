import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CatalogSchema } from '../src/lib/schema.ts';
import { catalogIssues, loadCatalog, listRoadmaps } from '../src/lib/content.ts';

const t = { en: 'Example', hi: 'उदाहरण' };
const cat = (roadmaps: unknown[], id = 'engineering') => CatalogSchema.parse({ categories: [{ id, title: t, roadmaps }] });

test('live roadmap needs no title; placeholder does', () => {
  assert.deepEqual(catalogIssues(cat([{ slug: 'live-one' }]), ['live-one']), []);
  assert.deepEqual(catalogIssues(cat([{ slug: 'soon' }]), []), ['catalog: placeholder soon needs a title']);
});

test('placeholder titles must cover every locale', () => {
  const r = CatalogSchema.safeParse({ categories: [{ id: 'law', title: t, roadmaps: [{ slug: 'x', title: { en: 'X' } }] }] });
  assert.equal(r.success, false);
});

test('unknown category ids are rejected', () => {
  assert.equal(CatalogSchema.safeParse({ categories: [{ id: 'astrology', title: t, roadmaps: [{ slug: 'a', title: t }] }] }).success, false);
});

test('published roadmap missing from catalog is reported', () => {
  assert.deepEqual(catalogIssues(cat([{ slug: 'a', title: t }]), ['ssc-cgl']), ['catalog: roadmap ssc-cgl is not in any category']);
});

test('duplicate slugs are reported', () => {
  const c = cat([
    { slug: 'a', title: t },
    { slug: 'a', title: t },
  ]);
  assert.deepEqual(catalogIssues(c, []), ['catalog: roadmap a listed twice']);
});

test('the real catalog is consistent with published roadmaps', () => {
  assert.deepEqual(catalogIssues(loadCatalog(), listRoadmaps()), []);
});

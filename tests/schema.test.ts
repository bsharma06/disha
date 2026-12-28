import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ResourceSchema, NodeFrontmatterSchema } from '../src/lib/schema.ts';

// Placeholder URLs: these tests check schema rules only, not real links.
const base = { title: 'Example', url: 'https://example.org/x' };

test('resources default to free and not sponsored', () => {
  const r = ResourceSchema.parse({ ...base, type: 'video' });
  assert.equal(r.access, 'free');
  assert.equal(r.sponsored, false);
});

test('premium resources need a provider', () => {
  assert.equal(ResourceSchema.safeParse({ ...base, type: 'course', access: 'premium' }).success, false);
  assert.equal(
    ResourceSchema.safeParse({ ...base, type: 'course', access: 'premium', provider: 'Example Academy' }).success,
    true,
  );
});

test('official links must be free, and free links cannot carry a price', () => {
  assert.equal(
    ResourceSchema.safeParse({ ...base, type: 'official', access: 'premium', provider: 'x' }).success,
    false,
  );
  assert.equal(ResourceSchema.safeParse({ ...base, type: 'article', price_inr: 499 }).success, false);
});

test('unknown resource types are rejected', () => {
  assert.equal(ResourceSchema.safeParse({ ...base, type: 'podcast' }).success, false);
});

test('node provenance is optional but must have a valid source when present', () => {
  assert.equal(NodeFrontmatterSchema.safeParse({ title: 'Step' }).success, true);
  const prov = { source: 'https://example.org/notice', verified_on: null, verified_by: null };
  assert.equal(NodeFrontmatterSchema.safeParse({ title: 'Step', provenance: prov }).success, true);
  assert.equal(NodeFrontmatterSchema.safeParse({ title: 'Step', provenance: { ...prov, source: 'not a url' } }).success, false);
  assert.equal(NodeFrontmatterSchema.safeParse({ title: 'Step', provenance: { ...prov, verified_on: '25-12-2026' } }).success, false);
});

test('quick facts need a label and value and allow at most 12 rows', async () => {
  const { QuickFactsFileSchema } = await import('../src/lib/schema.ts');
  const row = { label: 'Conducting body', value: '**Example Agency**' };
  assert.equal(QuickFactsFileSchema.safeParse([row]).success, true);
  assert.equal(QuickFactsFileSchema.safeParse([]).success, false);
  assert.equal(QuickFactsFileSchema.safeParse([{ label: '', value: 'x' }]).success, false);
  assert.equal(QuickFactsFileSchema.safeParse(Array(13).fill(row)).success, false);
});

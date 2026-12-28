/**
 * CI gate for content. Run with `npm run validate`.
 * Fails if any graph, node file or exam-cycle file breaks the schema, if a
 * node file points at an unknown node, if a graph node has no English text, or
 * if content/catalog.yaml is invalid or leaves a published roadmap out.
 * Unverified facts are reported as warnings, not errors, so drafts can merge;
 * set STRICT_VERIFIED=1 (e.g. on the release branch) to make them errors.
 */
import { listRoadmaps, loadRoadmap, loadCatalog, catalogIssues } from '../src/lib/content.ts';
import { LOCALES } from '../src/lib/schema.ts';

const strict = process.env.STRICT_VERIFIED === '1';
const errors: string[] = [];
const warnings: string[] = [];

for (const slug of listRoadmaps()) {
  try {
    const r = loadRoadmap(slug);
    for (const n of r.graph.nodes) {
      if (!r.nodes.en[n.id]) errors.push(`${slug}: node ${n.id} (${n.slug}) has no English content file`);
      for (const loc of LOCALES) {
        if (loc !== 'en' && !r.nodes[loc][n.id]) warnings.push(`${slug}: node ${n.id} missing ${loc} translation`);
      }
    }
    for (const loc of LOCALES) {
      if (loc !== 'en' && r.faq.en.length && !r.faq[loc].length) warnings.push(`${slug}: FAQ missing ${loc} translation`);
      if (loc !== 'en' && r.faq[loc].length && r.faq[loc].length !== r.faq.en.length)
        warnings.push(`${slug}: FAQ ${loc} has ${r.faq[loc].length} items, en has ${r.faq.en.length}`);
      if (loc !== 'en' && r.quickFacts.en.length && !r.quickFacts[loc].length) warnings.push(`${slug}: quick facts missing ${loc} translation`);
      if (loc !== 'en' && r.quickFacts[loc].length && r.quickFacts[loc].length !== r.quickFacts.en.length)
        warnings.push(`${slug}: quick facts ${loc} has ${r.quickFacts[loc].length} rows, en has ${r.quickFacts.en.length}`);
      if (r.quickFacts[loc].length && !r.quickFacts.en.length) errors.push(`${slug}: quick facts in ${loc} but not in en (en is the source of truth)`);
    }
    const unverifiedNodes = Object.values(r.nodes.en).filter((n) => n.provenance && !n.provenance.verified_on).length;
    if (unverifiedNodes) (strict ? errors : warnings).push(`${slug}: ${unverifiedNodes} node(s) with unverified provenance`);
    if (r.cycle) {
      const unverified = [
        r.cycle.provenance,
        r.cycle.vacancies.provenance,
        ...r.cycle.posts.map((p) => p.provenance),
      ].filter((p) => !p.verified_on).length;
      if (unverified) (strict ? errors : warnings).push(`${slug}: ${unverified} unverified fact group(s) in ${r.graph.exam_cycle}`);
    }
    console.log(`ok  ${slug} (${r.graph.nodes.length} nodes)`);
  } catch (e) {
    errors.push(e instanceof Error ? e.message : String(e));
  }
}

try {
  const catalog = loadCatalog();
  errors.push(...catalogIssues(catalog, listRoadmaps()));
  const n = catalog.categories.reduce((a, c) => a + c.roadmaps.length, 0);
  console.log(`ok  catalog (${catalog.categories.length} categories, ${n} roadmaps)`);
} catch (e) {
  errors.push(e instanceof Error ? e.message : String(e));
}

for (const w of warnings) console.warn(`warn ${w}`);
for (const e of errors) console.error(`FAIL ${e}`);
if (errors.length) process.exit(1);
console.log(`Content valid${warnings.length ? ` with ${warnings.length} warning(s)` : ''}.`);

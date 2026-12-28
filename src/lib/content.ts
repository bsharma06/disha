/**
 * Loads roadmap content from `content/` at build time. Used by Astro pages and
 * by `scripts/validate-content.ts`, so both see exactly the same rules.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { marked } from 'marked';
import {
  RoadmapGraphSchema,
  NodeFrontmatterSchema,
  ExamCycleSchema,
  FaqFileSchema,
  QuickFactsFileSchema,
  CatalogSchema,
  type Catalog,
  LOCALES,
  type Locale,
  type RoadmapGraph,
  type NodeFrontmatter,
  type ExamCycle,
} from './schema.ts';

export const CONTENT_DIR = join(process.cwd(), 'content');

export interface NodeContent extends NodeFrontmatter {
  id: string;
  slug: string;
  html: string;
}

export interface LoadedRoadmap {
  graph: RoadmapGraph;
  /** Node content per locale, keyed by node id. */
  nodes: Record<Locale, Record<string, NodeContent>>;
  cycle: ExamCycle | null;
  /** FAQs per locale (empty when the roadmap has none in that locale). */
  faq: Record<Locale, FaqEntry[]>;
  /** Quick-summary rows per locale (empty when the roadmap has none in that locale). */
  quickFacts: Record<Locale, QuickFact[]>;
}

export interface QuickFact {
  label: string;
  /** Value rendered from inline Markdown. */
  html: string;
}

export interface FaqEntry {
  q: string;
  html: string;
  /** Answer as plain text, for FAQPage structured data. */
  text: string;
}

function loadFaq(base: string): Record<Locale, FaqEntry[]> {
  const out = {} as Record<Locale, FaqEntry[]>;
  for (const locale of LOCALES) {
    const file = join(base, 'faq', `${locale}.yaml`);
    out[locale] = [];
    if (!existsSync(file)) continue;
    const parsed = FaqFileSchema.safeParse(parseYaml(readFileSync(file, 'utf8')));
    if (!parsed.success) throw new Error(`${file}:\n${parsed.error.message}`);
    out[locale] = parsed.data.map(({ q, a }) => {
      const html = marked.parse(a, { async: false });
      return { q, html, text: html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() };
    });
  }
  return out;
}

function loadQuickFacts(base: string): Record<Locale, QuickFact[]> {
  const out = {} as Record<Locale, QuickFact[]>;
  for (const locale of LOCALES) {
    const file = join(base, 'quick-facts', `${locale}.yaml`);
    out[locale] = [];
    if (!existsSync(file)) continue;
    const parsed = QuickFactsFileSchema.safeParse(parseYaml(readFileSync(file, 'utf8')));
    if (!parsed.success) throw new Error(`${file}:\n${parsed.error.message}`);
    out[locale] = parsed.data.map(({ label, value }) => ({ label, html: marked.parseInline(value, { async: false }) }));
  }
  return out;
}

/** Quick-summary rows for a locale, falling back to English. */
export function quickFactsFor(r: LoadedRoadmap, locale: Locale): QuickFact[] {
  return r.quickFacts[locale].length ? r.quickFacts[locale] : r.quickFacts.en;
}

/** FAQs for a locale, falling back to English. */
export function faqFor(r: LoadedRoadmap, locale: Locale): FaqEntry[] {
  return r.faq[locale].length ? r.faq[locale] : r.faq.en;
}

const FILE_RE = /^([a-z0-9-]+)@(n\d+)\.md$/;

function splitFrontmatter(raw: string, file: string): { data: unknown; body: string } {
  const m = raw.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing YAML frontmatter`);
  return { data: parseYaml(m[1]), body: m[2] };
}

export function listRoadmaps(): string[] {
  const dir = join(CONTENT_DIR, 'roadmaps');
  return existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
}

export function loadExamCycle(ref: string): ExamCycle {
  const file = join(CONTENT_DIR, 'exams', `${ref}.yaml`);
  const parsed = ExamCycleSchema.safeParse(parseYaml(readFileSync(file, 'utf8')));
  if (!parsed.success) throw new Error(`${file}:\n${parsed.error.message}`);
  return parsed.data;
}

export function loadRoadmap(slug: string): LoadedRoadmap {
  const base = join(CONTENT_DIR, 'roadmaps', slug);
  const graphFile = join(base, 'graph.json');
  const parsedGraph = RoadmapGraphSchema.safeParse(JSON.parse(readFileSync(graphFile, 'utf8')));
  if (!parsedGraph.success) throw new Error(`${graphFile}:\n${parsedGraph.error.message}`);
  const graph = parsedGraph.data;
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));

  const nodes = {} as LoadedRoadmap['nodes'];
  for (const locale of LOCALES) {
    nodes[locale] = {};
    const dir = join(base, 'nodes', locale);
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      const file = join(dir, name);
      const m = name.match(FILE_RE);
      if (!m) throw new Error(`${file}: file name must be <slug>@<node-id>.md`);
      const [, fileSlug, id] = m;
      const node = byId.get(id);
      if (!node) throw new Error(`${file}: node ${id} is not in graph.json`);
      if (node.slug !== fileSlug) throw new Error(`${file}: slug "${fileSlug}" does not match graph slug "${node.slug}"`);
      const { data, body } = splitFrontmatter(readFileSync(file, 'utf8'), file);
      const fm = NodeFrontmatterSchema.safeParse(data);
      if (!fm.success) throw new Error(`${file}:\n${fm.error.message}`);
      nodes[locale][id] = { ...fm.data, id, slug: fileSlug, html: marked.parse(body, { async: false }) };
    }
  }

  const cycle = graph.exam_cycle ? loadExamCycle(graph.exam_cycle) : null;
  if (cycle) {
    for (const post of cycle.posts) {
      if (!byId.has(post.node)) throw new Error(`exam cycle ${graph.exam_cycle}: post "${post.name}" points at unknown node ${post.node}`);
    }
  }
  return { graph, nodes, cycle, faq: loadFaq(base), quickFacts: loadQuickFacts(base) };
}

/** Node content for a locale, falling back to English so a half-translated roadmap still renders. */
export function nodeFor(r: LoadedRoadmap, locale: Locale, id: string): (NodeContent & { fallback: boolean }) | null {
  const own = r.nodes[locale][id];
  if (own) return { ...own, fallback: false };
  const en = r.nodes.en[id];
  return en ? { ...en, fallback: true } : null;
}

/* ---------- Home-page catalog ---------- */

export function loadCatalog(): Catalog {
  const file = join(CONTENT_DIR, 'catalog.yaml');
  const parsed = CatalogSchema.safeParse(parseYaml(readFileSync(file, 'utf8')));
  if (!parsed.success) throw new Error(`catalog.yaml: ${parsed.error.message}`);
  return parsed.data;
}

/**
 * Cross-checks the catalog against published roadmaps. Pure, so it is unit-tested.
 * - each category id and each roadmap slug appears once
 * - a placeholder (no published roadmap) must carry its own title
 * - every published roadmap is listed in some category, or the home page would hide it
 */
export function catalogIssues(catalog: Catalog, published: string[]): string[] {
  const issues: string[] = [];
  const live = new Set(published);
  const seenCat = new Set<string>();
  const seenSlug = new Set<string>();
  for (const c of catalog.categories) {
    if (seenCat.has(c.id)) issues.push(`catalog: category ${c.id} listed twice`);
    seenCat.add(c.id);
    for (const item of c.roadmaps) {
      if (seenSlug.has(item.slug)) issues.push(`catalog: roadmap ${item.slug} listed twice`);
      seenSlug.add(item.slug);
      if (!live.has(item.slug) && !item.title) issues.push(`catalog: placeholder ${item.slug} needs a title`);
    }
  }
  for (const slug of published) if (!seenSlug.has(slug)) issues.push(`catalog: roadmap ${slug} is not in any category`);
  return issues;
}

/* ---------- Trust metadata shown on every roadmap page ---------- */

export interface TrustMeta {
  /** Fact groups shown on the page (exam-cycle posts and general facts, node provenance). */
  facts: { total: number; verified: number };
  /** Latest verified_on among those fact groups, or null if none is verified. */
  lastVerified: string | null;
}

/**
 * Pure summary of how well a roadmap's facts are checked. Vacancy totals are
 * not shown on the page, so their provenance is not counted here.
 */
export function trustMeta(r: LoadedRoadmap): TrustMeta {
  const groups = [
    ...(r.cycle ? [r.cycle.provenance, ...r.cycle.posts.map((p) => p.provenance)] : []),
    ...Object.values(r.nodes.en).flatMap((n) => (n.provenance ? [n.provenance] : [])),
  ];
  const verifiedDates = groups.map((g) => g.verified_on).filter((d): d is string => !!d).sort();
  return {
    facts: { total: groups.length, verified: verifiedDates.length },
    lastVerified: verifiedDates.at(-1) ?? null,
  };
}

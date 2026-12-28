/**
 * Content schemas for Disha. These are the single source of truth for what a
 * roadmap graph, a node's Markdown frontmatter, and an exam-cycle fact file
 * must contain. `scripts/validate-content.ts` runs them in CI, so a fact
 * without a source URL fails the build.
 */
import { z } from 'zod';

export const LOCALES = ['hi', 'en'] as const;
export const LocaleSchema = z.enum(LOCALES);
export type Locale = z.infer<typeof LocaleSchema>;

/** Node IDs are stable across languages; they link graph.json to Markdown files. */
export const NodeIdSchema = z.string().regex(/^n\d+$/, 'node id must look like n12');

/** Path semantics, adapted from roadmap.sh's legend idea (not its assets). */
export const RouteKindSchema = z.enum(['recommended', 'alternative', 'flexible']);

/** What the node represents in an exam/job pathway. */
export const NodeTypeSchema = z.enum([
  'start', // entry point, e.g. "Graduate (any stream)"
  'eligibility',
  'stage', // application, tier, skill test, DV, medical
  'post', // a concrete job/post with pay level
  'promotion',
  'info',
]);

/** India-specific badges shown on nodes and filterable in list mode. */
export const BadgeSchema = z.enum([
  '12th-pass',
  'graduate-only',
  'age-capped',
  'physical-standards',
  'women-specific',
  'category-relaxation',
]);

export const GraphNodeSchema = z.object({
  id: NodeIdSchema,
  slug: z.string().regex(/^[a-z0-9-]+$/),
  type: NodeTypeSchema,
  route: RouteKindSchema.default('recommended'),
  badges: z.array(BadgeSchema).default([]),
  /** Optional NCO-2015 code for job/post nodes (primary key for occupations). */
  nco: z.string().regex(/^\d{4}(\.\d{4})?$/).optional(),
  position: z.object({ x: z.number(), y: z.number() }),
});

export const GraphEdgeSchema = z.object({
  from: NodeIdSchema,
  to: NodeIdSchema,
  route: RouteKindSchema.default('recommended'),
});

export const RoadmapGraphSchema = z
  .object({
    roadmap: z.string().regex(/^[a-z0-9-]+$/),
    kind: z.enum(['exam', 'stream', 'job-role', 'sector']),
    /** Exam-cycle fact file this roadmap renders facts from, e.g. "ssc-cgl/2025". */
    exam_cycle: z.string().optional(),
    title: z.record(LocaleSchema, z.string().min(1)),
    summary: z.record(LocaleSchema, z.string().min(1)),
    nodes: z.array(GraphNodeSchema).min(1),
    edges: z.array(GraphEdgeSchema),
  })
  .superRefine((g, ctx) => {
    const ids = new Set<string>();
    for (const n of g.nodes) {
      if (ids.has(n.id)) ctx.addIssue({ code: 'custom', message: `duplicate node id ${n.id}` });
      ids.add(n.id);
    }
    for (const e of g.edges) {
      for (const end of [e.from, e.to]) {
        if (!ids.has(end)) ctx.addIssue({ code: 'custom', message: `edge references unknown node ${end}` });
      }
    }
  });
export type RoadmapGraph = z.infer<typeof RoadmapGraphSchema>;
export type GraphNode = z.infer<typeof GraphNodeSchema>;

/**
 * A link shown in a node's drawer. The drawer groups them as:
 *   official links (always visible) -> Free resources -> Premium resources.
 * To add a paid course or test series later, set `access: premium` and a
 * `provider`; no code change is needed.
 */
export const RESOURCE_TYPES = ['official', 'video', 'article', 'blog', 'course', 'book', 'pdf', 'tool', 'app'] as const;
export const ResourceTypeSchema = z.enum(RESOURCE_TYPES);
export type ResourceType = z.infer<typeof ResourceTypeSchema>;

export const ResourceSchema = z
  .object({
    title: z.string().min(1),
    url: z.url(),
    type: ResourceTypeSchema,
    /** free = no payment needed; premium = paid (course, test series, coaching, book). */
    access: z.enum(['free', 'premium']).default('free'),
    /** Publisher or channel, e.g. a YouTube channel name. Required for premium. */
    provider: z.string().min(1).optional(),
    /** Language of the resource itself, which may differ from the page language. */
    language: z.enum(['hi', 'en', 'hinglish', 'other']).optional(),
    /** Paid placement or affiliate link; always disclosed in the UI (PLAN.md §3.6). */
    sponsored: z.boolean().default(false),
    /** Price exactly as published by the provider, in rupees. Never estimated. */
    price_inr: z.number().int().positive().optional(),
  })
  .superRefine((r, ctx) => {
    if (r.access === 'premium' && !r.provider)
      ctx.addIssue({ code: 'custom', message: `premium resource "${r.title}" needs a provider` });
    if (r.type === 'official' && r.access !== 'free')
      ctx.addIssue({ code: 'custom', message: `official resource "${r.title}" must be free` });
    if (r.access === 'free' && r.price_inr != null)
      ctx.addIssue({ code: 'custom', message: `free resource "${r.title}" cannot have a price` });
  });
export type Resource = z.infer<typeof ResourceSchema>;

/** Frontmatter of `nodes/<locale>/<slug>@<id>.md`. */
export const ProvenanceSchema = z.object({
  source: z.url(),
  verified_on: z.iso.date().nullable(),
  verified_by: z.string().nullable(),
});

export const NodeFrontmatterSchema = z.object({
  title: z.string().min(1),
  resources: z.array(ResourceSchema).default([]),
  /**
   * Where the facts in this node's text come from. Required in spirit for any
   * node that states a fact and has no exam-cycle post behind it (e.g. stream
   * roadmaps). verified_on stays null until a human checks the source.
   */
  provenance: ProvenanceSchema.optional(),
});
export type NodeFrontmatter = z.infer<typeof NodeFrontmatterSchema>;

/**
 * `roadmaps/<slug>/faq/<locale>.yaml`: a list of questions with Markdown answers.
 * Answers may only restate facts that exist (with provenance) in the roadmap's
 * nodes or exam-cycle file; they are not a place for new figures.
 */
export const FaqItemSchema = z.object({
  q: z.string().min(1),
  a: z.string().min(1),
});
export const FaqFileSchema = z.array(FaqItemSchema).min(1).max(12);

/**
 * `roadmaps/<slug>/quick-facts/<locale>.yaml`: the "quick summary" table shown
 * at the top of a roadmap page. Like FAQ answers, each row may only restate a
 * fact that already exists (with provenance) in the roadmap's nodes or
 * exam-cycle file. `value` is inline Markdown (bold, links).
 */
export const QuickFactSchema = z.object({
  label: z.string().min(1).max(40),
  value: z.string().min(1).max(300),
});
export const QuickFactsFileSchema = z.array(QuickFactSchema).min(1).max(12);

/**
 * Every fact carries provenance. `verified_on` stays null until an editor has
 * checked it against the official notification PDF; the UI shows an
 * "unverified" banner for any null.
 */
export const CYCLE_STATUSES = ['upcoming', 'notified', 'application-open', 'exam', 'result', 'archived'] as const;

export const CategorySchema = z.enum(['GEN', 'EWS', 'OBC', 'SC', 'ST', 'PwBD']);
export type Category = z.infer<typeof CategorySchema>;

export const QualificationSchema = z.enum(['10th', '12th', 'graduate_any', 'postgraduate_any']);
export type Qualification = z.infer<typeof QualificationSchema>;

export const AgeRuleSchema = z.object({
  min: z.number().int().nonnegative(),
  max: z.number().int().positive(),
  /** Years of upper-age relaxation by category, as stated in the notification. */
  relax: z.partialRecord(CategorySchema, z.number().int().nonnegative()).default({}),
});

export const PostSchema = z.object({
  node: NodeIdSchema,
  name: z.string().min(1),
  pay_level: z.number().int().min(1).max(18).nullable(),
  age: AgeRuleSchema.nullable(),
  provenance: ProvenanceSchema,
});

export const ExamCycleSchema = z.object({
  exam: z.string().regex(/^[a-z0-9-]+$/),
  cycle: z.string().min(1),
  status: z.enum(CYCLE_STATUSES),
  age_ref_date: z.iso.date().nullable(),
  qualification: z.array(QualificationSchema).min(1),
  vacancies: z.object({ total: z.number().int().positive().nullable(), provenance: ProvenanceSchema }),
  posts: z.array(PostSchema).default([]),
  provenance: ProvenanceSchema,
  notes: z.array(z.string()).default([]),
});
export type ExamCycle = z.infer<typeof ExamCycleSchema>;

/* ---------- Home-page catalog (content/catalog.yaml) ---------- */

/** Fixed list so every category has an icon (icons.ts) and stays stable in URLs/anchors. */
export const CATEGORY_IDS = [
  'after-12th',
  'engineering',
  'medical',
  'architecture-design',
  'law',
  'commerce-management',
  'government-jobs',
  'banking',
  'civil-services',
  'defence-police',
  'teaching',
] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

/**
 * A catalog entry. If `slug` matches a folder in content/roadmaps it is live and
 * its title comes from graph.json. Otherwise it is a "coming soon" placeholder
 * and needs its own title in every locale. Names only: no facts here.
 */
export const CatalogItemSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.record(LocaleSchema, z.string().min(1)).optional(),
});

export const CatalogSchema = z.object({
  categories: z
    .array(
      z.object({
        id: z.enum(CATEGORY_IDS),
        title: z.record(LocaleSchema, z.string().min(1)),
        roadmaps: z.array(CatalogItemSchema).min(1),
      }),
    )
    .min(1),
});
export type Catalog = z.infer<typeof CatalogSchema>;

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

/** A link shown in a node's side panel. Official links are listed first. */
export const ResourceSchema = z.object({
  title: z.string().min(1),
  url: z.url(),
  kind: z.enum(['official', 'article', 'video', 'tool']),
});

/** Frontmatter of `nodes/<locale>/<slug>@<id>.md`. */
export const NodeFrontmatterSchema = z.object({
  title: z.string().min(1),
  resources: z.array(ResourceSchema).default([]),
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
 * Every fact carries provenance. `verified_on` stays null until an editor has
 * checked it against the official notification PDF; the UI shows an
 * "unverified" banner for any null.
 */
export const ProvenanceSchema = z.object({
  source: z.url(),
  verified_on: z.iso.date().nullable(),
  verified_by: z.string().nullable(),
});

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

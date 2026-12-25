/**
 * Turns loaded content into plain, serialisable props for React islands.
 * Runs at build time only.
 */
import { nodeFor, type LoadedRoadmap } from './content.ts';
import type { Locale, GraphNode, Resource } from './schema.ts';

export interface ViewFact {
  payLevel: number | null;
  source: string;
  verifiedOn: string | null;
}

export interface ViewNode extends Pick<GraphNode, 'id' | 'slug' | 'type' | 'route' | 'badges' | 'position'> {
  title: string;
  html: string;
  resources: Resource[];
  fallback: boolean;
  fact: ViewFact | null;
}

export interface ViewRoadmap {
  slug: string;
  title: string;
  summary: string;
  nodes: ViewNode[];
  edges: { from: string; to: string; route: GraphNode['route'] }[];
}

export function toView(r: LoadedRoadmap, locale: Locale): ViewRoadmap {
  const posts = new Map(r.cycle?.posts.map((p) => [p.node, p]) ?? []);
  return {
    slug: r.graph.roadmap,
    title: r.graph.title[locale] ?? r.graph.title.en ?? r.graph.roadmap,
    summary: r.graph.summary[locale] ?? r.graph.summary.en ?? '',
    edges: r.graph.edges,
    nodes: r.graph.nodes.map((n) => {
      const c = nodeFor(r, locale, n.id);
      const post = posts.get(n.id);
      // Provenance is language-independent: the English file is the source of truth.
      const prov = c?.provenance ?? r.nodes.en[n.id]?.provenance;
      return {
        id: n.id,
        slug: n.slug,
        type: n.type,
        route: n.route,
        badges: n.badges,
        position: n.position,
        title: c?.title ?? n.slug,
        html: c?.html ?? '',
        resources: c?.resources ?? [],
        fallback: c?.fallback ?? true,
        // Exam-cycle post facts win; otherwise fall back to the node's own provenance.
        fact: post
          ? { payLevel: post.pay_level, source: post.provenance.source, verifiedOn: post.provenance.verified_on }
          : prov
            ? { payLevel: null, source: prov.source, verifiedOn: prov.verified_on }
            : null,
      };
    }),
  };
}

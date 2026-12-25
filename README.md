# Disha

Free, visual, multilingual career roadmaps for Indian job seekers. See [PLAN.md](PLAN.md) for the product analysis and plan.

This is a clean-room build. It contains no roadmap.sh code, content or design assets.

## Run

```
npm install
npm run dev        # http://localhost:4321 (redirects to /en/)
npm run validate   # content schema check (also runs before build)
npm test           # eligibility checker unit tests
npm run build      # static site in dist/
```

## Layout

```
content/
  roadmaps/<slug>/graph.json              nodes, edges, positions, route kind, badges
  roadmaps/<slug>/nodes/<locale>/<slug>@<id>.md   node text per language (frontmatter: title, resources)
  exams/<exam>/<cycle>.yaml               exam-cycle facts with source + verified_on per fact group
src/lib/schema.ts        Zod schemas: the contract for all content
src/lib/content.ts       loads and cross-checks content at build time
src/lib/eligibility.ts   client-side checker (no data leaves the device)
src/components/          React islands: RoadmapViewer (map + list + side panel), EligibilityChecker
src/pages/[lang]/        routes: /en/ (default), /hi/, /en/<roadmap>
scripts/validate-content.ts   CI gate; STRICT_VERIFIED=1 turns unverified facts into errors
```

## Adding a roadmap

1. Create `content/roadmaps/<slug>/graph.json` (node ids `n1`, `n2`, …; ids never change once published).
2. Add one Markdown file per node under `nodes/en/` (required) and `nodes/hi/`.
3. For exam roadmaps, add `content/exams/<exam>/<cycle>.yaml` and point `exam_cycle` at it.
4. List it in `content/catalog.yaml` under its category. If it was a "Coming soon" placeholder, keep the same slug; its `title` can stay as a short card label.
5. Run `npm run validate`.

## Content rules

- Every fact group carries a `source` URL. `verified_on` stays `null` until an editor has checked it against the official notification; the UI shows an "unverified" banner until then.
- Never enter eligibility rules (age bands, relaxations) that are not in the official notification. Leave `age: null` and the checker will say it cannot decide.

## Status of the sample SSC CGL roadmap

All figures come from PLAN.md's secondary-tracker sources and are **unverified**. Still to do before launch: post-wise age bands, category relaxations, tier patterns, promotion ladders and NCO codes, all from the official SSC notice.

## Licence

Copyright (c) 2026 Bhoopesh Sharma. All rights reserved. Disha's code and content are proprietary; see [LICENSE](LICENSE). Third-party parts (the Rethink Sans font and npm dependencies) keep their own licences, which LICENSE lists.

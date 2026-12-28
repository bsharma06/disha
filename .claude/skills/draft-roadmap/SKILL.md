---
name: draft-roadmap
description: Research and draft a complete new Disha roadmap from just a topic (an exam, a stream or a career path, e.g. "SSC CHSL", "NEET UG", "CA", "after 10th"). It finds and opens official sources, designs the node map, and writes graph.json, English and Hindi node files with provenance, FAQs, catalog wiring, a changelog entry and a commit on a content/<slug> branch. Use this whenever the user asks to start, build, create, add, draft or work on a roadmap or a catalog section in the Disha repo, or names a "Coming soon" roadmap to do next, even if they don't say "skill" or "draft".
---

# Draft a Disha roadmap

The user gives a topic. You research it on official sites and produce a complete, valid roadmap that an editor can verify and publish. The output is a **draft**: every fact is sourced but unverified (`verified_on: null`), and anything you could not source becomes a visible editor to-do. That honesty is the product: Disha's users are students, often minors, who will act on what the page says, so a missing fact is far better than a guessed one.

Read `CLAUDE.md` first if it isn't already in context. Its non-negotiables, content rules (§6) and git workflow (§8, §8a) apply in full. This skill adds the research method and the mechanics.

## 1. Pin down the roadmap

1. Find the topic in `content/catalog.yaml`. If a "Coming soon" placeholder matches, **reuse its slug** so the home-page link stays stable; the folder name must equal that slug.
   - If nothing matches, pick a short kebab-case slug and the right category, and add the entry (titles in `en` and `hi`). A new category also needs `CATEGORY_IDS` in `src/lib/schema.ts` and `CATEGORY_ICON` in `src/lib/icons.ts`.
2. Choose the kind: `exam` (a single exam pathway), `stream` (after a class or degree, many branches), `job-role` or `sector`.
3. Check `git status`. If on `main`, create `content/<slug>`. If the user has unmerged branches that also touch `CHANGELOG.md`, branch from the newest of them so entries don't conflict, and say so at the end.

If the topic is ambiguous in a way that changes the whole map (for example "polytechnic" differs by state), ask one short question before researching. Otherwise decide sensibly and move on.

## 2. Research official sources

Aim for 4 to 8 official pages that together cover: who conducts it, eligibility (subjects, marks, age, attempts, relaxations), stages, counselling or selection, and where it leads.

- **Official means** the conducting body or regulator: NTA (`nta.ac.in`, `exams.nta.nic.in`), the exam's own site, UPSC, SSC, IBPS, ministries, councils (ICAI, ICSI, ICMAI, NCTE, CoA), IITs/IIMs/NLUs, JoSAA, MCC, CSAB. Coaching and news sites (Careers360, Shiksha, PW, Testbook, Collegedunia and the like) are never sources; use a web search only to discover the official URL, then open that.
- **Open every page you cite** in the browser pane (`mcp__Claude_Browser__*`). `get_page_text` or a `javascript_tool` call that reads `document.body.innerText` (or `textContent` for collapsed sections) works well; many official sites hide text in tabs, so look for the sub-page link (for example an "Eligibility" link) and open it. If the browser can't reach a site, the `web-fetch` agent is the fallback.
- **Copy facts exactly**, including the year they apply to ("born on or after 1 October 2002, for 2027"). Don't extrapolate one year's rule to another, don't round, and don't merge rules from different years.
- **PDF-only facts:** many bulletins and notices exist only as PDFs, and they hold the facts that matter most (eligibility, age, exam pattern). Read them rather than skipping them:
  - With a PDF tool available (for example the `anthropic-skills:pdf` skill), use it.
  - Otherwise, read the PDF in memory in the browser pane, following `references/pdf-in-browser.md`. It needs no download and works for most government PDFs. Use its batched step: inflating a large PDF in one go can freeze the tab.
  - If the text comes out garbled, as hex, or empty (a scanned PDF), don't guess: write an editor to-do naming the document and paragraph ("add the DEO skill-test speed from para 8.1 of the 2026 notice").
- **Sites built as JavaScript apps** (ssc.gov.in, for example) load their notice lists from an API, so the PDF links aren't in the page. `references/pdf-in-browser.md` explains how to find them with `read_network_requests`. When a tentative calendar and the actual notice disagree, the notice wins.
- Keep a running list of `url → facts taken`. You need it for provenance, the commit body and your final report.

Spend the effort here; it's what makes the draft worth reviewing. But stop when the remaining gaps are PDF-only, and record them as to-dos rather than hunting indefinitely.

## 3. Design the map

Think of the reader's journey: where they start, the checks they must pass, the stages, and where each branch leads.

- **Node types:** `start` (the reader's starting point), `eligibility` (rules to meet), `stage` (an exam, test or counselling step), `post` (a job), `promotion`, `info` (an explainer, a destination or a grouping node).
- **Routes:** `recommended` (default), `alternative` (a real but secondary path; dashed), `flexible` (pointers elsewhere, such as "Other routes").
- **Badges** only from the enum in `schema.ts`: `12th-pass`, `graduate-only`, `age-capped`, `physical-standards`, `women-specific`, `category-relaxation`. Use one only when a sourced fact supports it.
- **Size:** 5 to 14 nodes. Fewer, well-sourced nodes beat many thin ones.
- **Layout:** columns at x = 0, 250, 500, 750 (at most four, so the map fits the 1024 px page without shrinking) and rows at y = 0, 130, 270, 400, 530, 660. Centre a single node at x = 375; two side by side at 125 and 625. When more than four branches leave one node, group some under an `info` node (as "Professional courses: CA, CS, CMA" does in the Commerce roadmap). Keep edges from passing behind other nodes: a child should sit in a column with nothing in between, or under a node that has no children of its own.
- Node IDs are `n1`, `n2`, ... in reading order. They are permanent once published.

Existing roadmaps are good references: `after-12th-commerce` (stream with a grouping node), `jee-main` (exam with counselling), `gate` (small exam).

## 4. Write the content

Write a spec file in the scratchpad (not the repo), copying `references/spec-template.py`. Then generate the files:

```
python -I .claude/skills/draft-roadmap/scripts/mkroadmap.py <scratchpad>/<slug>.py
```

The script writes `graph.json`, `nodes/en|hi/<slug>@<id>.md` and `faq/en|hi.yaml`, quotes titles that contain `: `, and adds provenance to English files only (Hindi inherits it). Run it from the repo root.

Content rules that matter most:

- **Every node that states a fact** gets a `source` (its provenance URL). Pure navigation nodes (the start node, "Other routes", a grouping node) don't need one.
- **Resources:** list the official pages you opened as `official` resources on the node where they help. Add free videos or articles only if you opened them and they match their title. Never add premium items without a provider and a published price.
- **Editor to-dos** go in italics at the end of the node body, in both languages: `*Editor to-do: …*` / `*संपादक के लिए: …*`.
- **Hindi** must be natural and use the words aspirants search for: keep exam and body names recognisable (जेईई मेन, एसएससी सीजीएल, सीयूईटी, NTA, IIT), write numbers with the digits 0-9 as the existing files do, and keep the same facts and to-dos as the English text, no more, no less.
- **FAQs:** 4 to 6 questions a student would actually ask. Answers restate only facts already in the node files; if a natural question has no sourced answer, leave it out.
- **Quick summary (optional, recommended for exams):** `quick-facts/en.yaml` and `quick-facts/hi.yaml`, a list of 6 to 12 rows `{label, value}` shown as a table at the top of the page (conducting body, official website, purpose, papers, mode, sessions, duration, languages and so on). `value` is short inline Markdown. Like FAQ answers, every row restates a fact already in a node with provenance; Hindi has the same rows. Write these files by hand after running the script.
- **Never** put vacancies, dates or the year in the roadmap title or summary. Year-specific facts belong in node text.
- Exam-cycle YAML (`content/exams/<exam>/<cycle>.yaml`) is only needed when you have sourced post-wise rules for the eligibility checker. For a first draft, node provenance is enough; mention the cycle file as a next step if it applies.

## 5. Check it

1. `npm run validate`, `npm test`, `npm run check`, then `npm run build`. Fix every error. Warnings about unverified provenance are expected.
2. The dev server only discovers a new roadmap folder on restart: stop the `disha-dev` preview server you started and start it again before opening the page.
3. Look at the page at 1280×800 and 375×812: the map (no overlapping nodes or edges hidden behind nodes), one node drawer, the mobile timeline, and the home-page card in Hindi. If you change the theme or other `localStorage` keys while testing, restore them afterwards; the user's own preview browser keeps them.

## 6. Record and commit

- `CHANGELOG.md`, under `## [Unreleased]` → `### Content`: one line naming the roadmap, step count, what it covers, the official bodies whose pages were used, "**All facts are unverified** until an editor checks them", and what is still to add.
- `CLAUDE.md` §10 "Current status": add the roadmap to the done list with its open gaps; remove it from "Next" if it was there.
- Commit on the content branch, Conventional Commit style, with the sources in the body:

```
content(<slug>): add <Title> roadmap

<One or two lines on what the map covers.> All facts are unverified.

Sources (opened YYYY-MM-DD):
- https://...

<Which gaps are left as editor to-dos and why.>
```

End the message with the attribution line the session's instructions give. Don't merge or push: CLAUDE.md requires the user's go-ahead for that.

## 7. Report

Tell the user, briefly: the URL path, the steps on the map, which official sites the facts came from, the editor to-dos (and why each couldn't be sourced), anything you decided on their behalf (slug, category, a branch base), and that nothing is merged or pushed. Then offer an independent review with the `review-roadmap` skill (it runs in a fresh subagent, so it doesn't share your assumptions) before merging.

# CLAUDE.md: Disha

Claude loads this file at the start of every session. Follow it without being asked. When the project changes (new folders, commands or conventions), update this file in the same branch.

## 1. What this project is

**Disha** is a free, visual, multilingual "roadmap.sh for Indian careers". It shows Indian job seekers, after Class 12 or after graduation, which jobs exist, how to get there (eligibility, then selection stages, then post, pay level and promotions), and where each path leads.

- The core unit is an **exam or job pathway**, not a skill tree.
- The site is **mobile-first, low-data, bilingual** (English by default, full Hindi alongside), and tied to official sources.
- Full analysis and phased plan: [PLAN.md](PLAN.md). Read the relevant part before designing a new feature.
- MVP target (PLAN.md §3.2): about 25 roadmaps (EN/HI), an eligibility checker, PWA/offline, shareable images, and progress stored on the device.

## 2. Non-negotiables

1. **Never fabricate facts.** Vacancies, ages, dates, pay, relaxations, exam patterns and NCO codes must come from a cited source. If a value is unknown, leave it `null` and add an editor to-do. Never guess.
2. **Every fact carries provenance:** `source` URL, `verified_on`, `verified_by`. `verified_on` stays `null` until a human has checked it against the official notification PDF. The UI shows "unverified" for any null.
3. **Clean-room only.** Don't copy roadmap.sh code, content, editor or visual design assets; its licence forbids reuse. Generic ideas, such as clickable node graphs and legend semantics, are fine. React Flow (MIT) is fine.
4. **Privacy (DPDP Act).** Many users are minors. The eligibility checker and progress run **client-side only**. No personal data goes to a server, URL or analytics. Get legal review before adding accounts.
5. **Neutrality.** Sponsors or partners never change eligibility results or ranking.

## 3. Tech stack

- **Astro 7**: static output, `i18n` with `prefixDefaultLocale` and default `en` (Hindi at `/hi/`).
- **React 19 islands**, mainly `RoadmapViewer` and `EligibilityChecker`.
- **@xyflow/react 13** (React Flow). v13 themes itself through CSS `light-dark()` and has no `colorMode` prop. `global.css` sets its `color-scheme` from the site theme (`.dark .react-flow`).
- **Tailwind 4** through `@tailwindcss/vite`. Design tokens live in `src/styles/global.css` under `@theme`.
- **lucide-react** for all UI icons. Brand logos (social links only) come from **simple-icons** (CC0), used at build time in `Footer.astro`. Don't add another icon library.
- **Zod 4** for schemas, `yaml` for parsing YAML, `marked` for node Markdown.
- **Node 24.** `.ts` scripts and tests run natively (type stripping), so imports must use the `.ts` extension.
- OS: Windows. The shells are PowerShell and Git Bash.

## 4. Commands

```
npm run dev        # dev server at http://localhost:4321 (redirects to /en/)
npm run validate   # content schema and cross-reference check (CI gate)
npm test           # node:test unit tests in tests/
npm run check      # astro check (TypeScript + .astro)
npm run build      # validate + static build to dist/
STRICT_VERIFIED=1 npm run validate   # release gate: unverified facts become errors
```

## 5. Directory structure

```
PLAN.md                         product analysis and roadmap (source of intent)
CLAUDE.md                       this file
CHANGELOG.md                    Keep a Changelog; update in every branch (§8a)
LICENSE                         all rights reserved (proprietary); lists third-party licences
content/                        ALL roadmap content (Git is the CMS)
  catalog.yaml                  home-page categories; roadmaps not built yet are "Coming soon" placeholders
  roadmaps/<slug>/graph.json    nodes (id, slug, type, route, badges, nco?, position) + edges
  roadmaps/<slug>/nodes/<locale>/<node-slug>@<node-id>.md   node text; frontmatter: title, resources[], provenance? (en file is the source of truth)
  roadmaps/<slug>/faq/<locale>.yaml   FAQ list [{q, a(markdown)}]; answers restate only sourced facts
  roadmaps/<slug>/quick-facts/<locale>.yaml   optional "Quick summary" table [{label, value(inline markdown)}], max 12 rows; rows restate only sourced node facts
  exams/<exam>/<cycle>.yaml     exam-cycle facts (status, age_ref_date, qualification, vacancies, posts[])
src/
  lib/schema.ts                 Zod schemas: the content contract. Change it here first.
  lib/content.ts                build-time loader + cross-checks (slug/id match, unknown nodes)
  lib/viewmodel.ts              loaded content -> serialisable props for islands
  lib/eligibility.ts            pure client-side checker (no exam policy hard-coded)
  lib/i18n.ts                   UI strings for hi + en (keys must exist in both)
  lib/site.ts                   site settings: social profile links (url: null = placeholder)
  lib/icons.ts                  node-type, badge and roadmap-kind -> lucide icon mapping
  lib/updated.ts                build-time "last updated" date from Git (null outside a checkout)
  components/RoadmapViewer.tsx  map (desktop) / timeline (mobile), toolbar, progress, share
  components/Resources.tsx      official / Free / Premium resource groups in the node drawer
  components/Sheet.tsx          shared drawer/bottom-sheet shell (node details, eligibility)
  components/EligibilityChecker.tsx   form + results, rendered inside a Sheet from the toolbar icon
  components/Footer.astro       site footer
  components/FaqSection.astro   FAQ accordion + FAQPage JSON-LD
  components/QuickFacts.astro   "Quick summary" table at the top of a roadmap page
  components/RoadmapMeta.astro  trust strip under every roadmap title (verification status, last updated)
  layouts/Base.astro            header, language switch, hreflang
  pages/index.astro             redirects to /en/
  pages/[lang]/index.astro      home: collapsible category sections from catalog.yaml
  pages/[lang]/[roadmap].astro  roadmap page
  styles/global.css             tokens, dark palette, React Flow overrides, .node-body, tooltips, animations
scripts/validate-content.ts     CI content gate
tests/*.test.ts                 unit tests (node:test)
public/                         static assets (favicon.svg, fonts/rethink-sans/ with its OFL licence)
.claude/launch.json             dev-server config for the preview pane
.claude/settings.json           project settings (mobile-app plugin disabled here)
.claude/skills/draft-roadmap/   project skill: research a topic and draft a full roadmap (SKILL.md, scripts/mkroadmap.py, references/spec-template.py and pdf-in-browser.md)
.claude/skills/review-roadmap/  project skill: independently fact-check a roadmap against its sources (SKILL.md, scripts/facts.py, references/report-template.md)
reviews/<slug>/<date>.md        review reports and verifier checklists (audit trail; never overwrite)
```

## 6. Content rules

- **New roadmaps:** use the `draft-roadmap` skill (`.claude/skills/draft-roadmap/`). It researches official sources and writes every file below; keep the skill in step when these rules change.
- **Reviews:** after a draft, and before anyone verifies facts, run the `review-roadmap` skill in a fresh subagent. It checks every fact against its source and writes `reviews/<slug>/<date>.md` with a verifier checklist. It never sets `verified_on`; only a person who has checked the official document does.
- **Node IDs** (`n1`, `n2`, …) are permanent once published. Never renumber them. Add new IDs instead.
- Each node needs an English file (required) and a Hindi file (expected; a missing one is a warning). The file name must be `<slug>@<id>.md`, and the slug must match `graph.json`.
- `route`: `recommended` | `alternative` | `flexible`. `type`: `start` | `eligibility` | `stage` | `post` | `promotion` | `info`.
- Badges come only from the enum in `schema.ts`. If you need a new badge, add it to the schema, `i18n.ts` (both languages) and `icons.ts`.
- **Exam cycles:** create a new YAML file per cycle (for example `2026.yaml`) so history is kept. Never overwrite an old cycle's facts.
- **Age rules:** enter `min`, `max` and `relax` only as stated in the notification. Combined relaxations (PwBD plus category, ex-servicemen) are not modelled yet; don't fake them.
- **Node provenance:** a node that states facts and has no exam-cycle post behind it (stream roadmaps, info nodes) must carry `provenance:` (`source`, `verified_on: null`, `verified_by: null`) in its **English** file; Hindi inherits it. The drawer then shows the unverified notice with the source link.
- Use `NCO-2015` codes on job and post nodes only when you have the verified code.
- Hindi should use the terms aspirants actually search for. Keep exam names recognisable, for example "एसएससी सीजीएल".
- **Resources** (node frontmatter `resources:`) take these fields: `title`, `url`, `type` (`official|video|article|blog|course|book|pdf|tool|app`), `access` (`free` by default, or `premium`), and optional `provider`, `language` (`hi|en|hinglish|other`), `sponsored` and `price_inr`.
  - The drawer shows **official links** first and always visible, then a collapsible **Free resources** section (shown only when the node has free items), then a collapsible **Premium resources** section that appears only when a node has premium items.
  - Premium items **require** a `provider`. A `price_inr` must be the provider's published price, never estimated. Free items cannot have a price, and official links are always free.
  - Paid or affiliate placements set `sponsored: true`. The UI then shows a "Sponsored" label, and premium or sponsored links get `rel="sponsored nofollow"`. Paid items never rank above free ones (PLAN.md §3.6 neutrality).
  - **Never add a URL you haven't opened.** Check that each link loads and matches its title. Prefer Hindi resources, then Hinglish, then English.
  - Order within a group follows the file, so put the best resource first.
- **Catalog** (`content/catalog.yaml`): every published roadmap must be listed under one category, or validation fails. A slug without a roadmap folder is a "Coming soon" placeholder and needs a title in every locale. When you build a placeholder, create `content/roadmaps/<same-slug>/`; its catalog `title` may stay as a short card label (the roadmap page uses the full title from `graph.json`). A new category id goes in `CATEGORY_IDS` (`schema.ts`) and `CATEGORY_ICON` (`icons.ts`). Names only in the catalog, never facts.
- **Quick summary** (`quick-facts/<locale>.yaml`, optional): a table shown between the trust strip and the map. Like FAQ answers, each row only restates a fact a node already carries with provenance, so it never adds a new figure. English is the source of truth; Hindi needs the same rows (a missing or shorter Hindi file is a warning). Keep vacancy totals out of it.
- After any content change, run `npm run validate`.

## 7. UI and design conventions

- **Minimal and modern.** Use the zinc neutral palette with one saffron accent (`orange-500/600`), generous whitespace, `rounded-xl` to `rounded-3xl` cards, thin `zinc-200` borders, and soft shadows only on hover.
- **Icons before text.** Controls are icon buttons, and each one **must** have an `aria-label` and a `data-tip` tooltip. Primary form actions may keep a short text label on mobile.
- **Responsive on both phone and PC, always.** Test at 375×812 and 1280×800.
  - Desktop shows the graph map, a right-hand drawer, and a canvas sized to the graph (mouse-wheel zoom off).
  - Mobile shows the vertical timeline and a bottom sheet with a drag handle. The server render is the timeline (SEO and no-JS).
- Every UI string goes in `src/lib/i18n.ts` for **both** `hi` and `en`. Never hard-code visible text in components.
- Islands receive only serialisable props: pass `locale` and call `t(locale)` inside, because functions can't cross the island boundary.
- Use `className` (not `class`) on React components, including lucide icons, inside `.astro` files.
- Performance budget: keep JS on content pages small, and prefer SVG to images. The only web font is **Rethink Sans** (self-hosted variable font, SIL OFL; keep `OFL.txt` next to it). It has no Devanagari, so Hindi falls back to the system Devanagari fonts in `--font-sans`. Don't add more web fonts or load fonts from a CDN; if the font file ever changes, convert it to WOFF2 to save bytes.
- **Roadmap trust strip** (`RoadmapMeta.astro`) is the same on every roadmap page, in this order: verification status, then last updated. Keep it to these two items. Every value is computed (`trustMeta()` in `content.ts`, Git date in `updated.ts`); never type a status or date by hand, and never show "Verified" unless every fact group has `verified_on`. Don't show exam year or vacancy totals in the page header.
- Respect `prefers-reduced-motion`.
- **Light and dark themes.** `<html class="dark">` is set before first paint from `localStorage['disha:theme']`, falling back to the OS preference. The header Sun/Moon button toggles it.
  - Dark mode works by **remapping the palette variables** under `.dark` in `global.css`: the zinc scale is inverted and accent tints become translucent washes. Write normal light-mode classes (`bg-white`, `text-zinc-900`, `bg-emerald-50`), and they flip automatically.
  - If you use a colour shade that isn't remapped yet, add it to the `.dark` block. Use `dark:` classes only when remapping can't express the style (for example the modal backdrop uses `bg-black/…`).
  - Never hard-code hex colours in components. For SVG or JS styles, use the CSS variables `--edge-*` and `--ring-*`, passed through `style={{…}}`, because SVG attributes don't resolve `var()`.
  - Check every UI change in both themes.

## 8. Git workflow (always follow)

The repository's default branch is **`main`**. `main` must always build and pass every check.

1. **Never commit directly to `main`.** Before starting any work, check the branch (`git status`). If you're on `main`, create a branch first.
2. **One branch per feature or roadmap**, created from an up-to-date `main`:
   - `feat/<short-name>`: new feature (for example `feat/pwa-offline`, `feat/exam-alerts`)
   - `content/<roadmap-slug>`: new or updated roadmap (for example `content/after-12th-science`, `content/ssc-chsl`)
   - `fix/<short-name>`: bug fix
   - `chore/<short-name>`: tooling, deps, config, docs (for example `chore/claude-md`)
3. **Commits:** small and focused, using [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat(viewer): add share button`
   - `content(ssc-cgl): add 2026 cycle facts`
   - `fix(eligibility): correct age boundary on ref date`
   - `chore(deps): bump astro`, `docs: update CLAUDE.md`, `test: …`, `refactor: …`, `style: …`

   Write the subject in the imperative, at most 72 characters, with no full stop at the end. Use the body for the *why*, and cite sources for content facts.
4. **Before every commit**, run `npm run validate`, `npm test` and `npm run check`. All must pass. Never skip hooks (`--no-verify`).
5. **Before merging into `main`**, run `npm run build` successfully, rebase on or merge the latest `main`, and do a quick visual check of affected pages on mobile and desktop.
6. **Merging:** open a PR if a GitHub remote exists. Otherwise merge locally with `git merge --no-ff <branch>`, so each feature stays visible in history. Delete the branch after merging.
7. **Never** force-push `main`, rewrite published history, or commit secrets. Keep `.env*`, keys and tokens out of the repo; `.gitignore` already covers `.env*`.
8. Commit or merge only when the user asks, or when the task they gave clearly includes it. Always confirm before merging into `main` or pushing.
9. **Changelog:** see §8a. Every branch that changes behaviour, UI or content updates `CHANGELOG.md` before it merges.
10. For releases, tag `main` with `vMAJOR.MINOR.PATCH` (see §8a).

## 8a. Changelog (always follow)

[CHANGELOG.md](CHANGELOG.md) follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/).

- **Add your entry in the same branch as the change**, under `## [Unreleased]`. Never write it as a separate follow-up.
- Sections, in this order: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`, `Content`. Use **Content** for new or updated roadmaps, new exam cycles and newly verified facts, and say whether facts are verified.
- Write one line per change, for users, not for Git. Say what changed and why it matters, not the file names. Don't paste commit messages.
- Skip pure refactors, test-only changes and CI tweaks unless they change behaviour.
- **On release:**
  1. Rename `[Unreleased]` to `## [x.y.z] - YYYY-MM-DD` and start a fresh empty `[Unreleased]` above it.
  2. Bump `version` in `package.json`.
  3. Commit as `chore(release): vx.y.z`, then tag `vx.y.z` on `main`.
- Version rules while below 1.0: MINOR for new features or roadmap batches, PATCH for fixes and fact corrections. 1.0.0 is the public MVP launch.
- Once a GitHub remote exists, add compare links at the bottom (`[Unreleased]: …/compare/vx.y.z...HEAD`).

## 9. Definition of done (any task)

- [ ] On a feature, content, fix or chore branch, not `main`
- [ ] `validate`, `test`, `check` and `build` all pass
- [ ] New UI strings exist in both `hi` and `en`
- [ ] Works at both 375 px and 1280 px wide, in light and dark themes
- [ ] Every new fact has a source, and an unverified one has `verified_on: null`
- [ ] Tests added or updated for logic changes (eligibility, schema, loaders)
- [ ] `CHANGELOG.md` entry added under `[Unreleased]`
- [ ] CLAUDE.md, README.md or PLAN.md updated if structure or behaviour changed
- [ ] Conventional commit(s) written; the user told what is not done or not verified

## 10. Current status and next steps

- Done: scaffold, content model, Zod validation, SSC CGL sample (EN/HI, **all facts unverified**), After High School: Science (EN/HI, **all facts unverified**; NEET subject/age rules, NATA eligibility and NDA details still to add), After High School: Commerce (EN/HI, **all facts unverified**; CA Foundation and CSEET eligibility, IPMAT details still to add), After High School: Arts / Humanities (EN/HI, **all facts unverified**; NCHM JEE and NCET eligibility still to add), JEE Main (EN/HI, **all facts unverified**, reviewed; expanded from the JEE (Main) 2027 bulletin with pattern, marking, fees, 2027 session dates, scoring and a quick-facts table; JoSAA total seat count and the Session 2 2027 notices still to add), JEE Advanced and GATE (EN/HI, **all facts unverified**; exam patterns and dates still to add from the bulletins), Polytechnic (Diploma) (EN/HI, **all facts unverified**; general map with state admission bodies as links; AICTE minimum marks and lateral-entry rules still to add), SSC CHSL (EN/HI, **all facts unverified**; DEO skill speed for para 8.1 departments, DEO Grade 'A' pay and promotion ladders still to add), IBPS PO (EN/HI, **all facts unverified**; probation period and promotion ladder still to add), UPSC Civil Services Examination (EN/HI, **all facts unverified**; per-service physical standards, pay levels, training, promotion ladders and Indian Forest Service age/attempt rules still to add; dates to update from the CSE 2027 notice), RRB NTPC (EN/HI, **all facts unverified**; Graduate and Under Graduate posts from the 2026 CENs; promotion ladders still to add), Agniveer (Agnipath Scheme) (EN/HI, **all facts unverified**; shared map with Army, Navy and Air Force branches; Army age reference date, Agniveer (Technical) subject rule, Adaptability Test and second-engagement pay still to add), IBPS Clerk / Customer Service Associate (EN/HI, **all facts unverified**; CRP CSA-XVI cycle; clerical-to-officer promotion path still to add), SSC MTS (EN/HI, **all facts unverified**; from the 2025 notice; Level-1 pay range, promotion ladders and the 2026 cycle still to add), SSC GD Constable (EN/HI, **all facts unverified**; medical standards, promotion ladder and 2027 dates still to add), RRB Group D (EN/HI, **all facts unverified**; from CEN 09/2025; Level 1 pay range and promotion paths still to add), NEET UG (EN/HI, **all facts unverified**; Class 12 minimum marks, state counselling portals, MNS and AFMC details, MBBS course length still to add), State Police Constable (EN/HI, **all facts unverified**; general map with state recruitment boards as links and Bihar 2025 and MP 2026 rules as labelled examples; UP and Haryana rules, training and promotions still to add), SBI PO (EN/HI, **all facts unverified**; promotion ladder above Scale I still to add), CLAT (EN/HI, **all facts unverified**; NLU degrees and seats, LL.M. duration and AIBE pattern still to add; UG and PG counselling on hold as of December 2026), NDA (EN/HI, **all facts unverified**; eyesight and weight standards, the Naval Academy 10+2 Cadet Entry rank on commission and the (II) cycle still to add), CTET (EN/HI, **all facts unverified**; consolidated NCTE qualification list from the 2014 Regulations, any age rule and KVS/NVS links still to add), SBI Clerk (EN/HI, **all facts unverified**; Main exam qualifying marks and promotion path still to add), CA (EN/HI, **all facts unverified**; reviewed; two-year articleship stipend rates still to add), RBI Grade B (EN/HI, **all facts unverified**; General stream with DEPR/DSIM alternatives; reviewed; Phase-II Paper-II and marks, DEPR/DSIM papers, interview marks and the grade ladder still to add), CDS (EN/HI, **all facts unverified**; CDS (I) 2027 notice; Navy eyesight standard (V2) and the Navy degree-marks rule still to check), AFCAT (EN/HI, **all facts unverified**; reviewed; minimum marks per branch still to confirm with the IAF), CAT (MBA) (EN/HI, **all facts unverified**; a second IIM example (IIMB), a group-discussion example, IIM fees and placements, and XAT/CMAT/GMAT pages still to add), UGC NET (EN/HI, **all facts unverified**; JRF fellowship amount, result date and accredited SET list still to add), NEET PG (EN/HI, **all facts unverified**, reviewed; 2026 bulletin facts, bulletin link (Google Drive copy) awaiting browser confirmation on natboard.edu.in; 2027 dates and cut-off, MCC round rules and fees, post-MBBS DNB duration and AIIMS/INI admission route still to add), CS (Company Secretary) (EN/HI, **all facts unverified**; reviewed; J&K/Ladakh fee concession, exam medium and pay data still to add), B.Sc Nursing (EN/HI, **all facts unverified**, reviewed; AIIMS prospectus details, state entrance test links, GNM course length and Post Basic B.Sc route still to add), NIFT (Fashion): B.Des and B.F.Tech (EN/HI, **all facts unverified**; from the 2027 prospectus; Stage 1 result, Situation Test and seat allocation dates still to add), B.Pharm (Pharmacy) (EN/HI, **all facts unverified**; PCI regulations and Pharmacy Act, state admission bodies as links; later DPEE sessions, 2026 B.Pharm syllabus changes, registration procedure and M.Pharm admission still to add), NID DAT (Design) (EN/HI, **all facts unverified**; from the 2027-28 NID admissions handbooks; DAT Prelims pattern, DAT Mains dates, format and weightages, counselling dates, NID Andhra Pradesh seats and the Andhra Pradesh and Haryana fees still to add), B.Arch via NATA (EN/HI, **all facts unverified**; NATA 2026 cycle with JEE Main Paper 2A as the other route; the Gazette copy of the 2024 eligibility amendment, NATA 2027 details, state counselling bodies and the architect registration procedure still to add), UCEED (EN/HI, **all facts unverified**; 2027 cycle; 2027-28 seat matrix, B.Des duration at IIT Guwahati and IIT Hyderabad, institute fees and UCEED 2028 dates still to add), AILET (EN/HI, **all facts unverified**; NLU Delhi only; B.A.LL.B. programme structure, LL.M. paper subjects and AIBE pattern (from the AIBE XXII notice) still to add, plus three wording conflicts in the 2027 notices to confirm), CMA (Cost and Management Accountant) (EN/HI, **all facts unverified**; reviewed; Intermediate/Final question pattern, ICoAS recruitment and the engineering-student entry semester still to add), Paramedical / Allied Health Courses (EN/HI, **all facts unverified**, reviewed; NCAHP rules from its letters and 2026 regulations; state admission portals and NEET (UG) 2027 confirmation for B.PT/B.OT still to add), State PCS (State Civil Services) (EN/HI, **all facts unverified**, reviewed; general map with state commissions as links and Bihar 72nd CCE and MP State Service Exam 2027 as labelled examples; MP exam marks and attempt rule, UP and Rajasthan rules, training and promotions still to add), State TET (EN/HI, **all facts unverified**, reviewed; general map on NCTE's TET framework with UPTET 2026, HTET-2026 and MAHATET June 2026 as labelled examples; NCTE's 2018 notification, MAHATET pass marks and validity, the postponed MAHATET date, REET, more states and recruitment links still to add), map, timeline and drawer UI, progress tracking, eligibility checker, minimal redesign.
- SSC CGL gaps: post-wise age bands, category relaxations, tier patterns and marks, promotion ladders, NCO codes, all to come from the official SSC notice.
- Every catalog roadmap is now built (no "Coming soon" placeholders left).
- Next, in the order PLAN.md gives:
  1. PWA with offline caching.
  2. Shareable roadmap images for WhatsApp.
  3. Pagefind search.
  4. Sector maps.
  5. Exam calendar and alerts (V1).
  6. More languages (V1).
- Not yet: accounts, a backend, the AI counsellor (V2).

## 11. Gotchas

- Plugin hooks from Power Platform plugins (mobile-app, power-pages, model-apps) can fire in this project and demand things like `@expo/vector-icons`. They don't apply to this Astro web project. The mobile-app plugin is disabled in `.claude/settings.json`. If another one blocks work, tell the user rather than working around it.
- React's controlled inputs ignore programmatic value changes when the value is unchanged. Keep this in mind when testing the checker through browser automation.
- `astro.config.mjs` `site` is a placeholder (`https://disha.example.in`). Replace it before launch, because hreflang URLs depend on it.

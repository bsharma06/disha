# Building a "roadmap.sh for Indian Careers": Analysis of roadmap.sh and a Build Plan for Post-12th and Post-Graduation Job Seekers

You can and should build this, but not by forking roadmap.sh. Its license bars reuse of its code and content. Copy its *model* instead: free, visual, clickable roadmaps backed by Git-versioned content, with accounts for progress tracking and paid AI/B2B features on top. Then rebuild that model for Indian careers, where the unit is an **exam- or job-pathway** (eligibility → selection stages → posts → pay level → promotions) rather than a skill tree. It should be Hindi/regional-language-first, mobile-first and tied to official sources.

## TL;DR
- **roadmap.sh works because of its format.** Interactive node-graph roadmaps sit on a static-first Astro + React stack. Content is community-maintained Markdown keyed to node IDs, and growth is SEO-driven. The site reports 374K GitHub stars, 3.2M+ registered users and 53K Discord members, and earns money from a $10/month Pro AI plan, a $10/seat/month Teams plan and advertising. Its license is restrictive: "personal use" only, so you must build your own code and content.
- **The gap in India is real and well documented.** The Bharat Career Aspiration Report 2024 (UNICEF YuWaah + iDreamCareer) found that only 9.36% of 4,968 surveyed students had received career guidance. Government and defence jobs were the top aspirations. Existing players either list jobs (NCS: 6.02 crore registered jobseekers), sell test prep (Adda247, Testbook) or sell paid psychometric counselling (Mindler from ₹2,400). None offers a free, visual "what jobs exist and how do I get there" map.
- **Build plan:** an Astro + React Flow (MIT) PWA with a typed exam/occupation data model built on NCO-2015 and official notifications. Add a rules-based eligibility checker, Hindi plus regional languages (Bhashini for draft translation, humans for review), notification alerts over WhatsApp and Telegram, and later an AI counsellor that answers only from your verified content. Start with about 25 high-demand roadmaps (SSC CGL/CHSL, RRB NTPC, IBPS PO/Clerk, UPSC CSE, state police and teaching exams, plus stream-wise "After 12th" maps). Launch in Hindi, and grow through exam-keyword SEO, YouTube, WhatsApp and school/college partnerships.

---

## Part 1 — Deep Analysis of roadmap.sh

### 1.1 What the site is today (December 2026)
The homepage describes itself as "Community driven roadmaps, articles and guides for developers to grow in their career." Main navigation: **Home, Roadmaps, AI Tutor, Courses (lesson "packs"), Videos, Projects, Guides, Newsletters**. Secondary links: **Get started, SQL course, Teams, Advertise, Terms, Privacy**.\[1\]

**Content inventory (homepage counts):**

| Section | Count / examples | Purpose |
|---|---|---|
| Role-based roadmaps | 31 (Backend, Frontend, AI Engineer, Cyber Security, DevOps, Data Analyst, Product Manager, UX Design, Engineering Manager, Technical Writer, DevRel…) | "Become an X" career paths |
| Skill-based roadmaps | 62 (Python, System Design, Java, DSA, SQL, Docker, Kubernetes, React, AWS, Claude Code, Vibe Coding…) | Deep dives into one technology |
| Best Practices | 5 (AWS, API Security, Backend Performance, Code Review, Frontend Performance) | Checklist-style, trackable |
| Courses / lesson packs | e.g., Git Fundamentals (14 lessons), JavaScript Foundations (15 lessons, 15 projects), CSS Fundamentals (20 lessons, 6 projects), "How LLMs Work" (45 videos) | Paid/structured learning |
| Guides | Long-form articles ("LLM as a Judge", "WebSocket vs SSE") | SEO traffic engine |
| Questions | "Top 60+ Angular Interview Questions", "30 C++ Interview Questions (+Quiz!)" | Interview prep + quizzes\[1\] |
| Projects | Project ideas per roadmap, with submission/solutions | Practice |
| Videos, Newsletters | Video explainers; topic newsletters | Retention |
| Changelog | Roughly monthly releases, e.g., "30 Nov 2026 – Courses, New Roadmaps, and a Website Revamp" | Signals active maintenance\[1\] |

Community figures on the homepage: **374K GitHub stars** ("Top 10 out of 28M" repos; "+90k every month"), **3.2M+ registered users**, and **53K Discord members** ("+2k every month"). The same page says it is "visited by hundreds of thousands of developers every month."\[1\] These are self-reported numbers. Third-party trackers broadly agree on stars (one lists 372,395).\[2\]

### 1.2 How an individual roadmap works
- **Format.** Each roadmap is a large flowchart of nodes connected by lines. Clicking a node opens a side panel with a short explanation and curated links.\[3\]\[4\] A 2024 capture of the panel shows headings "Free Resources" (items tagged ARTICLE, VIDEO, FEED) and "Premium Resources", plus the tip "Right-click on a topic to mark it as done."\[5\] That capture is secondhand and the current UI may differ.
- **Legend / path semantics.** The official PDF exports carry a legend with three entries: "Personal Recommendation / Opinion", "Alternative Option / Pick this or purple", and "Order not strict / Learn anytime."\[6\]\[7\] This is the key UX idea. A roadmap shows *what is recommended, what is an alternative, and what order does not matter*, instead of presenting one linear syllabus. A "Not Recommended" legend item could not be verified.
- **Progress tracking.** Signed-in users mark topics as done, in progress/learning, or skipped. The diagram becomes a personal checklist, and progress bars appear on the dashboard.\[4\]\[8\] Third-party tools built on roadmap.sh data use the states "learning / done / skip."\[9\]\[10\]
- **Other per-roadmap features.** PDF/image downloads (e.g., `/pdfs/roadmaps/react.pdf`), sharing, and an AI tutor that is aware of the roadmap context.\[11\] Public profiles show learning progress.
- **Custom and AI roadmaps.** Users can draw their own roadmaps in an editor (draw.roadmap.sh) and share them.\[8\]\[12\] The AI generator creates roadmaps on any topic. The premium page claims "160K+ Roadmaps Created" and "150K+ Courses Generated."\[8\]\[13\]\[14\]
- **Teams.** "Train, plan and track your team's skills and career growth": custom team roadmaps, assignments, onboarding/growth plans and skill-gap tracking.\[15\]\[16\]

### 1.3 Content model and sourcing
- **Repository.** The project began as GitHub charts by Kamran Ahmed. The repo is now `nilbuild/developer-roadmap` (formerly `kamranahmedse/developer-roadmap`).\[17\]\[18\] Its README says: "This repository holds the content behind the roadmaps on roadmap.sh," with the structure `roadmaps/<roadmap-slug>/content/<topic-slug>@<node-id>.md`.\[19\]\[20\]
- **One Markdown file per topic.** "Each markdown file is the content of a single topic on a roadmap. The node id in the file name is what links it to the topic… Merged changes are synced to the website automatically."\[20\] The visual graph (node positions, edges, styles) is stored separately as JSON produced by the editor.\[21\] Text content therefore stays easy to review in a PR, while layout is owned by the editor.
- **Contribution flow.** The issue template asks contributors to build new roadmaps "using our roadmap editor" and submit a link.\[12\] Content fixes come in as PRs against topic Markdown files. Analyses of the codebase note that the visual editor package (`@roadmapsh/editor`) is aliased to a dummy package for outside contributors, so the editor itself is not open.\[22\]

### 1.4 Tech stack and rendering
- **Astro + React islands.** Release notes for "Roadmap 4.0" describe a rebuild "from the ground up using… Astro.js and Tailwind CSS," with "Perfect Lighthouse scores" and mobile responsiveness.\[23\] Astro handles SSG/SSR for content pages. React powers the interactive islands (editor, dashboard, auth, AI chat).\[24\]\[25\]
- **Supporting libraries** (per codebase analyses of `package.json` / `astro.config.mjs`): Tailwind, Nanostores for state shared between Astro and React, **ReactFlow for custom and AI-generated roadmap rendering**, a Node standalone adapter, sitemap integration, Shiki for code highlighting and OpenAI for AI generation.\[25\] Repo language mix: TypeScript 84.5%, Astro 10.9%.\[12\]\[24\]\[25\]\[26\]
- **Evolution.** roadmap.sh engineer Arik Chakma wrote in his post "The Better Migration" that Astro "was the best choice for the static, content-heavy parts," but showed limits for interactive parts. He also gave the site's scale at the time as "2.2M+ users, 18k+ teams, 7M visits per month." The team "migrated the account and teams pages to React Router for now — more to come," running two apps on the same domain behind an Nginx reverse proxy. Lesson for you: static-first for content, a real SPA framework for app-like areas.

### 1.5 Business model and growth
- **Pricing.** Free plan: "20 AI chats, 2 AI courses (with 5 lessons), 2 guides, 2 roadmaps and 2 quizzes" as one-time allowances.\[13\]\[16\] **Pro: $10/month or $100/year** (App Store lists "Roadmap Pro Monthly $10.00 · Roadmap Pro Yearly $100.00").\[13\]\[27\] Pro adds unlimited AI, up to 100 custom roadmaps, chat history, all lesson packs and an AI-powered editor.\[16\]\[28\] **Team: $10/seat/month, billed annually, minimum 3 seats** ($120/seat/year).\[13\]\[15\]\[29\]\[30\]
- **Other revenue.** An "Advertise" page (sponsorship slots on high-traffic roadmap pages), a paid SQL course, and a mobile app published under "Insight Media Group."\[1\]\[27\]
- **Growth engine.** (1) GitHub virality: among the most-starred repos ever. (2) SEO: one canonical URL per roadmap and guide, plus "Top N interview questions" pages for high-intent queries. (3) Community: Discord, YouTube, newsletters. (4) Visible changelog cadence.

### 1.6 Why it succeeds, and its limits
**Strengths:** it shows the whole territory at a glance ("what have I not touched yet?"). It is free at the core, gives an opinionated but transparent ordering,\[3\]\[4\] offers low-friction progress tracking, and benefits from network effects through community curation.

**Limits (useful for your differentiation):** a comparison page from competitor Mochivia argues that roadmap.sh's paid AI Tutor and five Lesson Packs are attempts to close the gap, "but the core artifact is still a diagram — a very good diagram that does not teach." Nodes link out to third-party resources of uneven quality and age, and nothing verifies learning. It is English-only, developer-only, and has no notion of eligibility, deadlines, vacancies or pay. Those are the dimensions that matter most for Indian government jobs.

### 1.7 Licensing: a hard constraint
The current license file reads: "Everything including text and images in this project are protected by the copyright laws. You are allowed to use this material for personal use but are not allowed to use it for any other purpose including publishing the images, the project files or the content…" (Copyright © 2017–Present, Kamran Ahmed).\[31\] Metadata is inconsistent: an older commit page shows "CC BY 4.0", repo trackers show "NOASSERTION", and a SourceForge mirror lists "MIT".\[2\]\[26\]\[32\] The license file in the repo is what governs, and archived snapshots show the repo was CC BY-NC-ND 3.0 back in 2019.\[33\] **Conclusion: do not fork the code, reuse the editor, or copy roadmap content or visual design assets. Do a clean-room build.** React Flow, the rendering library they use, is **MIT-licensed** ("React Flow is MIT licensed").\[34\]\[35\] React Flow Pro is an optional support/examples subscription (Starter $169/month), not a license requirement.\[36\]\[37\]

---

## Part 2 — The Indian Context and Gap Analysis

### 2.1 The awareness problem (evidence)
- **Bharat Career Aspiration Report 2024** (UNICEF YuWaah + iDreamCareer; 4,968 Class 9–12 students from low-income families across 25 states, surveyed Aug–Dec 2023): only **9.36%** had received career guidance. The top influencers were **family members (30%)** and **school teachers (13%)**. **Government and defence services were the top career choices for both genders.** Boys had better access to career information as they moved up in education.\[38\]\[39\]
- **BCAR 2025** (UN-backed; 21,239 students in Classes 9–12): only **10.4%** reported professional guidance.\[40\]\[41\]
- Implication: the target user wants a sarkari naukri, gets advice from family, and has almost no structured information. Your product's first job is **awareness and orientation**. Test prep comes later.

### 2.2 Digital reach and language
The IAMAI–Kantar *Internet in India 2025* report counts **958 million active internet users**. Rural India has about 548 million of them (over 57%) and is growing nearly four times faster than urban India.\[42\] In the 2024 edition, **98% of users accessed content in Indic languages** and 57% of urban users preferred regional-language content. Mobile remains the primary access device.\[43\] **Design for Hindi-first, mobile-first, low data use.**

### 2.3 Career landscape to map

**After Class 12 (by stream):**

| Stream | Higher-education routes | Direct job/exam routes (examples) |
|---|---|---|
| Science (PCM) | B.Tech/B.E., B.Sc, B.Arch, BCA, diploma lateral | NDA (defence officer entry), RRB NTPC Under-Graduate posts, SSC CHSL, state police constable, Agniveer, ITI/apprenticeship |
| Science (PCB) | MBBS/BDS/AYUSH, B.Pharm, B.Sc Nursing, allied health, B.Sc Agriculture | Same 12th-level govt exams, plus paramedical/lab technician roles |
| Commerce | B.Com, BBA, CA/CS/CMA foundation, BMS | Same 12th-level govt exams, plus accounts assistant, banking sales, GST/tally roles |
| Arts/Humanities | BA (any), law (5-yr LLB), journalism, design, hotel management, B.Ed later | Same 12th-level govt exams, plus police, content and customer service roles |
| Vocational/ITI | ITI trades, polytechnic diploma | Apprenticeships (NAPS), RRB technician/ALP-type posts, skilled trades |

Railway undergraduate-level posts are a good example of a 12th-pass government route. RRB NTPC CEN 07/2025 notified **3,058** Under-Graduate posts: Commercial cum Ticket Clerk (2,424, Pay Level 3, initial pay ₹21,700) and Accounts Clerk, Junior Clerk and Trains Clerk (Pay Level 2, ₹19,900). The base age band was 18–30 on 1 January 2026.\[44\]\[45\]

**After graduation (major government routes, with sourced specifics):**

| Exam | Recent cycle facts | Stages | Posts / pay |
|---|---|---|---|
| **UPSC Civil Services** | CSE 2026 notified 4 Feb 2026 with "approximately 933" vacancies, 33 of them reserved for PwBD (per the official notice as summarised by Vajiram & Ravi). One tracker cites 1,016 from the Prelims result press note, so verify on upsc.gov.in. Age 21–32 on 1 Aug 2026. Attempts: 6 (Gen/EWS), 9 (OBC), unlimited within age limit (SC/ST) | Prelims (24 May 2026) → Mains (21–30 Aug 2026) → Personality Test (275 marks; final merit out of 2,025) | IAS, IPS, IFS, IRS and other Group A/B services |
| **SSC CGL** | 2025 cycle: **14,582** vacancies. Any bachelor's degree. Post-wise age bands 18–27 / 20–30 / 18–30 / 18–32 as on 1 Aug 2025 | Tier I and Tier II CBT (plus skill tests/DV for some posts) | Pay Level 4 (₹25,500–81,100: Tax Assistant, Postal Assistant) to Level 7 (₹44,900–1,42,400: ASO, Income Tax Inspector). Some trackers list Level 8 posts (AAO)\[46\]\[47\]\[48\] |
| **RRB NTPC (Graduate)** | CEN 06/2025: **5,810** posts. Age 18–33 on 1 Jan 2026 | CBTs + post-specific skill/aptitude tests | Station Master (L6, ₹35,400; 615 posts), Goods Train Manager (L5, ₹29,200; 3,416), Traffic Assistant (L4, ₹25,500)\[45\] |
| **IBPS PO** | CRP PO/MT-XV 2025: **5,208** vacancies in 11 public sector banks. Age 20–30 on 1 Jul 2025 | Prelims (17, 23, 24 Aug 2025) → Mains (12 Oct 2025) → Interview | Basic pay ₹48,480 (scale 48,480–2,000/7–62,480–2,340/2–67,160–2,680/7–85,920)\[49\]\[50\] |

The two RRB NTPC 2025 notices together total 8,868 posts (5,810 + 3,058).\[51\] Other families to cover with the same template, after verifying each against its official notification: SSC CHSL/MTS/GD/CPO/JE, IBPS Clerk/RRB, SBI PO/Clerk, RBI Grade B/Assistant, CDS/AFCAT/Agniveer, state PSCs, state police SI/constable, CTET/state TETs and teacher recruitment, GATE-based PSU recruitment, and judiciary (state judicial services). I did not independently verify cycle-level numbers for these families, so source them from upsc.gov.in, ssc.gov.in, rrb portals, ibps.in and state commission sites during content build.

**Private-sector and skill routes:** IT/ITES, BFSI sales and operations, healthcare (nursing, allied health), digital marketing, design, hospitality, logistics/warehousing, retail, and skilled trades. **Apprenticeship is the most under-marketed route.** In calendar year 2025, **11.84 lakh** apprentices were engaged under NAPS and **5.23 lakh** under NATS. A February 2026 PIB release from the Ministry of Skill Development cites third-party evaluations by AJNIFM (for NAPS) and NILERD (for NATS): **72%** and **74%** of apprentices respectively moved into full-time employment after completing training. The minimum stipend range has been **₹6,800–₹12,300/month since 11 September 2025**.\[52\]\[53\] The government share is up to 25% of stipend (max ₹1,500/month) under NAPS and 50% (up to ₹4,500/month) under NATS.\[54\] One caution: only 643,222 of 1.23 million NAPS apprentices engaged in FY26 completed training.\[55\]

### 2.4 Existing platforms and the gap

| Platform | What it does well | Gap vs. a roadmap.sh-style product |
|---|---|---|
| **NCS (ncs.gov.in)**, Ministry of Labour & Employment | Scale: as of 20.11.2025, **6.02 crore jobseekers**, **54.27 lakh employers**, **8.17 crore vacancies mobilized**; 407 Model Career Centres; 1,180+ counsellors and 55 lakh+ guidance sessions (as of 20.01.2026); career information across **52 sectors** in video and text | A job-listing and matching portal, not a visual "path" explainer. Hiring outcomes are not mandatorily reported\[56\]\[57\]\[58\] |
| **Adda247, Testbook** (test prep) | Massive reach (Adda247 self-reports "4 crore+ students every year", 500+ exams, 8+ languages); vernacular | Monetizes *after* the student has picked an exam. Career discovery is a funnel, not neutral guidance\[59\]\[60\] |
| **Mindler, iDreamCareer** (psychometric counselling) | Structured assessment (Mindler: 56 parameters, 5 dimensions); institutional programmes | Paid (Mindler assessment ₹2,400; packages up to ₹11,400). Career libraries are curated lists (Mindler "150+ careers"). Not exam-pathway maps\[61\]\[62\]\[63\]\[64\] |
| **Careers360, Shiksha** (education portals) | College/exam news, predictors, SEO depth | College-admission focus; no reliable public usage figures were found in this research |
| **Sarkari-result style sites** | Fast notification aggregation | Ad-heavy, unstructured, frequently inaccurate copies; no career progression or comparison |

**The white space:** a **free, neutral, visual, multilingual atlas** answering "What jobs exist for someone like me, how do I get there, what does the job pay, and where does it lead?" It should then hand off to NCS for listings, official sites for applications, and prep platforms for coaching.

### 2.5 Authoritative data sources
- **NCO-2015** (DGE, Ministry of Labour): roughly 3,600 civilian occupations across 52 sectors, aligned with ISCO-08, with an 8-digit hierarchy of 9 divisions. In December 2026 the DGE published an "Addendum to NCO-2015" that places 518 new occupations under 138 newly created codes and maps 124 more to 21 existing codes. A separate green-occupations compilation reviewed 450 occupations and identified 154 as new, placing them under 61 new codes. **Use NCO codes as the primary key for every job node.**
- **Official notifications:** upsc.gov.in, ssc.gov.in, RRB regional sites, ibps.in, sbi.co.in/careers, rbi.org.in, state PSC sites, joinindianarmy/Agniveer portals.
- **Pay:** 7th CPC pay matrix (levels and entry pay as quoted in notifications).
- **Skills and apprenticeships:** NCS, Skill India Digital Hub (integrated with NCS), apprenticeship portals, NSDC qualification packs. NCO-2015's last two digits indicate QP-NOS availability.\[65\]\[66\]
- **Language:** Bhashini (MeitY, launched July 2022) offers translation, ASR and TTS APIs for the 22 scheduled languages, free after registration with usage limits.\[67\]

---

## Part 3 — Concrete Plan: "Disha" (working name) — roadmap.sh for Indian Careers

### 3.1 Product concept and information architecture
Four roadmap types, all on one graph engine:

1. **Stream/stage roadmaps (discovery):** "After 10th", "After 12th Science (PCM)", "After 12th Commerce", "After Graduation (BA/B.Com/B.Sc/B.Tech)", "After ITI/Diploma". Nodes fan out to sectors and specific routes.
2. **Exam roadmaps (government):** for example **SSC CGL**: Eligibility (degree, age band per post, category relaxation) → Application window → Tier I (subjects, marks) → Tier II → skill test/DV/medical → **Posts** (each a node with department, pay level, posting nature) → **Promotion ladder** (e.g., Inspector → Superintendent). Each node carries a "last verified" date and a link to the official notification PDF.
3. **Job-role roadmaps (private/skilled):** "Become a Bank PO" (government and private-bank variants as *alternative* branches), "Become a Staff Nurse", "Digital Marketing Executive", "Electrician (ITI → apprenticeship → licence)".
4. **Sector maps:** Railways, Banking, Defence, Teaching, Police, Healthcare, IT. These answer "show me *all* jobs in this sector" by qualification level, the core pain the user described.

**Reuse roadmap.sh's legend semantics, adapted:** *Recommended route*, *Alternative route*, *Order flexible*, plus India-specific badges: **12th-pass eligible / Graduate-only / Age-capped / Physical standards / Women-specific vacancies / Reserved-category relaxation**.

### 3.2 Features: MVP vs later

| Phase | Features |
|---|---|
| **MVP (months 0–4)** | ~25 roadmaps; clickable nodes with official links; Hindi + English; "last verified" stamps; **eligibility checker** (DOB, category, qualification, state → list of exams you qualify for *today* and when you age out); bookmarks + progress (done/preparing/skip) stored locally with optional login; PWA offline; shareable images for WhatsApp |
| **V1 (months 4–9)** | Exam calendar + alerts (WhatsApp/Telegram/web push); salary & promotion comparison across posts; 3–4 more languages (Tamil, Telugu, Bengali, Marathi); school/college dashboards (like roadmap.sh Teams); contributor workflow |
| **V2 (months 9–18)** | AI counsellor (RAG over verified content only, answers cite nodes); custom roadmaps for counsellors/teachers; voice queries via Bhashini ASR; community Q&A; private-sector job-role expansion mapped to NCO |

### 3.3 Technical architecture (recommended)

**Frontend and rendering**
- **Astro 5 + React islands + Tailwind.** This is proven on roadmap.sh for content-heavy SEO pages with interactive spots. If your app surface (dashboards, counsellor tools) grows, follow roadmap.sh's own path and put those under a separate React Router/Next.js app behind the same domain.\[22\]\[68\]
- **Graph rendering:** **React Flow (@xyflow/react, MIT)** for interactive maps.\[35\] For SEO and low-end phones, **pre-render each roadmap to static SVG at build time** and hydrate React Flow only on interaction. Also provide a **mobile "list mode"**: a vertical, collapsible outline of the same graph, because wide flowcharts are painful on 5-inch screens.
- **Editor:** build an internal editor on React Flow (drag nodes, set type/badges, link to content IDs) that exports JSON. Use ELK.js or dagre for auto-layout so translators never touch layout.

**Content model (Git as source of truth, validated in CI)**
```
content/
  roadmaps/ssc-cgl/graph.json            # nodes, edges, positions, node types
  roadmaps/ssc-cgl/nodes/en/tier-1@n12.md
  roadmaps/ssc-cgl/nodes/hi/tier-1@n12.md
  exams/ssc-cgl/2025.yaml                # structured cycle data
  occupations/nco-2015/2422.xxxx.yaml    # job facts keyed by NCO code
```
- Mirror roadmap.sh's `topic@node-id.md` convention so content edits are plain-Markdown PRs. Add **structured YAML for facts** (age bands, cutoff dates, pay level, vacancies, stages, source URL, `verified_on`, `verified_by`) validated with **Zod/JSON Schema** in CI. A PR that changes a fact without a source URL fails the build.
- **Eligibility rules as data**, e.g. JSON Logic:
```json
{"exam":"ibps-po-2025","age_ref_date":"2025-07-01",
 "age":{"min":20,"max":30,"relax":{"SC":5,"ST":5,"OBC":3,"PwBD":10}},
 "qualification":["graduate_any"],"source":"https://ibps.in/...","verified_on":"YYYY-MM-DD"}
```
The checker runs **client-side** (works offline, no PII leaves the device). Unit-test every rule against the examples in the official notification.

**Backend**
- **PostgreSQL** (managed: Supabase/Neon/RDS Mumbai) for users, progress, alert subscriptions and org/school accounts. A thin API (Node/Hono or Fastify) or Supabase RLS.
- **Search:** Pagefind (static, free) at MVP. Move to Typesense/Meilisearch with Hindi tokenisation and transliteration ("ssc cgl" ↔ "एसएससी सीजीएल") later.
- **Notification pipeline:** scheduled scrapers/RSS watchers on official sites → diff detection → **human verification queue** → publish → fan-out to WhatsApp Business API, Telegram bot and web push. Never auto-publish scraped data.

**i18n**
- Astro i18n routing (`/hi/ssc-cgl`, `/ta/ssc-cgl`) with `hreflang`. Node IDs stay constant across languages. Use **Bhashini** for first-draft translation, then human reviewers. Exam terminology must match what aspirants actually search (Hinglish is common), so maintain a glossary.

**Performance / mobile**
- PWA with service worker caching roadmaps you have viewed; JS budget under 100 KB on content pages; system fonts plus subsetted Devanagari/Tamil fonts; image-free SVG roadmaps; and an "SMS-lite" text view.

**AI (V2)**
- RAG over your verified Markdown/YAML only (pgvector), answers must cite node IDs and official links, refuse to state dates or vacancies that are not in the store, multilingual via the LLM plus Bhashini. Log questions as a demand signal for new roadmaps. roadmap.sh's AI tutor is roadmap-context-aware; copy that design.\[69\]

**Analytics, privacy, hosting**
- PostHog or Plausible (self-hostable). Cloudflare Pages/Workers or Vercel with an India edge for static content.
- **India's DPDP Act 2023** requires verifiable parental consent to process children's data (under 18). Many Class 11–12 users are minors, so keep the core product login-free and device-local, and get legal review before collecting accounts.

**Licensing of your project:** code under MIT/Apache-2.0 (or AGPL if you fear clones), content under **CC BY-SA 4.0** to attract contributors and NGOs, with clear attribution for government data.

### 3.4 Content strategy and accuracy
- **Accuracy is the moat.** Every fact node shows *source + last verified date*. Use an **exam-cycle lifecycle**: Upcoming → Notified → Application open → Exam → Result → Archived. Each cycle is a new YAML file so history is preserved, and roadmaps render "last cycle" facts with a banner until the new notification lands.
- **Editorial model:** a small paid core team (2–3 subject editors for government exams) plus reviewed community contributors (retired officials, teachers, successful candidates), a two-person review rule for fact changes, and a public changelog, as roadmap.sh does.
- **Coverage priorities:** start with exams that have the largest vacancy pools and 12th-pass eligibility (RRB NTPC UG, SSC CHSL/GD, state police, Agniveer), plus SSC CGL, IBPS PO/Clerk and UPSC CSE for graduates, and the "After 12th" discovery maps. Then build out NCO-mapped private roles sector by sector, starting with the 52 NCS sectors.

### 3.5 Go-to-market in India
- **SEO:** programmatic but human-checked pages per *post* ("Income Tax Inspector – salary, promotion, how to become") and per *query intent* ("12th ke baad sarkari naukri", "graduation ke baad bank job"). Publish Hindi first, with structured data (FAQ, JobPosting only where accurate).
- **YouTube/Shorts and Instagram Reels:** 60-second "roadmap walkthroughs" exported straight from the graph.
- **WhatsApp/Telegram:** channels per exam family and per state. Shareable roadmap images with deep links are the viral loop, playing the role GitHub stars play for roadmap.sh.
- **Institutions:** NCS Model Career Centres, ITIs, government schools (Class 10–12 career periods), college placement cells and NGOs. Offer a free counsellor dashboard.
- **Open-source community:** a public GitHub content repo plus "Hacktoberfest-style" translation drives in colleges.

### 3.6 Monetization (keep the core free)
- **B2B/B2G:** school and college dashboards (per-seat, modelled on roadmap.sh Teams at $10/seat/month, but priced for India; test pricing). CSR-funded deployments in districts. State government partnerships.
- **Sponsorship:** clearly labelled sponsor slots (roadmap.sh runs an Advertise page). Avoid paid placement inside eligibility results.
- **Premium AI counsellor and alerts** at a low INR price (to be validated; no benchmark price sourced here).
- **Referral partnerships** with test-prep platforms, with disclosure. This is a conflict-of-interest risk, so keep recommendations neutral and ranked by your own criteria.

### 3.7 Phased timeline

| Phase | Duration | Deliverables | Success metric |
|---|---|---|---|
| 0. Discovery | Weeks 0–4 | 30 student/parent interviews in two Tier-2/3 districts; schema design; 3 prototype roadmaps | Users can explain a route back to you |
| 1. MVP | Months 1–4 | Astro + React Flow site, 25 roadmaps (EN/HI), eligibility checker, PWA, editor v0, CI fact validation | Weekly active users; roadmap completion rate; share rate |
| 2. V1 | Months 4–9 | Alerts pipeline, 4 more languages, comparisons, school dashboard, contributor program | Alert subscribers; institutional pilots |
| 3. V2 | Months 9–18 | AI counsellor (RAG), voice, private-sector expansion by NCO, custom roadmaps | Retention across exam cycles; revenue from B2B |

Team for MVP: you (full-stack lead), 1 frontend/graph engineer, 1–2 content editors (government exams, Hindi), a part-time designer.

### 3.8 Risks and mitigations
- **Stale or wrong exam data → loss of trust.** Mitigate with verification dates, source links, human review queue and cycle-versioned data.
- **Legal (licensing).** No roadmap.sh code, content or design assets. Clean-room build. React Flow is MIT.
- **Minors' data (DPDP).** Login-free core, device-local state, consent flows before accounts.
- **Funnel capture by test-prep incumbents.** Your neutrality and breadth (private, skilled and apprenticeship routes, not just exams) are the differentiation.
- **Mobile UX of large graphs.** Pair graph view with list view, SVG pre-rendering, offline caching.
- **Monetization pressure eroding neutrality.** Publish a recommendation policy; sponsors never alter eligibility or ranking.

### 3.9 Differentiation summary
1. **Eligibility-aware** roadmaps (age, category, qualification, state), which roadmap.sh does not need and Indian users do.
2. **Outcome-first nodes:** post → pay level → promotions, not just a syllabus.
3. **Vernacular and offline by default.**
4. **Neutral handoff** to NCS listings, official application portals and apprenticeships.
5. **Verifiable**: every fact sourced and dated.

---

## Caveats
- Exam figures (vacancies, ages, dates, pay) come from widely corroborated secondary trackers of official notifications. Several conflicts exist, e.g., UPSC CSE 2026 at "approximately 933" vacancies (the official notice's own wording) vs. 1,016, and some SSC CGL trackers include Level 8 posts. Verify every number against the official PDF before publishing.
- roadmap.sh user, star and Discord counts, and Adda247's "4 crore+" reach, are self-reported. roadmap.sh's internal architecture details come partly from third-party code analyses (DeepWiki) and an engineer's blog, not official docs.
- No reliable public usage figures were found for Careers360, Shiksha or Testbook, so none are cited.
- NCO-2015 occupation counts vary by document ("approximately 3,600" in DGE's 2026 addenda vs. other figures in older volumes).\[70\]\[71\] Use the DGE's current datasets.
- DPDP Act guidance here is a product-design flag, not legal advice.

## Sources

1. [Developer Roadmaps - roadmap.sh](https://roadmap.sh/)
2. [kamranahmedse/developer-roadmap](https://repodir.com/repo/kamranahmedse-developer-roadmap)
3. [What Is Roadmap.sh? A Developer's Guide to Structured Learning](https://ones.com/blog/what-is-roadmap-sh-a-developers-guide-to-structured-learning/)
4. [roadmap.sh: WordPress · Roadmap](https://www.sefism.com/resources/roadmapsh-wordpress/)
5. [Your Ultimate Guide to Breaking Into Tech: Developer Roadmaps Explained](https://www.lemon8-app.com/@ugcwharshini/7420463319686988304?region=sg)
6. [Continue Learning with following relevant tracks Front-end Internet](https://roadmap.sh/pdfs/roadmaps/frontend.pdf)
7. [Backend Developer Roadmap: What is Backend Development](https://roadmap.sh/pdfs/roadmaps/backend.pdf)
8. [roadmap.sh — The Developer's GPS for Learning Tech](https://jorgecensi.com/blog/2026/03/14/roadmap-sh)
9. [GitHub - aissablk1/mcp-roadmapsh: MCP server for roadmap.sh — developer roadmaps, best practices, interview questions, projects & local progress tracking, from official sources. · GitHub](https://github.com/aissablk1/mcp-roadmapsh)
10. [MCP Roadmapsh: 16 tools and setup](https://ai-powered.com/mcp/mcp-roadmapsh)
11. [React Developer Roadmap: Learn to become a React developer](https://roadmap.sh/pdfs/roadmaps/react.pdf)
12. [Updated to the latest version of the current project by Diego-18 · Pull Request #1 · Diego-18/developer-roadmap · GitHub](https://github.com/Diego-18/developer-roadmap/pull/1)
13. [Premium Features - AI-Powered Learning](https://roadmap.sh/premium)
14. [roadmap.sh: Free Developer Roadmaps & AI Learning Paths](https://navtools.ai/tool/roadmap-sh)
15. [Teams](https://roadmap.sh/teams)
16. [Roadmap.sh AI Tutor — AI-generated learning courses and quizzes built on top of developer roadmaps](https://ai-deck.app/blog/roadmap-ai/)
17. [Roadmap: Your Ultimate Guide to Developer Learning Paths and Career Growth - WebShir](https://www.webshir.com/web/roadmap)
18. [roadmap.sh: interactive community-driven dev roadmaps that actually help you pic...](https://www.opensourceprojects.dev/post/73c27caf-f926-4342-b666-94bd78692150)
19. [GitHub - preciousokwu/developer-roadmap-guide-2018 · GitHub](https://github.com/preciousokwu/developer-roadmap-guide-2018)
20. [GitHub - nilbuild/developer-roadmap: Interactive roadmaps, guides and other educational content to help developers grow in their careers. · GitHub](https://github.com/nilbuild/developer-roadmap)
21. [nilbuild/developer-roadmap](https://deepwiki.com/nilbuild/developer-roadmap)
22. [371-Minds/developer-roadmap](https://deepwiki.com/371-Minds/developer-roadmap)
23. [developer-roadmap · 374.2k stars](https://starstruk.ai/repository/nilbuild/developer-roadmap)
24. [nholuongut/all-roadmaps](https://deepwiki.com/nholuongut/all-roadmaps)
25. [achdniel/roadmap.sh](https://deepwiki.com/achdniel/roadmap.sh)
26. [GitHub - kamranahmedse/developer-roadmap at ee2b3e5de0e2a9ccccf3f2bbe4687f150df976f4 · GitHub](https://github.com/kamranahmedse/developer-roadmap/tree/ee2b3e5de0e2a9ccccf3f2bbe4687f150df976f4)
27. [roadmap.sh App - App Store](https://apps.apple.com/us/app/roadmap-sh/id6756168440)
28. [The Best Learning Roadmap Tools for Software Engineers (2026)](https://jishulabs.com/blog/best-learning-roadmap-tools-for-developers-2026)
29. [11 roadmap.sh Alternatives for Early-Career Developers](https://devsunite.com/alternatives/roadmap-sh)
30. [Roadmap.sh Pricing Changes - PricingArchive](https://pricingarchive.com/changes/roadmap-sh/)
31. [developer-roadmap/license at master · nilbuild/developer-roadmap · GitHub](https://github.com/kamranahmedse/developer-roadmap/blob/master/license)
32. [Developer Roadmap download](https://sourceforge.net/projects/developer-roadmap.mirror/)
33. [github.com-kamranahmedse-developer-roadmap\_-\_2019-08-10\_22-11-37 : kamranahmedse : Free Download, Borrow, and Streaming : Internet Archive](https://archive.org/details/github.com-kamranahmedse-developer-roadmap_-_2019-08-10_22-11-37)
34. [GitHub - xyflow/xyflow: React Flow](https://github.com/xyflow/xyflow)
35. [@xyflow/react - npm](https://www.npmjs.com/package/@xyflow/react)
36. [Is react-flow is free to use for commercial products under MIT license · xyflow xyflow · Discussion #3397 · GitHub](https://github.com/xyflow/xyflow/discussions/3397)
37. [Remove Attribution - React Flow](https://reactflow.dev/remove-attribution)
38. [UNICEF report: Boys in India have better access to career information](https://www.educationworld.in/unicef-report-boys-in-india-have-better-access-to-career-information/)
39. [Boys Show Better Career Awareness Than Girls, Only 9.36% of Students Access Career Guidance Programs: UNICEF](https://theobserverpost.com/boys-show-better-career-awareness-than-girls-only-9-36-of-students-access-career-guidance-programs-unicef/)
40. [Only 10% of Indian students receive career guidance: Experts Warn AI Can’t Replace Human Career Counsellors](https://www.etvbharat.com/en/!bharat/only-10-of-indian-students-receive-career-guidance-experts-warn-ai-cant-replace-human-career-counsellors-enn25092903616)
41. [The Blind Spot in India’s Career Landscape: Why 90% of Students Are Choosing Paths in the Dark - Career Ahead Magazine](https://careeraheadonline.com/the-blind-spot-in-indias-career-landscape-why-90-of-students-are-choosing-paths-in-the-dark/)
42. [India’s Internet User Base Reaches Cusp of 1 Billion](https://2026.indiadigitalsummit.in/wp-content/uploads/2026/01/Internet-in-India-2025-Press-Release-Final.pdf)
43. [Internet users to surpass 900 million in India this year, AI a game changer - The Statesman](https://www.thestatesman.com/business/internet-users-to-surpass-900-million-in-india-this-year-ai-a-game-changer-1503387445.html)
44. [RRB NTPC Under Graduate Level Posts 2025-26 Apply Online for 3058 Posts](https://www.indgovtjobs.in/2024/09/rrb-ntpc-undergraduate-posts.html)
45. [RRB NTPC 2025: Graduate and Undergraduate Recruitment Archive](https://shikshaniketan.live/uncategorized/rrb-ntpc-2025/)
46. [SSC CGL Recruitment 2025 Tier II Admit Card Out](https://niyuktishakha.com/Admit-Cards/SSC-CGL-Recruitment-2025)
47. [SSC CGL 2025 Tier II Revised Result](https://www.sarkariresult.com/ssc/ssc-cgl-2025/)
48. [SSC CGL 2023 Notification: Know category-wise age limit, eligibility, salary](https://news.careers360.com/ssc-cgl-2023-notification-age-limit-obc-sc-st-eligibility-salary-application-last-date/amp)
49. [IBPS PO Notification 2025 Out for 5208 Vacancies](https://www.careerindia.com/news/ibps-po-notification-2025-out-for-5208-vacancies-apply-online-at-ibps-in-051377.html)
50. [IBPS PO Notification 2025](https://govcareerinfo.com/ibps-po-notification-2025/)
51. [Apply Now](https://www.apsc.org.in/all-india-recruitment-notice/apply-now-recruitment-2025-rrb-ntpc-recruitment-8868-graduate-under-graduate-level-posts/)
52. [Apprenticeship in India: Act, Stipend and NAPS Explained](https://www.thepeoplesboard.com/hr-compliance/apprenticeship-in-india-act-stipend-naps/)
53. [NAPS Apprenticeship Scheme: Eligibility, Benefits & Process](https://www.comply360.in/everything-you-need-to-know-about-naps/)
54. [NATIONAL APPRENTICESHIP PROMOTION AND TRAINING SCHEMES](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2226495&reg=48&lang=2)
55. [Only half of NAPS apprentices engaged in FY26 completed their training](https://www.business-standard.com/amp/economy/news/only-half-of-naps-apprentices-engaged-in-fy26-completed-their-training-126122301079_1.html)
56. [Press Release Page](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2198745&reg=3&lang=1)
57. [Press Release Page](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2222261&reg=3&lang=1)
58. [National Career Service(NCS)](https://dge.gov.in/dge/ncs)
59. [Adda247: Govt Exam Prep App](https://play.google.com/store/apps/details/Adda247_Govt_Job_Prep_more?id=com.adda247.app&hl=en-IN)
60. [Top 5 Government Exam Preparation Apps in India (2026)](https://www.top5india.com/guide/trending/government-exam-preparation-apps-in-india/)
61. [7 Best Career Assessment tests in India -2021](https://careercounselling.medium.com/7-best-career-assessment-test-in-india-f876587b0803)
62. [cari](https://heycari.ai/blog/best-career-clarity-tools-india-2026)
63. [Mindler - INSIDEA Spotlight](https://insidea.com/spotlight/listing/mindler/)
64. [Discover Your Perfect Career - Mindler](https://www.mindler.com/board-exam-perfect-career)
65. [Over 78.86 lakh jobseekers, more than 12.36 lakh employers registered on NCS portal](https://www.thehawk.in/news/india/over-7886-lakh-jobseekers-more-than-1236-lakh-employers-registered-on-ncs-portal)
66. [NATIONAL CLASSIFICATION OF ORGANISATION(nco-2015)](https://www.kaggle.com/datasets/nemaleshwarh/national-classification-of-organisationnco-2015)
67. [What Is Bhashini? Full Form, Who Developed It and How to Use It (2027)](https://indiafutureai.com/blog/bhashini-is-developed-by-mwwgh4sr/)
68. [The Better Migration](https://arikko.dev/writings/the-better-migration)
69. [Best roadmap.sh Alternatives in 2026](https://craftcourse.app/blog/roadmap-sh-alternative)
70. [2015 NCO - National Classification of Occupations - Vol I](https://www.scribd.com/document/381901162/2015-NCO-National-Classification-of-Occupations-Vol-I)
71. [i FOREWORD Addendum to the National Classification of Occupations (NCO)-2015](https://dge.gov.in/sites/default/files/2026-12/Addendum_to_NCO-2015_0.pdf)

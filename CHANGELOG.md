# Changelog

All notable changes to Disha are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/). Content changes (new roadmaps, new exam cycles, verified facts) are listed under **Content**.

## [Unreleased]

### Added
- Every roadmap page now shows the same two badges under its title: verification status (verified, partly verified or not yet verified) and when the roadmap was last updated. Both are computed from the content, never typed in.
- Roadmap steps can now carry their own source link and verification status, so roadmaps without an exam-cycle file (like the stream roadmaps) still show where each fact comes from.
- Licence: Disha's code and content are proprietary (all rights reserved). Third-party parts keep their own licences.
- Home page groups roadmaps into collapsible categories (After High School, Engineering, Medical, Architecture & Design, Law, Commerce & Management, Government jobs, Banking, Civil Services, Defence & Police, Teaching). Every category starts collapsed; any you expand stays open on your device until you collapse it again. Planned roadmaps show as "Coming soon" so visitors can see what is on the way.
- Project scaffold with Astro 7, React 19 islands, React Flow 13, Tailwind 4, Zod 4 and lucide-react.
- Content model:
  - `graph.json` per roadmap
  - `<slug>@<id>.md` node files per language
  - exam-cycle YAML files with a source, verified-on date and verifier on every fact
- Zod schemas (`src/lib/schema.ts`) and a content check (`npm run validate`), which runs before every build. `STRICT_VERIFIED=1` turns unverified facts into errors for releases.
- Hindi-first routes (`/hi/`, `/en/`) with hreflang links and a language switch.
- Roadmap viewer:
  - graph map on desktop (canvas sized to the graph)
  - vertical timeline on mobile
  - drawer (right-hand on desktop, bottom sheet on mobile)
  - legend for recommended, alternative and flexible routes
- Progress tracking per node (not started, preparing, done, skip), stored only on the device, with a progress ring and a reset button.
- Share button: opens the phone's share sheet, or copies the link on desktop.
- Client-side eligibility checker: checks qualification and age by category for each post, and gives the age-out date. Unit tests use a synthetic fixture.
- Roadmap index page with icon cards.
- Footer on every page: three trust points (sources, privacy, languages), an "All roadmaps" link, social icons (YouTube, Instagram, WhatsApp, Telegram, X, GitHub; dimmed "coming soon" placeholders until the profiles exist), and a notice that Disha is not a government website.
- Frequently asked questions below each roadmap: an accordion stored as validated `faq/<locale>.yaml` content, with FAQPage structured data for search engines.
- Light and dark themes with a Sun/Moon toggle in the header. The choice is remembered on the device, defaults to the system setting, and applies before the page paints, so there's no flash.
- Collapsible **Free resources** and **Premium resources** sections in each node drawer, below the official links. Resources have a type (video, article, blog, course, book, PDF, tool, app), provider, language, and an optional price and sponsored label. The Premium section appears only when a node has premium items and carries a neutrality note.
- `CLAUDE.md` with project rules, structure and git workflow. `README.md` with run instructions.

### Changed
- English is now the default language: the site opens at /en/. Hindi is still complete and one tap away through the language switch.
- Redesigned the UI in a minimal, modern style: zinc palette with a saffron accent, icon-first controls with tooltips and aria-labels, and responsive layouts for 375 px and 1280 px wide screens.
- The eligibility checker now opens from a highlighted icon in the roadmap toolbar, in the same drawer or bottom sheet as node details, instead of always taking space at the bottom of the page.
- Widened node spacing in the SSC CGL graph for the larger node cards.
- Resource sections in the node drawer start expanded. If you collapse one, the choice is remembered on your device and applies to every node.
- Warmer home-page headline in both languages: "Every dream has a direction." / "हर सपने की एक दिशा होती है।" (a nod to the name Disha), with a friendlier subtitle.
- The site now uses Rethink Sans for English text and numbers. It's served from the site itself (no third-party font service), and Hindi text keeps the device's Devanagari font.
- Narrower page on PC (1024 px instead of 1152 px) for easier reading. The header, content and footer stay aligned, and roadmap maps still show nodes at full size.
- Wider node drawer on PC (up to 600 px) so details and links have room. Resources now sit in one compact card with slimmer rows, and the Free or Premium group only appears when it has items, so nodes without resources no longer show an empty box.

### Removed
- Exam year and vacancy count are no longer shown in the roadmap header, and the SSC CGL vacancies FAQ was removed.

### Content
- New roadmap: **After High School: Science** (EN/HI), 14 steps covering JEE Main, JEE Advanced, JoSAA, NEET (UG), medical counselling, CUET (UG), NATA and B.Arch, plus NDA and other routes. Facts come from official NTA, JEE (Advanced), JoSAA, MCC and Council of Architecture pages. **All facts are unverified** until an editor checks them. NEET subject and age rules, NATA eligibility and NDA details are still to be added from the official bulletins.
- New roadmap: **After High School: Commerce** (EN/HI), 10 steps covering CUET (UG) and university degrees, IPM at IIM Indore, CA, CS (CSEET), CMA Foundation and CLAT (UG), plus other routes, with 5 FAQs. Facts come from official NTA, IIM Indore, ICAI, ICSI, ICMAI and Consortium of NLUs pages. **All facts are unverified** until an editor checks them. CA Foundation and CSEET eligibility, IPMAT details and course-wise CUET eligibility are still to be added from the official notices.
- New roadmap: **After High School: Arts / Humanities** (EN/HI), 10 steps covering CUET (UG) and university degrees, CLAT (UG), IPM at IIM Indore, UCEED (design), NCHM JEE (hotel management) and NCET (teaching), plus other routes, with 5 FAQs. Facts come from official NTA, IIT Bombay (UCEED), IIM Indore and Consortium of NLUs pages. **All facts are unverified** until an editor checks them. NCHM JEE and NCET eligibility and IPMAT details are still to be added from the official bulletins.
- New roadmap: **JEE Main** (EN/HI), 9 steps covering subject rules, the exam, the Class 12 marks rule, JoSAA, CSAB special rounds and the institutes it leads to, plus JEE Advanced and state colleges, with 5 FAQs. Facts come from official NTA, JoSAA, CSAB and JEE (Advanced) pages. **All facts are unverified** until an editor checks them. Exam pattern and session dates are still to be added from the information bulletin.
- New roadmap: **JEE Advanced** (EN/HI), 6 steps covering the JEE Main cut-off, age and attempt rules, Class 12 rules, the exam, JoSAA and the IITs/IISc, with 5 FAQs. Facts come from official JEE (Advanced) and JoSAA pages. **All facts are unverified** until an editor checks them. Paper pattern, dates and AAT details are still to be added from the information brochure.
- New roadmap: **GATE** (EN/HI), 5 steps covering eligibility, the exam, Master's/PhD admissions and PSU recruitment, with 5 FAQs. Facts come from the official GATE 2027 site (IIT Madras). **All facts are unverified** until an editor checks them. Exam dates, pattern and the M.Tech counselling portals are still to be added.
- First free resources: the Staff Selection Commission article on English and Hindi Wikipedia, on the SSC CGL "Graduate" node. Both links were checked.
- More free resources on SSC CGL nodes: official Income Tax Department and India Post websites, and Wikipedia articles (Hindi where available) on the CGL exam, Central Secretariat Service, Income Tax Department, CBDT, India Post and the 7th Pay Commission. Every link was opened and checked.
- SSC CGL roadmap, 2025 cycle (EN/HI): 12 nodes and 4 posts (ASO, Income Tax Inspector, Tax Assistant, Postal Assistant). **All facts are unverified.** They come from the secondary sources cited in PLAN.md and must be checked against the official SSC notice. Post-wise age bands, relaxations, tier patterns and promotion ladders are still to be entered.
- SSC CGL FAQs (EN/HI), 6 questions. They restate only facts already in the roadmap data, so they are unverified too.
- New roadmap: **SSC CHSL** (EN/HI), 9 steps covering qualification and age rules, Tier-I, Tier-II, the skill or typing test, and the LDC/JSA and Data Entry Operator posts with their pay levels, with 5 FAQs. Facts come from the official SSC CHSL 2026 notice and scheme of examination on ssc.gov.in. **All facts are unverified** until an editor checks them. The DEO skill-test speed for the departments in para 8.1, DEO Grade 'A' pay and promotion ladders are still to be added.
- **GATE** corrections from the first independent review: removed the misleading "Graduates only" badge (3rd-year students can take GATE), made clear that Commerce and Arts graduates can use GATE for doctoral programmes but not Master's, and limited the PSU line to what the official site says. Added the GATE 2027 exam dates, paper pattern, marking scheme, one-or-two-paper rule, financial assistance amounts and example PSUs from the official GATE 2027 site. **Still unverified** until an editor checks them.
- New roadmap: **Polytechnic (Diploma)** (EN/HI), 7 steps from Class 10: who can join, admission in your state, the diploma course, direct second-year entry and lateral entry into B.Tech, with 4 FAQs. This completes the Engineering & Technology section. An independent review found 13 of 14 facts supported; the 3-year duration is now stated only for students who join after Class 10. National facts come from AICTE's Approval Process Handbook; state admission bodies for Uttar Pradesh, Haryana, Bihar, Maharashtra and Madhya Pradesh are linked as official examples, with no state-specific rules beyond what their sites say. **All facts are unverified** until an editor checks them. AICTE's minimum marks and lateral-entry rules, direct second-year eligibility and more states are still to add.
- New roadmap: **CDS (Combined Defence Services Examination)** (EN/HI), 11 steps from graduation to an officer's commission: age, sex and marital-status rules per academy, the degree each academy needs, the UPSC written papers and negative marking, the SSB, medicals and merit, and the four academies (IMA, INA, AFA, OTA for men and women) with training, commission and pay, plus 6 FAQs. Facts come from the UPSC CDS (I) 2027 notice, the Indian Navy's officer selection page and the armed forces' Joint Order Manual of medical standards (minimum heights, Air Force pilot body measurements, eyesight for Army graduate entries and AFA pilots, and pointers to the weight charts). An independent review checked 112 facts and found no mismatches; following it, the map adds the rule against marrying before training ends for every course, gives the last date to apply from UPSC's exam page, and says the UPSC notice's degree rule applies over the Navy's older table. **All facts are unverified** until an editor checks them. Still to add: the Navy's eyesight standard for CDS, and confirmation of the Navy's engineering-degree mark rule, which differs from the notice.

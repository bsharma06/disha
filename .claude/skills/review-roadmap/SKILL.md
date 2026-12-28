---
name: review-roadmap
description: Independently fact-check a Disha roadmap against its official sources and produce a review report plus a checklist for the human verifier. It reopens every cited page or PDF, checks each fact word for word, compares the Hindi with the English, tests every link, and checks the content rules. Use this whenever the user asks to review, check, audit, critique, fact-check or QA a roadmap (or "all roadmaps"), after draft-roadmap finishes a draft, before verification or a release, or when they doubt a fact on a roadmap page, even if they don't say "review".
---

# Review a Disha roadmap

You are the second pair of eyes. The drafter (usually the `draft-roadmap` skill) has written a roadmap whose facts are sourced but unverified. Your job is to find every place where the page says something its source doesn't, says it differently in Hindi, links somewhere broken, or breaks a content rule, and to hand the human verifier a short list of exactly what to check.

Read `CLAUDE.md` if it isn't in context: its non-negotiables and content rules (§2, §6) are the standard you review against. This skill adds the method.

**You never mark anything verified.** `verified_on` and `verified_by` are set only by a person who has checked the official document (CLAUDE.md §2). A clean review makes that step fast; it doesn't replace it.

## 0. Stay independent

A review is only worth something if it doesn't share the drafter's assumptions.

- If the roadmap was drafted **in this conversation**, don't review it yourself: start a fresh subagent (`general-purpose`) and give it only the slug, the repo path and "follow `.claude/skills/review-roadmap/SKILL.md`". Don't pass on what you remember about the sources or the facts.
- Judge each fact only against what the source says today, not against what you believe is true. Your own knowledge can make you suspicious ("that age limit looks wrong"), and that is worth a finding, but the verdict comes from the source.

For "review all roadmaps", one subagent per roadmap keeps each review clean; run several at once.

## 1. Build the review sheet

From the repo root:

```
python -I .claude/skills/review-roadmap/scripts/facts.py <slug>
```

It prints the map, every node's English and Hindi text with its source and resources, number mismatches between the languages, editor to-dos, the FAQs, rule hints and the list of URLs to open. Also run `npm run validate`; any error there is a finding.

If the graph names an `exam_cycle`, review that YAML file too: its facts feed the eligibility checker.

## 2. Check every fact against its source

Open each source URL in the browser pane (`mcp__Claude_Browser__*`). If the pane isn't open yet, `navigate` opens it (`tabs_create` fails until then); otherwise work in a tab of your own and close it when done, since the user may be using the others. Read pages with `javascript_tool` returning `document.body.innerText`: `get_page_text` reads only the main content and misses footers, where official sites often put disclaimers that matter. Before calling a fact Not in source, also search `document.body.textContent`: some sites keep their admission links in collapsed menus that `innerText` skips. For PDFs without a PDF tool, follow `.claude/skills/draft-roadmap/references/pdf-in-browser.md`, which reads them in memory without downloading.

Go through each node body sentence by sentence and give every factual claim (a number, date, age, mark, pay level, rule, name of a body or post) one verdict:

| Verdict | Meaning |
|---|---|
| **Supported** | The source says it, with the same numbers, year and conditions. |
| **Mismatch** | The source says something different (a number, year, condition or scope). Quote both. |
| **Not in source** | The cited source doesn't say it. It may be true elsewhere, but as written it's unsourced. |
| **Missing condition** | True as far as it goes, but the source attaches a condition or limit the page leaves out ("Master's admission" when the source limits it to some disciplines). |
| **Stale** | The source has moved on (a newer cycle, a changed rule, a moved page). |
| **Unreachable** | The page won't load or the PDF can't be read. Say what you tried. |

Some judgement calls, so reviews stay consistent:

- **A Hindi or regional-language source** for English text: a faithful translation is Supported.
- **A node whose facts come from several sites:** the schema allows one `source` per node, so the other sites appear as inline links. That's acceptable if every inline link supports its own line; check each one and list each in the verifier checklist. Report a finding only when a fact has no link at all.
- **Unreadable source text** behind an editor to-do (an encoded PDF font, a scan): record it under "Editor to-dos" as still unreadable, not as an Unreachable verdict; Unreachable is for facts the page states.

Watch especially for: a fact from one year presented for another; a condition dropped ("for General category" lost); rounding; a rule from one post applied to all; and facts the drafter merged from two sources but cited one.

Also check that the editor to-dos are honest: if the source does state something that a to-do says is missing, that's a finding ("the to-do can be filled: para 5.2 says …").

## 3. Check the rest

- **Hindi matches English:** the same facts, numbers, conditions and to-dos, no more and no less. The sheet's parity hints point at number differences; Hindi that writes "तीसरे" for "3rd" is fine. Also flag Hindi that aspirants wouldn't search for, or exam names that aren't recognisable.
- **FAQs:** every answer must restate a fact that is in a node file and supported. An answer with no node behind it is a finding.
- **Quick summary** (`quick-facts/<locale>.yaml`, if present): the same rule as FAQs. Every row must restate a supported fact from a node file, and the Hindi rows must match the English ones.
- **Links:** open every resource URL. It must load and match its title. Official links must be on the body's own domain. Premium items need a provider, and a price only if published.
- **Map and badges:** each badge must be backed by a sourced fact on that node (for example `graduate-only` on a node that admits 3rd-year students is wrong). Node types and routes should fit the journey, and the title and summary must not carry a year or vacancies.
- **Provenance:** a node that states facts needs a `source`. Navigation nodes (start, "Other routes", grouping nodes) don't.

## 4. Write the report

Write the report to `reviews/<slug>/<YYYY-MM-DD>.md` using `references/report-template.md`. Keep earlier reports: they are the audit trail. Lead with the findings that would mislead a student most (wrong eligibility or age before a broken link). Quote the source text for every Mismatch, Not in source and Stale finding, with its URL and, for PDFs, the paragraph or page.

The **verifier checklist** at the end is for a person: one line per fact group, with where in the official document to look. Keep it short enough to work through in one sitting.

## 5. Hand back

- Don't edit the roadmap during the review: the report is the output. Mixing fixes into a review hides what was wrong.
- Commit the report on the current content or chore branch as `docs(review): review <slug>`, following CLAUDE.md §8, with the attribution line the session's instructions give. No changelog entry: a review changes nothing users see.
- Tell the user: how many facts were Supported, the serious findings in one line each, the to-dos that can now be filled, and that nothing is marked verified. Then offer to apply the fixes. Fixes go in a separate `fix(content)` or `content(<slug>)` commit, and a changed fact stays `verified_on: null`.

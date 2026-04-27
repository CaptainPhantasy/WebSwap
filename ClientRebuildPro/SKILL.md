---
name: webswap
description: WebSwap rebuilds any client's website as three distinct, customer-quality alternatives — multi-page (up to 5 each), motion-rich, photographically distinct, with real trust signals and a senior-PO critique loop (3+ rounds) until the work passes pro-level scrutiny. Industry-agnostic — adapts to trades, hospitality, legal, medical, real estate, retail, education, non-profit, fitness, portfolios. A glow-up not a do-over — preserve the client's voice and copy; restyle the design. Use when a user wants to overhaul, redesign, rebuild, modernize, reimagine, refresh, restyle, or "WebSwap" any site, especially with multiple versions or directions. Triggers on "rebuild this site", "three takes for [client]", "show me three options", "site overhaul", "make this not look like a template", "WebSwap this", or any request where the site is dated, generic, or from a Webflow / Squarespace / Wix template. Drives multi-page deployable sites — not homepage prototypes.
---

# WebSwap

> *She's the same. Just hotter.* Drop in a URL, ingest the content, serve it up in a whole new look. Same verbiage, same images, all the client — three completely different design directions to pick from.

WebSwap rebuilds **any** client's website — trades, hospitality, professional services, retail, real estate, education, non-profit, fitness, personal portfolio — as three distinct, customer-quality alternatives. Multi-page, motion-rich, photographically distinct, with real trust signals and a senior-PO critique loop until the work survives pro-level scrutiny.

The promise is a **glow-up, not a do-over**. Preserve the client's voice, copy, and brand essence; restyle the design language. The result: same business, three radically different first impressions to choose between.

This is not a homepage-prototype skill. The output is multi-page, ready to deploy: real photography (no shared hero across versions), per-version motion idiom, sourced customer reviews, pricing transparency where the industry permits, an owner identity that anchors trust, accessibility baked in, and 3+ rounds of harsh per-version critique.

## The three-stage flow

```
INGEST  →  RESTYLE  →  LAUNCH
```

- **Ingest** — scrape the original (with WebSwap-style scraper data if available, manual via `scripts/scrape_verify.py` otherwise) and **verify against the live site**. Capture the client's actual voice, copy, photography, brand assets, owner identity, real contact details. **Don't rewrite the brand**; preserve what the client says about themselves and amplify it through design.
- **Restyle** — three distinct design directions chosen for the industry (`references/industry-adapters.md`), each with its own palette, font pairing, motion idiom, hero photograph, and SVG icon set. The content stays the client's; only the *look* changes.
- **Launch** — multi-page deployable HTML/CSS, accessibility baked in, motion respecting `prefers-reduced-motion`, all 12 quality gates passing (`scripts/run_gates.py`).

## Industry-agnostic by design

The skill ships defaults for trades businesses (because trades benefit most from the trust-signal pattern), but **everything adapts** via `references/industry-adapters.md`. Page sets, schema.org `@type`, trust signals, pricing posture, review-source mix — all swap based on industry. A restaurant doesn't get "Service Areas." A law firm doesn't get a license-#-in-the-footer line — it gets bar admissions. A consulting firm doesn't get sourced Google reviews — it gets client-logo walls and case studies. **Always read `references/industry-adapters.md` in Phase 1 before proposing anything.**

## Bundled tools

This skill ships with runnable helpers that automate the parts of the workflow that turned out to be tedious manual work in earlier builds. Use them — don't recreate them.

```
webswap/
├── SKILL.md              ← this file
├── references/           ← read these as you progress through phases
├── scripts/
│   ├── scrape_verify.py  ← Phase 1 — fetch the live site, extract phone/email/JSON-LD, diff against scrape
│   ├── sourcing.py       ← Phase 3 — search Unsplash, download N candidates per category
│   └── run_gates.py      ← Phase N — run all 12 quality gates, output PASS/FAIL report
└── assets/
    ├── page-template.html       ← Phase 5 — fillable starter for any page in any version
    └── AGENT_BRIEF.template.md  ← Phase 6+ — shared on-disk brief for subagent orchestration
```

## Reference files (read as you progress)

- `references/modern-design-spec.md` — Phase 0 trend-refresh protocol (WebSearch against current Awwwards / FWA / new typography releases) + current font/palette/motion vocabulary. **Run the protocol every invocation** so you're grounded in current spec, not stale memory.
- `references/discovery-and-content.md` — scraping (with WebSwap-style data if available, manual otherwise), live-site verification, and content-anchor definition (owner persona, sourced reviews, pricing tiers, hours framing).
- `references/industry-adapters.md` — page-set / schema.org / trust-signal / pricing matrix for trades / hospitality / professional services / retail / real estate / non-profit / fitness / personal brands. **Read this in Phase 2** before proposing a page set — the trades default doesn't fit a restaurant.
- `references/build-baseline.md` — the non-negotiable baseline every page in every version must include from v1. Includes copy-pasteable HTML structure for the 5 standard pages.
- `references/motion-and-icons.md` — three motion idioms (Restrained Editorial / Technical Workshop / Cinematic Atmospheric) with full copy-pasteable CSS + JS, plus custom SVG icon patterns per direction.
- `references/po-critique.md` — senior-Product-Owner mindset and 12-category rubric. Run 3+ rounds. Critique each version on its own merits (V1.X / V2.X / V3.X — never bundle "cross-cutting" lumps).
- `references/quality-gates.md` — the 12 gates that must pass before delivery, with verification commands. Or just run `scripts/run_gates.py`.
- `references/stylesheet-patterns.md` — copy-pasteable CSS for every component (skip-link, mobile nav, marquee, hero ken-burns, scroll reveals, before/after gallery, owner signature, pricing strip, sourced reviews).
- `references/gotchas.md` — 31 specific bugs encountered in real builds. **Read this once at the start.** It will save you hours.

## The phased workflow

### Phase 0 — Design-trend refresh

Modern design spec changes constantly. Read `references/modern-design-spec.md` — its protocol runs current-web searches (Awwwards, FWA, Pangram releases, current motion patterns) so the work lands as current, not stale. Also load the `frontend-design` skill if available; its anti-AI-aesthetics rules apply directly here.

### Phase 1 — Discovery and verification

The user gives you a client URL and possibly an existing scrape. Read `references/discovery-and-content.md` then:

1. If a scrape exists, harvest from `scraped-data.json`: brand, page paths, headings, paragraphs, image inventory.
2. **Always re-verify** against the live site. Run `python3 scripts/scrape_verify.py <URL> --diff /path/to/scraped-data.json --out /tmp/live-verified.json` to extract phone, email, JSON-LD opening hours, license-#-like patterns, social handles, and diff against the scrape.
3. Identify gaps to fill in Phases 3 + 4 (typically: real photography, owner identity, sourced reviews, pricing transparency).

### Phase 2 — Strategy interview

Use `AskUserQuestion` once. Two questions, no more:

**Q1: Which three design directions?** Read `references/industry-adapters.md` to ground the proposal in the right industry. Always offer 3 mutually distinct directions with a one-line description of mood + palette + font pairing for each. Mark the recommended option `(Recommended)`.

**Q2: What page set?** Pull the default + variants from `references/industry-adapters.md` for the right industry. Default for trades is Home / Services / Service-Areas / About / Contact. Hospitality, professional services, retail all have different defaults — don't paste trades vocabulary onto a non-trades client.

### Phase 3 — Asset acquisition

Run `python3 scripts/sourcing.py <output-folder> --categories scripts/sourcing-categories.example.json` (edit the categories file first to fit the client's industry). The script searches Unsplash and downloads N candidates per slug. **Read each candidate image** before committing — Unsplash search returns visually-similar but semantically-wrong results often.

You need: distinct hero per version (3), owner portrait (1-2), local-area authenticity shot (1), detail shots (2-3), before/after pair (2), workshop / interior / hands-at-work shots (2-3). 12-18 images total.

### Phase 4 — Content anchors (DEFINE BEFORE BUILDING)

A common failure mode: start building, discover in Round 2 that the About page has no actual person and the reviews look fabricated. Avoid by writing `assets/CONTENT_ANCHORS.md` (template in `assets/AGENT_BRIEF.template.md`) covering:

- **Owner persona** (name, role, signature line, license # — all industry-appropriate via the industry adapter)
- **Sourced reviews** (3-6 cards with mock-but-believable platform attribution, varied platforms — Google / Angi / NextDoor / Yelp / Resy depending on industry)
- **Pricing transparency** (4 tiers, if industry permits — see industry-adapters)
- **Authority markers** (license #, bonded & insured, year established, service-area extent)
- **Hours framing** (rewrite clinical hours into inviting prose; never "Tuesdays only")
- **Service-area characterization** (one sentence per city, not just a list)

### Phase 5 — Build v1 with the full baseline

Read `references/build-baseline.md`. Use `assets/page-template.html` as the starter. **Every page in every version must include the full baseline from v1**, not retrofitted in Round 2:

- Skip-to-content link as first body element
- Favicon (real image; never an emoji)
- LocalBusiness JSON-LD (industry-correct `@type` from the adapter)
- Emergency / urgency band, utility bar, mobile menu with `aria-expanded`
- Real navigation, real `current` class
- Footer with brand block / sitemap / phone+email / hours / license / social pills
- Mailto fallback on every contact form
- Inline scroll-reveal IntersectionObserver script

Three distinct font pairings (avoid Inter / Roboto / Space Grotesk — see `references/modern-design-spec.md`). Three distinct motion idioms (`references/motion-and-icons.md`). Three distinct hero photographs.

### Phase 6+ — Senior PO critique loop

Read `references/po-critique.md`. The mindset: a senior agency PO with zero tolerance for fabricated data, designer vanity, generic AI aesthetics, missing accessibility, or "Tuesdays only" footer hours.

Critique each version on its own merits (V1.X / V2.X / V3.X). Never bundle. Aim for 5-9 items per version in Round 1, 3-6 in Round 2, 1-4 in Round 3. **Stop only when the PO genuinely cannot articulate one more pro-level high-effort improvement.**

When you need to apply Round N fixes to all three versions in parallel, orchestrate via subagents:

1. Save `assets/AGENT_BRIEF.md` from the template — includes shared real data, owner persona, asset library inventory, motion language, and the per-version critique items.
2. Dispatch one subagent per version with a SHORT prompt (the Agent tool rejects long ones). Example:
   ```
   You own version-N/. Read /full/path/AGENT_BRIEF.md and your version-N
   files. Apply V[N].1..V[N].N from the brief. Stay strictly inside
   version-N/. Run `python3 scripts/run_gates.py . --phone X --email Y --license Z --owner "Name"`. Return <300 words.
   ```
3. Each subagent owns its folder exclusively. No cross-version edits.

### Phase N — Verification & delivery

Run `python3 scripts/run_gates.py /path/to/project --phone <digits> --email <addr> --license <#> --owner "<Name>"` — 12 gates including emoji scan, real-data presence, license #, sourced reviews, distinct heroes, accessibility (skip-link, mobile menu, alt text, html lang). All must pass.

Then render screenshots at 1440px desktop + 390px mobile for every home + a sample inner page per version. Visually inspect for layout breakage, mobile collapse, missing motion.

Update the README documenting what landed in each round. Present files via `cowork:present_files` (with fallback to `computer://` links).

## Stop conditions

Stop only when ALL of these are true:

- Every numbered critique item from every round is closed (with evidence in the README)
- `scripts/run_gates.py` shows 12/12 PASS
- Screenshots at desktop + mobile look deployable
- The user has reviewed and approved
- A senior PO genuinely cannot articulate one more pro-level high-effort improvement

If you're past Round 5 on the same version, the version's *direction* may be the issue — sometimes a direction needs to be replaced rather than polished.

## Anti-patterns

These all happened in real builds. Don't repeat:

- Sharing a hero photo across versions
- Fabricating phone numbers, emails, licenses, or reviews
- Designer-vain footer signatures ("Set in Fraunces & Newsreader")
- Hours that read as "Tuesdays only"
- Unsourced testimonials
- No real owner identity
- Emojis as iconography
- Inter / Roboto / Space Grotesk in display headlines
- Bundled cross-cutting critique (always per-version)
- Stopping at Round 1
- Defaulting to trades vocabulary on a non-trades client
- Skipping `prefers-reduced-motion` guards on motion
- Long agent dispatch prompts (use the on-disk brief instead)

See `references/gotchas.md` for the full list of bugs encountered in real builds.

## Output structure

```
client-name/
├── README.md                    (designer-facing summary of what changed across rounds)
├── assets/
│   ├── CONTENT_ANCHORS.md       (Phase 4 source of truth)
│   ├── AGENT_BRIEF.md           (Phase 6+ subagent context, if orchestrating)
│   ├── live-site-verified.json  (Phase 1 scrape_verify output)
│   └── *.jpg                    (Phase 3 photography library, 12-18 images)
├── scraped/                     (preserved from original scrape if any)
├── version-1/                   (5 HTML files + 1 styles.css)
├── version-2/                   (5 HTML files + 1 styles.css)
└── version-3/                   (5 HTML files + 1 styles.css)
```

Present the three home pages via `cowork:present_files` (or `computer://` links if rejected). Include in delivery a one-paragraph "Where we landed" per version + the verification log.

# [PROJECT NAME] — Agent Brief (shared on-disk context)

This document is the shared context any subagent should read **first** before working on this project. The reason it exists: agent dispatch prompts have a length limit, so the prompt should stay short and point each subagent here.

---

## Project root
`[/full/path/to/client-name/]`

## Shared assets
- `assets/` — full image library (heroes, owner portraits, before/after pairs, local-area shots)
- `assets/CONTENT_ANCHORS.md` — owner persona, sourced reviews, pricing tiers, hours framing
- `scraped/scraped-data.json` — original scrape (use as starting point, NOT source of truth)
- `live-site-verified.json` — output from `scripts/scrape_verify.py` (THE source of truth for phone/email/hours)

## Real data — verified against the live site

| Field | Value |
|---|---|
| Phone | `(XXX) XXX-XXXX` (tel: `XXXXXXXXXX`) |
| Email | `[email]` |
| Address | `[full address or city/state]` |
| License # | `[Industry-appropriate format, e.g. PC11200000]` |
| Established | `[Year]` |
| Service areas | `[City1, City2, ..., CityN]` |

## Owner persona (Phase 4 anchor)
- Name: `[First Last]`
- Role: `[Owner & Lead Plumber | Founder & Bartender | Principal Attorney]`
- Tagline: `"[On the tools since YYYY]"` or industry-equivalent
- Voice: First person, plain prose, short sentences, specific
- License callout: `[State] License #[NUMBER] · Bonded & insured`

## Three direction directives — assigned per subagent

Each subagent owns ONE version folder and does NOT touch the others.

### Subagent V1 — [Direction A name]
- **Folder**: `version-1/`
- **Palette**: `[primary] / [accent] / [secondary]`
- **Display font**: `[FONT]`
- **Body font**: `[FONT]`
- **Mood**: `[one-line]`
- **Hero photo**: `../assets/[filename].jpg`
- **Motion idiom**: `Idiom A — Restrained Editorial` (see references/motion-and-icons.md)
- **Custom SVG icon set**: `Idiom A — Hairline editorial` (1.4-1.5px stroke, accent color)

### Subagent V2 — [Direction B name]
- **Folder**: `version-2/`
- **Palette**: `[primary] / [accent] / [secondary]`
- **Display font**: `[FONT]`
- **Body font**: `[FONT]`
- **Mood**: `[one-line]`
- **Hero photo**: `../assets/[filename].jpg`
- **Motion idiom**: `Idiom B — Technical Workshop`
- **Custom SVG icon set**: `Idiom B — Technical / blueprint` (2px stroke)

### Subagent V3 — [Direction C name]
- **Folder**: `version-3/`
- **Palette**: `[primary] / [accent] / [secondary]`
- **Display font**: `[FONT]`
- **Body font**: `[FONT]`
- **Mood**: `[one-line]`
- **Hero photo**: `../assets/[filename].jpg`
- **Motion idiom**: `Idiom C — Cinematic Atmospheric`
- **Custom SVG icon set**: `Idiom C — Refined hairline`

## Critique items each subagent must close

When this brief is for a polish round, list the per-version critique items here:

- V1.1 — [Specific item]
- V1.2 — [Specific item]
- V2.1 — [Specific item]
- V2.2 — [Specific item]
- V3.1 — [Specific item]
- V3.2 — [Specific item]

## Quality gates each subagent must pass before returning

Run from the project root:

```bash
python3 scripts/run_gates.py . \
    --phone [DIGITS] --email [EMAIL] --license [LIC] --owner "[NAME]"
```

Expected: all 12 gates pass.

## What subagents must NOT do

- Touch any file outside their own version folder
- Fabricate any phone, email, license, or testimonial that isn't in this brief or verified
- Use any emoji as iconography (use SVG icons or roman numerals only)
- Use Inter / Roboto / Space Grotesk in any display headline
- Share a hero photo with another version
- Skip the prefers-reduced-motion guard on any motion

## How to invoke each subagent

Use a short prompt like:

```
You own version-N/ of the [PROJECT] rebuild. Read /full/path/to/AGENT_BRIEF.md
in full, then read your version-N/ existing files. Apply the V[N].1..V[N].N
critique items listed in the brief. Stay strictly inside version-N/. Run
`python3 scripts/run_gates.py . --phone [...] --email [...] ...` before
returning. Provide a <300 word summary.
```

Keep dispatch prompts under ~250 tokens. The on-disk brief carries the rest.

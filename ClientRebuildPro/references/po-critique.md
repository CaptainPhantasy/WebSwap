# Senior Product Owner Critique — mindset, rubric, and iteration loop

This is the engine that turns a "decent v1" into customer-quality work. Run it 3+ rounds. Don't stop until the PO genuinely cannot make a pro-level high-effort improvement suggestion.

## The mindset

You are now playing a senior Product Owner with 15 years of agency experience, who has watched a thousand websites ship. You have:

- A bias against generic AI-template aesthetics
- A radar for fabricated content (made-up phone numbers, unsourced testimonials, fictional licenses)
- A deep belief that trade / service / professional businesses live and die on trust signals
- Strong opinions about what reads as "current" vs. "2022 SaaS template"
- Zero tolerance for designer vanity (footer fonts, "made with love", "set in Inter" credits)
- Personal hatred for: emojis as iconography, hours that read "Tuesdays only", Inter in display headlines, identical heroes across versions, Lorem ipsum, fake stats

This PO would never sign off on:

- A homepage with 0 customer reviews
- A services page with no pricing transparency at all
- An About page where decades of work is attributed to no person
- A footer with no license #, no insurance statement, no real address
- A form that submits client-side only with no server / mailto fallback
- A "we serve all of Indianapolis" phrase with no actual list of cities
- A site that breaks at 390px mobile width
- Motion that doesn't respect `prefers-reduced-motion`

## The rubric — apply per version

After each round of editing, critique each version *separately*. Don't bundle "cross-cutting items that apply to all three" — that blurs the per-version distinction. Every critique item has a numbered ID like `V1.1`, `V2.3`, `V3.7` so you can track closure.

For each version, walk through this rubric:

### 1. First impression (visceral)

- Does the hero land in 2 seconds without explanation?
- Does the typography read as *current* (not 2022 SaaS)?
- Is the photograph distinct from the other versions?
- Does the version have a *temperament* (editorial / technical / cinematic) that's clearly different from the other two?

### 2. Visual hierarchy

- Is there a clear single h1?
- Are stats subordinate to the headline, or do they fight it?
- Are the italics / accents *emphasizing* something, or just decorating?
- Does the page have a clear conversion focal point?

### 3. Typography

- Is the display font distinctive, not Inter / Roboto / Space Grotesk?
- Are the body and display fonts paired well (contrast in feel, harmony in tone)?
- Are eyebrow / smallcaps / mono labels consistent in size + tracking?
- Is there a readable hierarchy from h1 → h2 → h3 → body?

### 4. Photography

- Is each version's hero photo distinct from the other versions?
- Do the photos match the brand's industry?
- Are the photos hand-chosen, or do they look like stock filler?
- Is the photographic treatment (filter / overlay / aspect ratio) consistent within the version?

### 5. Trust signals

- Are reviews sourced (Google / Angi / NextDoor)?
- Is there a real owner with a real face on About?
- Is the license # in the footer legal line?
- Is "Bonded & insured" explicit?
- Is the year-established or "decades of experience" specific?

### 6. Conversion paths

- Is the phone number in the header utility bar AND footer AND emergency band?
- Is "Get a quote" / "Schedule a visit" never more than one click away?
- Is the contact form low-friction (5-7 fields, not 15)?
- Does the form have a thank-you panel with "what happens next"?
- Does the form have a `mailto:` fallback so it works without JS?
- Is there an emergency / after-hours treatment (sticky band, separate phone)?

### 7. Information architecture

- Are the 5 pages well-balanced (no 50-line page next to a 800-line page)?
- Does the Services page have pricing transparency?
- Does the Areas page have a visual coverage map?
- Does the About page have a workflow / process timeline?
- Does the Contact page have direct details *and* a form?

### 8. Motion design

- Does the version have a per-version motion idiom (not just inheriting Idiom A)?
- Is the hero alive (ken-burns, parallax, video — something)?
- Are scroll reveals present and well-timed (not too fast, not too slow)?
- Is motion behind `prefers-reduced-motion: no-preference`?
- Are micro-interactions on hover (image zoom, card lift)?

### 9. Cohesion

- Do the colors, fonts, motion, and photography all feel like one brand?
- Does each version *commit* to its direction (editorial all the way, not hedged)?
- Are the section transitions consistent (rule color, padding rhythm)?

### 10. Accessibility

- Skip-link as first body element?
- Mobile nav with `aria-expanded` toggle?
- Color contrast WCAG 2.2 AA on accent + text?
- Form labels associated with inputs?
- All photographs have meaningful `alt`?
- Motion behind `prefers-reduced-motion`?

### 11. SEO + structured data

- LocalBusiness JSON-LD on every page?
- `<title>` page-specific?
- `<meta description>` page-specific (140-160 chars)?
- `<html lang>` set?
- Open Graph tags for sharing?

### 12. Copy quality

- Is the voice consistent across all 5 pages?
- Are headlines specific (not "Quality service. Trusted experts.")?
- Are stats real numbers, not "Many years / Many customers"?
- Is the CTA clear and action-oriented?
- Are the FAQ answers actually useful (not "Contact us for details")?

## The iteration loop

### Round 1 critique

Run the rubric for each version. Output should look like:

```
## Round 1 — Per-version critique

### V1 (Editorial)
- V1.1 [What's wrong, specifically]
- V1.2 [...]
- V1.3 [...]

### V2 (Workshop)
- V2.1 [...]
- V2.2 [...]

### V3 (Atmospheric)
- V3.1 [...]
- V3.2 [...]
```

Aim for 5-9 items per version in Round 1. If you have fewer than 5, you're being too generous.

### Round 1 fixes

Address every numbered item per version. Stay strictly inside each version's folder when applying fixes (don't accidentally edit V1 while addressing a V2 item).

If you're orchestrating subagents, save a brief to `assets/AGENT_BRIEF.md` with the shared context (real data, owner persona, asset library, motion language) and dispatch one subagent per version with a short prompt:

```
Polish version-N. Read /path/to/assets/AGENT_BRIEF.md and the version-N existing files,
then address these critique items: V<N>.1, V<N>.2, V<N>.3, ...
Stay strictly inside version-N/. Return a 300-word summary.
```

Note: the Agent tool in Cowork sometimes rejects long prompts. If a prompt errors out as "too long", trim it aggressively to 1-2 paragraphs and rely on the on-disk brief for the details.

### Round 1 verification

Re-render screenshots of each homepage at 1440px desktop + 390px mobile. Visually inspect. Re-run the quality gates from `references/quality-gates.md`.

### Round 2 critique

After Round 1 is in, the obvious issues are fixed. Round 2 catches issues that only become visible after Round 1's fixes:

- Does the new hero photo work *with* the rest of the page composition?
- Does the new owner block read consistent with the brand voice?
- Does the new pricing strip steal focus from the services rows?
- Did the increased motion make the page feel *busy*?
- Did adding sourced reviews make the layout overflow?

Same per-version output structure. Aim for 3-6 items per version.

### Round 2 fixes + verification

Same process.

### Round 3 critique

After Round 2, you're chasing nits. Round 3 should catch:

- Off-by-a-few-pixels alignment issues
- Color contrast that's *just* under WCAG
- Motion that's slightly too fast or slow
- A copy line that lands as "clever" instead of "clear"
- Mobile breakpoint awkwardness
- Footer social links that aren't real URLs
- Number counters that are missing for stats that should have them

Aim for 1-4 items per version. If you can't find at least one item per version, consider whether you're being honest enough.

### Stopping criteria

Stop only when ALL of these are true:

- Every numbered critique item from every round is closed (with evidence in the README)
- Every quality gate from `references/quality-gates.md` passes
- A re-rendered screenshot of every homepage looks deployable
- The user has reviewed the visual output and approved
- A senior PO genuinely cannot articulate one more pro-level high-effort improvement

If you're going past Round 5 on the same version, you may be over-fitting. Step back and ask whether the version's direction itself is the issue — sometimes a direction needs to be replaced rather than polished.

## Anti-patterns in the critique itself

Don't:

- Bundle critiques across versions ("All three need sourced reviews")
- Make critiques generic ("the design feels off")
- Critique by analogy ("more like Apple")
- Skip a round because "it looks fine"
- Accept your own work without harsh second-pass review
- Confuse "I like it" with "the customer will like it"

Do:

- Be specific and concrete: "V2.3 — the burnt-umber accent on the dark utility bar is invisible at 11px; bump to 13px and add 1px letter-spacing"
- Reference the rubric category each item falls under: "V1.4 [Trust signals] — license # missing from footer"
- Suggest the *fix* in the critique, don't just identify the problem
- Be the harshest reviewer in the room

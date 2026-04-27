# Modern Design Spec — Phase 0 Trend Refresh

This file does two things:

1. Defines a *protocol* for refreshing your understanding of current design spec on every invocation, since trends move faster than this skill can be revised.
2. Provides a *baseline vocabulary* of what's current vs. what's worn out, so you can ground your direction choices in something better than memory.

## Why this matters

The work this skill produces should look like it was made *now* — not "five years ago, AI-styled." Specific signals that scream "old" or "AI-generic":

- Inter or Roboto in a hero headline
- Big purple-to-blue gradients on a white background
- Rounded-square buttons with subtle drop shadows on a light gray
- Centered single-column landing pages with a giant headline and one CTA
- Stock photography of "diverse people pointing at laptops"
- Material Design "neumorphism" — pill-soft buttons with light/dark twin shadows
- Predictable hero / 3-feature-grid / testimonial / pricing / CTA layout (the "SaaS standard" template)
- Animated counters that add nothing (3+ year-old pattern; only use when the number is meaningful)

Specific signals that read as *current* (as of mid-2026):

- Variable-font axes used expressively (Fraunces SOFT axis, Newsreader optical sizing, Recursive's MONO)
- View-transitions API for cross-page animations
- Scroll-driven animations via the CSS `animation-timeline` property (with fallback)
- `text-wrap: balance` on display headlines
- `:has()` selector used to drive layout state
- Editorial / magazine-grade serif treatments returning (after the long Inter era)
- Glass / frosted-blur navigation but with restraint (not glassmorphism applied to everything)
- Asymmetric / off-grid layouts; single hero photo bleeding off the edge
- Cinematic dark mode for premium positioning
- Cursor-tracked atmospheric layers (subtle gradient mesh that drifts toward the cursor)
- Animated SVG (stroke-dasharray draw-in) for technical brand directions
- Photography with intent (cinematic, story-led, single-frame) over stock illustration

## The Phase 0 protocol — DO THIS EVERY TIME

Before committing to design directions in Phase 2, run a quick refresh so you're working from current spec, not the snapshot in this file.

### Step 1 — Award showcases (current "site of the day" samples)

Run WebSearch on at least two of these:

- "Awwwards site of the day [current month] [current year]"
- "FWA winners [current year]"
- "Site Inspire recent [current year]"
- "Httpster recent additions"
- "One Page Love latest"

Read 3-5 results. Note which patterns recur — type treatments, motion patterns, photography style, layout idioms.

### Step 2 — Typography releases (last 6 months)

Run WebSearch on:

- "Google Fonts new releases [current year]"
- "Pangram Pangram new typeface"
- "Future Fonts featured"
- "Variable font releases [current year]"

If you find a fresh distinctive face, prefer it over a well-worn pairing. Examples that have aged well: Fraunces, Newsreader, Instrument Serif, Cormorant Garamond, DM Serif Display, Anton, Archivo, Manrope, Geist, Jost.

### Step 3 — Motion / interaction patterns

Run WebSearch on:

- "Scroll-driven animations CSS support [current year]"
- "View transitions API browser support"
- "Anti-AI design [current year]"

This catches platform changes (e.g., Safari shipping `animation-timeline`) that change what motion you can use without JS.

### Step 4 — If frontend-design skill is available, load it

The `anthropic-skills:frontend-design` skill (if installed) has a strong anti-AI-aesthetics rubric. Read its `SKILL.md` before committing to directions; its rules — don't use overused fonts, commit to a bold direction, vary across generations — apply directly here.

### Step 5 — Synthesize

After Steps 1-4, you should be able to answer:

- Which 3 distinct directions feel current for *this* client's industry and audience?
- Which font pairings will read as *now*, not 2024?
- What motion idiom fits each direction?
- What photography style?

Bring those answers into the Phase 2 strategy interview.

## Baseline vocabulary (refresh-anchored, but useful as a starting point)

### Font pairings that have held up

Editorial / craft direction:
- **Display**: Fraunces (variable opsz + SOFT) / Cormorant Garamond / DM Serif Display / Newsreader / PP Editorial New (paid)
- **Body**: Newsreader / EB Garamond / Source Serif 4

Industrial / workshop / technical direction:
- **Display**: Anton / Bebas Neue / Archivo Black / Druk (paid) / Recursive
- **Body**: Archivo / Public Sans / Manrope / IBM Plex Sans
- **Mono accents**: JetBrains Mono / Fira Code / Berkeley Mono (paid)

Atmospheric / luxury / premium direction:
- **Display**: Instrument Serif (italic-prone, distinctive) / Cormorant SC / Domaine Display (paid)
- **Body**: Manrope / Geist / Inter Tight / Jost
- **Accent**: serif italic in copper or warm gold

### Anti-fonts (avoid in displays)

These read as generic in 2026: Inter (default sans body fine, never display), Roboto (anywhere), Helvetica Neue (anywhere — too 2010), Space Grotesk (over-used 2022-2024), Open Sans, Montserrat. Use them only as a fallback in font stacks.

### Color systems that work

Editorial: warm cream `#F4EFE6` / oxblood `#8B2E1E` / gilt `#B89252` / ink `#161311`
Workshop: workshop off-white `#F2F0EA` / burnt umber `#B85A2A` (NOT safety orange — that reads as candy) / steel `#2C3744` / ink `#0E1116`
Atmospheric: deep navy `#0A0F14` / copper `#C77B4B` / teal accent `#4FB8C2` / warm off-white `#E5E0D5`
Heritage: warm tan `#D9C5A5` / forest green `#2F4434` / cream `#F2EDE3`
Civic / utility: rail blue `#1F4F88` / off-white `#F5F4EF` / ink `#0E1116`

### Motion patterns that age well

- Ken-burns hero (slow scale + transform-origin shift on infinite alternate)
- Scroll-triggered reveal with stagger (`IntersectionObserver` based, fade + Y translate, 80-150ms stagger within group)
- Italic accent underline draw-in (`stroke-dasharray` or scaleX from 0)
- Marquee strip (CSS animation with track duplication, pause on hover)
- Cursor-tracked gradient mesh (CSS custom properties driven by `requestAnimationFrame`)
- Photo parallax (`requestAnimationFrame` updating `--scroll`, `transform: translate3d`)
- Number counter on viewport entry (only when the number is meaningful)

### Motion patterns to avoid

- Big animated background videos (kills mobile performance)
- Cursors that morph into elaborate things (gimmicky)
- Animations that don't respect `prefers-reduced-motion`
- Page-load loaders longer than 800ms (don't make people wait for design)
- Scroll-jacking (taking over the user's scroll behavior)

### Accessibility floor (non-negotiable)

- Skip-to-content link as the first body element
- All motion behind `@media (prefers-reduced-motion: no-preference) { ... }`
- Mobile nav uses `<button aria-expanded>` and toggles a real `nav` element (not a div)
- Color contrast WCAG 2.2 AA on all text + accent combos
- All form controls have `<label>`
- Forms have a fallback action (`mailto:` is acceptable for a static site)
- All photographs have `alt` text describing the content
- `<main id="main">` wraps page content for skip-link target
- `<html lang>` set
- No emoji as iconography (screen readers announce them; use SVG icons with `aria-hidden` if decorative)

### Iconography current practice

- Inline SVG with stroke 1.4-2px, themed in the version's accent color, paired with an aria-label or paired text
- Roman numerals (I / II / III) for numbered series in editorial direction
- Mono-spaced codes (S-01 / N-04 — ONLY if the codes mean something to the customer; otherwise drop the chrome)
- Never emoji (🔧 ☎️ ⭐) anywhere in production output

## A note on this file

The protocol matters more than the snapshot. Every time you invoke this skill, run the Phase 0 search before committing. Trends move fast; this file is anchor, not authority.

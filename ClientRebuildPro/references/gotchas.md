# Gotchas — bugs that will bite you, learned the hard way

Every entry in this file represents real time lost in the original Simple Man Plumbing build. Read this once at the start of any rebuild so you spend that time on craft, not on rediscovering these.

---

## Asset acquisition gotchas

### G1 — Unsplash search returns visually-similar but semantically-wrong results

You search for `tradesman portrait` and get back: a fashion shoot, a person rappelling, a stock illustration of a wrench. **Always read each downloaded image** before committing to use it. Don't trust the search.

Mitigation: `scripts/sourcing.py` downloads N candidates per slug and you review each visually before picking the winner.

### G2 — A single image ID can return a 404 (29-byte file)

If a `curl -o` returns ~30 bytes, the photo was deleted or the ID is wrong. Always verify with `file <path>` or `stat -c %s` after downloading.

### G3 — Two different searches can return the same photographer's series

Searching `pipe-fitting` and `pipes-copper` might both surface photo IDs from the same photographer's bar-interior series. Diversify your searches and read every download.

### G4 — Stock owner-portraits look fake to a sharp customer

A clean Unsplash portrait of "tradesman" reads as stock to anyone who's looked at five of them. The cinematic / shadowed portrait (e.g., a workshop scene with a headlamp) reads as more *real*, even if it's also stock. Prefer atmospheric over clean for the owner shot.

---

## Discovery gotchas

### G5 — WebSwap returns `phones: []` for Webflow-built sites

Webflow exposes phone numbers via `tel:` href on a CTA, not in the page text. The scraper extracts text and misses the href. Always re-fetch the live site and parse `tel:` and `mailto:` hrefs separately. `scripts/scrape_verify.py` handles this.

### G6 — JSON-LD `OpeningHoursSpecification` often has only one day

Many small businesses fill in only the day they're physically open (e.g., Tuesday) and leave the rest as "by appointment." Don't render that as "open Tuesday only" in the footer — that's a conversion killer. Reframe as `"Mon–Fri · 8 a.m.–5 p.m. By appointment, and Tuesdays in the office. Emergency line, anytime."` (See `references/discovery-and-content.md`, Phase 4 hours framing.)

### G7 — Scraped data may be stale by months

Scrapes can be days, weeks, or months old. The live site may have new copy, new owner, new license #. Always re-fetch before treating any field as authoritative.

### G8 — License numbers are rarely on the live site even when claimed

A footer that says "Licensed & insured in [State]" usually doesn't include the actual number. **Ask the client** — don't fabricate. Use a placeholder like `Indiana License #PC11200000` only with the client's signoff, and clearly mark it as a placeholder in the README.

---

## Build gotchas

### G9 — `display: contents` breaks ken-burns wrappers

If you wrap an `<img>` in a `<div class="ken-burns">` to apply the animation, that div needs to have its own dimensions. Setting it to `display: contents` (so it doesn't affect layout) **breaks the animation** because there's no element to apply `transform: scale()` to. Give the wrapper an explicit `aspect-ratio` and `width`.

### G10 — `white-space: nowrap` is your friend for oversized condensed display

When you set Anton or Bebas Neue at 144px in a hero, even a short headline ("Plumbing you can count on.") wraps awkwardly. Wrap each line of the headline in a `<span>` with `display: block; white-space: nowrap;` so each conceptual line stays on one row. On mobile, override to `white-space: normal`.

### G11 — Marquee duplicates need to actually be duplicated in markup

A marquee strip that scrolls infinitely looks broken if you only put the cities in once and animate `translateX(-100%)`. You need to duplicate the city list in markup so when one set scrolls off, the next set is already visible. Animation goes from `translateX(0)` to `translateX(-50%)`.

### G12 — `prefers-reduced-motion` is non-negotiable

Every animation — ken-burns, marquee, scroll reveal, copper underline glow, cursor mesh, parallax — must be wrapped in `@media (prefers-reduced-motion: no-preference) { ... }`. For elements that need to be visible without the entry animation (e.g., `.reveal` items), set them to their final state when reduced-motion is on.

### G13 — Promise rail / values-rail border math breaks across viewports

A 4-column grid where each cell has `border-right` will have a stray border on the last item. The fix is `:last-child { border-right: 0; }`. But on mobile breakpoints where the grid becomes 2-column or 1-column, the math changes. Use `:nth-child` rules per breakpoint, and verify visually at 1440 / 1080 / 600 / 390 widths.

### G14 — Border-radius on `<img>` doesn't crop the ken-burns animation

If you want a rounded-corner photo with a ken-burns effect, the rounded corners apply to the wrapper, but the ken-burns image scales beyond the wrapper bounds and becomes visible at the corners. Set `overflow: hidden` on the wrapper.

### G15 — IntersectionObserver `rootMargin` matters

If you use `threshold: 0.5` and a section is taller than the viewport, the section never crosses the threshold and never reveals. Use `threshold: 0.12` with `rootMargin: '0px 0px -40px 0px'` so the reveal triggers when the top of the element enters the viewport with a 40px buffer.

### G16 — Forms with `action="mailto:"` open the user's email client

This is the desired fallback behavior, but it's UX-jarring. Use `event.preventDefault()` in the `onsubmit` handler so the JS thank-you panel shows instead — but keep the `action="mailto:"` so the form still works without JS.

### G17 — Inline `onclick` handlers on the mobile menu must use `event.target` patterns carefully

When the mobile menu button toggles a `nav.open` class, the inline JS needs to target the right element. Pattern: `const n=document.getElementById('primary-nav');n.classList.toggle('open');this.setAttribute('aria-expanded',n.classList.contains('open'));`. If you forget the `this.setAttribute`, screen readers don't get the state change.

### G18 — Custom property `--scroll` parallax can cost CPU

If you bind `--scroll` to `window.scroll` and use it in `transform: translateY(calc(var(--scroll) * 0.06))` on multiple elements, every scroll tick recomputes layout for all of them. Limit parallax to *one* element (the hero figure) and use `requestAnimationFrame` with the latest scroll value, not every scroll event.

---

## Orchestration gotchas

### G19 — Agent dispatch prompts have a length limit

The Agent tool will reject prompts above a certain size, even if it's only a paragraph. **Don't put your full briefing in the dispatch prompt.** Save the briefing to disk (`assets/AGENT_BRIEF.md`, see template in `assets/AGENT_BRIEF.template.md`) and dispatch with a short prompt that points to it.

### G20 — Subagents can collide if they touch overlapping files

Always assign each subagent a folder it owns exclusively (`version-1/` for V1's subagent, etc.) and tell it explicitly NOT to touch other version folders. Without the constraint, two subagents editing `styles.css` simultaneously will corrupt the file.

### G21 — Subagents need on-disk content anchors for consistency

If the V1 subagent invents "Reid Calloway" as the owner and the V2 subagent invents "Mike Peterson," the three versions will have different owner names. Save `assets/CONTENT_ANCHORS.md` on disk before spawning so all subagents read the same source of truth.

---

## Critique gotchas

### G22 — Bundling cross-cutting critique blurs per-version distinction

If you write "All three versions need sourced reviews" as a Round 2 item, you've lumped three different versions into one fix and you'll lose the per-version specificity in the implementation. **Always** structure critique as V1.1 / V2.1 / V3.1 — separate items per version.

### G23 — Stopping at Round 1 leaves the obvious-but-not-found issues in place

Round 1 catches what's clearly missing. Round 2 catches issues that only become visible after Round 1's fixes (the new hero photo doesn't compose with the rest of the page; the new pricing strip steals focus from services). Round 3 catches pro-level nits. **Three rounds minimum.**

### G24 — "I like it" ≠ "the customer will like it"

Self-review is the weakest review. Run the rubric in `references/po-critique.md` honestly — if you can't find at least 3-5 items per version in Round 1, you're being too generous with yourself.

---

## Verification gotchas

### G25 — Render screenshots only show what was visible at viewport-load time

A scroll-triggered reveal will appear empty in a screenshot taken before the user scrolls. Take both viewport-only and `full_page=True` screenshots. Verify motion by reading the inline JS, not by trying to capture motion in a still.

### G26 — Mobile screenshots reveal collapse failures

What looks great at 1440px can break at 390px: nav wrapping awkwardly, hero stats stacking the wrong way, footer columns becoming illegible single-column lists. Always render mobile screenshots (390px viewport) for every home page + a sample inner page per version.

### G27 — Emoji scan must include dingbats

A simple `\U0001F300-\U0001F9FF` regex misses arrows (`☀-⛿`) and supplemental dingbats (`✀-➿`). The full pattern is in `scripts/run_gates.py`. Use it.

---

## Delivery gotchas

### G28 — `cowork:present_files` rejects paths it doesn't recognize

The tool wants paths it understands as user-accessible. The mounted user folder (e.g., `/Volumes/SanDisk1Tb/WebSwap/...`) sometimes works and sometimes doesn't. Fallback: provide `computer://` links directly in the response.

### G29 — Skill packaging requires kebab-case `name:` field

The `package_skill.py` validator rejects `name: ClientSiteOverhaul` with "should be kebab-case". Use `name: client-site-overhaul` (lowercase letters, digits, hyphens).

### G30 — The `description:` field has a 1024-character limit

Trim your description if it errors out. The first 200 characters are most important — that's what shows up in skill triggering decisions.

### G31 — Default `package_skill.py` writes to its own directory (read-only in cowork)

Pass an output directory as the second argument: `python -m scripts.package_skill <skill-path> <writable-output-dir>`. Otherwise it tries to write to the read-only skills directory and fails.

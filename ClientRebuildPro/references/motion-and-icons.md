# Motion Idioms and Custom SVG Icons (per version)

Each version of the site needs its own *motion language* — not just different photography. A user comparing the three versions should feel three different *temperaments* in how the page comes alive.

## Three motion idioms (pair to direction)

### Idiom A — Restrained Editorial

For magazine-grade serif directions. The motion should feel considered, like a print page being turned.

- **Hero**: slow ken-burns, 18-22s, gentle scale 1.0 → 1.06, transform-origin shift for a panning feel
- **Reveals**: opacity + 18px Y translate, 900ms ease, 80-120ms stagger within groups
- **Italic emphasis**: an oxblood / accent underline that scales from `scaleX(0)` to `scaleX(1)` on viewport entry, 1.1s ease delayed 250ms
- **Eyebrow rule**: width 0 → 28px on viewport entry
- **Photography hover**: figure images zoom 1.0 → 1.03 over 800ms (desktop only)
- **Marquee**: city names scrolling slowly (38s loop) on a paper-deep band, with a "Now serving" rubric label pinned to the left edge

CSS skeleton:

```css
@media (prefers-reduced-motion: no-preference) {
  .reveal { opacity: 0; transform: translateY(18px); transition: opacity .9s ease, transform .9s ease; }
  .reveal.is-in { opacity: 1; transform: translateY(0); }
  .reveal-stagger > * { opacity: 0; transform: translateY(14px); transition: opacity .8s ease, transform .8s ease; }
  .reveal-stagger.is-in > *:nth-child(1) { transition-delay: 0ms; opacity:1; transform: none; }
  .reveal-stagger.is-in > *:nth-child(2) { transition-delay: 100ms; opacity:1; transform: none; }
  .reveal-stagger.is-in > *:nth-child(3) { transition-delay: 200ms; opacity:1; transform: none; }
  .reveal-stagger.is-in > *:nth-child(4) { transition-delay: 300ms; opacity:1; transform: none; }

  .ken-burns { overflow: hidden; }
  .ken-burns img { transform-origin: 60% 40%; animation: kenBurnsA 22s ease-in-out infinite alternate; }
  @keyframes kenBurnsA { from { transform: scale(1.0) translate(0,0);} to { transform: scale(1.06) translate(-1.2%, -.8%);} }

  .serial { position: relative; display: inline-block; }
  .serial::after {
    content:""; position: absolute; left: 4%; right: 4%; bottom: -4px; height: 2px;
    background: linear-gradient(90deg, transparent, var(--accent) 18%, var(--accent) 82%, transparent);
    transform: scaleX(0); transform-origin: left; transition: transform 1.1s ease .25s;
  }
  .reveal.is-in .serial::after { transform: scaleX(1); }
}
```

### Idiom B — Technical Workshop

For industrial / blueprint / spec-sheet directions. Motion feels deliberate, like a measuring tape extending or a blueprint being drawn.

- **Hero blueprint backdrop**: an SVG of plumbing fixtures (or relevant industry shapes — circuit traces for electricians, kitchen layout for restaurants, etc.) drawn in via `stroke-dasharray` over 4-5s, behind the hero copy
- **Hero ken-burns**: 24s, slightly stronger scale (1.0 → 1.07)
- **Spec-row staggered reveal**: rows slide in from `translateX(-12px)` + fade, staggered 100ms each
- **Number counters**: hero stats animate from 0 to value on viewport entry, ease cubic over 1300-1400ms
- **Marquee**: dark band with mono-spaced city names separated by `//`, faster (32s loop)
- **Drawing rule**: the 4px bottom border on `.bar-nav` grows from 0 width left-to-right on first page load (1.2s)
- **Hover lift**: spec rows and area cards translate 2px up with sharper shadow on hover

CSS skeleton (additions to Idiom A's base):

```css
@media (prefers-reduced-motion: no-preference) {
  .reveal-stagger > * { transform: translateX(-12px); }  /* slide-from-left instead */

  .blueprint-svg { position: absolute; inset: 0; pointer-events: none; opacity: .8; z-index: 0; }
  .blueprint-svg path { stroke: rgba(14,17,22,.28); stroke-width: 1.4; fill: none; stroke-dasharray: 1200; stroke-dashoffset: 1200; animation: drawB 4.5s ease-out forwards .4s; }
  .blueprint-svg path:nth-child(2) { animation-delay: .8s; }
  .blueprint-svg path:nth-child(3) { animation-delay: 1.2s; }
  @keyframes drawB { to { stroke-dashoffset: 0; } }

  .thick-rule { transform-origin: left; transform: scaleX(0); animation: ruleGrowB 1.2s ease forwards .2s; }
  @keyframes ruleGrowB { to { transform: scaleX(1);} }

  .marquee-shop .track { animation: marqueeB 32s linear infinite; }
  .marquee-shop:hover .track { animation-play-state: paused; }
  @keyframes marqueeB { from { transform: translateX(0);} to { transform: translateX(-50%);} }
}
```

Number counter inline JS:

```js
var nio = new IntersectionObserver(function(entries){
  entries.forEach(function(e){
    if (!e.isIntersecting) return;
    var el = e.target, target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var start = performance.now(), dur = 1300;
    function step(t){
      var p = Math.min(1, (t - start) / dur);
      var v = Math.floor((1 - Math.pow(1-p, 3)) * target);
      el.textContent = v + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    nio.unobserve(el);
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-count]').forEach(function(el){ nio.observe(el); });
```

Use `data-count="9"` `data-suffix=" cities"` markup on the stat numbers.

### Idiom C — Cinematic Atmospheric

For dark-luxury directions. The motion should feel cinematic, like a film still that breathes.

- **Cursor-tracked gradient mesh**: tiny inline JS using `requestAnimationFrame` updates CSS variables `--mx`, `--my` based on mouse coordinates; `body::before` radial gradients reference those vars for 6-10px subtle drift
- **Hero ken-burns**: 26s, stronger scale (1.0 → 1.08), brightness + saturation crossfade for a moody feel
- **Copper underline glow**: every italic accent gets an underline that draws left-to-right (1.4s) with a soft glow that pulses slowly (4s alternate)
- **Scroll reveals with scale**: opacity + Y translate + scale 0.97 → 1.0 (cubic-bezier slow-in), 1.1s
- **Photo parallax**: hero figure image moves slower than scroll (CSS variable `--scroll` updated via `requestAnimationFrame` on scroll, applied as `translate3d(0, calc(var(--scroll) * 0.06px), 0)`)
- **Glass-card hover ripple**: `.feature` cards get a copper radial gradient that follows the cursor inside the card
- **Number counters**: same as Idiom B but slower (1400ms)

CSS skeleton:

```css
@media (prefers-reduced-motion: no-preference) {
  .reveal { opacity: 0; transform: translateY(22px) scale(.97); transition: opacity 1.1s cubic-bezier(.2,.7,.2,1), transform 1.1s cubic-bezier(.2,.7,.2,1); }
  .reveal.is-in { opacity: 1; transform: none; }

  .ken-burns img { animation: kenBurnsC 26s ease-in-out infinite alternate; }
  @keyframes kenBurnsC {
    from { transform: scale(1.0); filter: brightness(.94) saturate(.95);}
    to   { transform: scale(1.08) translate(-1.5%, -1%); filter: brightness(.98) saturate(1.02);}
  }

  /* Italic accent glow underline — applies to ALL .emph elements */
  h1 .emph, h2 .emph, .page-head h1 .emph, blockquote em { position: relative; display: inline-block; color: var(--accent-l); font-weight: 500; }
  h1 .emph::after, h2 .emph::after, .page-head h1 .emph::after, blockquote em::after {
    content:""; position: absolute; left: 4%; right: 4%; bottom: -.04em; height: 2px;
    background: linear-gradient(90deg, transparent, var(--accent-l) 14%, var(--accent-l) 86%, transparent);
    box-shadow: 0 0 18px rgba(var(--accent-rgb), .5);
    transform: scaleX(0); transform-origin: left;
    animation: emphDrawC 1.4s ease forwards .35s, emphPulseC 4s ease-in-out infinite alternate 1.8s;
  }
  @keyframes emphDrawC { to { transform: scaleX(1);} }
  @keyframes emphPulseC {
    from { box-shadow: 0 0 18px rgba(var(--accent-rgb), .4); opacity: .9; }
    to   { box-shadow: 0 0 32px rgba(var(--accent-rgb), .8); opacity: 1; }
  }

  /* Glass card hover ripple */
  .feature { position: relative; isolation: isolate; }
  .feature::after {
    content:""; position:absolute; inset:0; pointer-events:none; opacity: 0; transition: opacity .4s;
    background: radial-gradient(circle at var(--rx, 50%) var(--ry, 50%), rgba(var(--accent-rgb),.18), transparent 50%);
    border-radius: inherit;
  }
  .feature:hover::after { opacity: 1; }
}
```

Inline JS for cursor mesh + parallax + card ripple:

```js
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  // Cursor-tracked gradient mesh
  var mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5;
  window.addEventListener('mousemove', function(e){
    tx = e.clientX / window.innerWidth;
    ty = e.clientY / window.innerHeight;
  });
  function tick(){
    mx += (tx - mx) * 0.04;
    my += (ty - my) * 0.04;
    document.documentElement.style.setProperty('--mx', (mx*100).toFixed(2) + '%');
    document.documentElement.style.setProperty('--my', (my*100).toFixed(2) + '%');
    requestAnimationFrame(tick);
  }
  tick();

  // Photo parallax
  var hero = document.querySelector('.hero .figure-wrap img');
  if (hero) {
    function onScroll(){
      hero.style.transform = 'translate3d(0,' + (window.scrollY * 0.06).toFixed(1) + 'px, 0)';
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Card ripple — track cursor inside each card
  document.querySelectorAll('.feature').forEach(function(card){
    card.addEventListener('mousemove', function(e){
      var r = card.getBoundingClientRect();
      card.style.setProperty('--rx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      card.style.setProperty('--ry', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  });
})();
```

## Custom SVG service icons (per version)

Each version's three service categories need a distinct icon set, themed in the version's accent color.

### Idiom A — Hairline editorial (1.4-1.5px stroke, oxblood color)

```html
<!-- Residential / installation -->
<svg class="svc-icon" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
  <path d="M3 12 L14 3 L25 12"/><path d="M5 12 V25 H23 V12"/>
  <line x1="14" y1="9" x2="14" y2="25"/>
  <line x1="11" y1="14" x2="17" y2="14"/><line x1="11" y1="19" x2="17" y2="19"/>
</svg>

<!-- Repairs -->
<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
  <path d="M5 5 L11 11 L8 14 L4 10 Z"/><path d="M11 11 L19 19"/><path d="M19 19 L23 23"/>
  <circle cx="14" cy="22" r="1.5"/><path d="M14 19 L14 22"/>
</svg>

<!-- Upgrades / equipment -->
<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
  <rect x="8" y="3" width="12" height="20" rx="1"/><circle cx="14" cy="9" r="1.5"/>
  <path d="M11 13 L17 13"/><path d="M11 17 L17 17"/>
  <path d="M14 23 L14 26"/><path d="M11 26 L17 26"/>
</svg>
```

### Idiom B — Technical / blueprint (2px stroke, burnt umber color)

Heavier strokes; more architectural detail. Same shapes as A but stroke-width 2 and color: var(--accent) where accent is `#B85A2A`.

### Idiom C — Refined hairline (1.5px stroke, copper color, simpler shapes)

```html
<!-- House silhouette with internal stack -->
<svg class="air-icon" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
  <path d="M3 12 L14 3 L25 12"/><path d="M5 12 V25 H23 V12"/>
  <line x1="14" y1="9" x2="14" y2="25"/>
</svg>

<!-- Water droplet -->
<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
  <path d="M14 4 C 9 11 9 16 14 22 C 19 16 19 11 14 4 Z"/>
</svg>

<!-- Flowing waveform -->
<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
  <path d="M2 18 Q 7 12 12 18 T 22 18 T 26 16"/>
  <path d="M2 22 Q 7 16 12 22 T 22 22 T 26 20" opacity=".5"/>
</svg>
```

## Don't share motion idioms across versions

If V1 has ken-burns hero + scroll reveals + italic underline draw, V2 should NOT also have ken-burns hero + scroll reveals + italic underline draw. Vary substantively:

- V1 ken-burns + reveal up + underline draw
- V2 blueprint draw-in + reveal slide-from-left + counter
- V3 ken-burns + reveal scale-in + cursor mesh + parallax + glow pulse

The customer comparing all three should *feel* three different temperaments.

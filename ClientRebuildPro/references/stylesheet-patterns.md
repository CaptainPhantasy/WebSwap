# Stylesheet Patterns — copy-pasteable CSS for the components every version needs

Use these as a starting point. Each pattern is themed for one of the three motion idioms (Editorial / Workshop / Atmospheric); adapt color tokens to your version's palette.

## Skip link

```css
.skip-link {
  position: absolute; left: -9999px; top: 8px;
  padding: 10px 16px;
  background: var(--ink); color: var(--paper);
  font-family: var(--display); text-transform: uppercase; letter-spacing: .14em; font-size: 12px;
  z-index: 1000;
}
.skip-link:focus { left: 16px; }
```

## Mobile nav (button + JS-toggled nav)

```css
.menu-toggle {
  display: none; align-items: center; gap: 10px;
  padding: 10px 14px;
  border: 1px solid var(--ink);
  background: transparent;
  font-family: var(--display); text-transform: uppercase; font-size: 13px; letter-spacing: .14em;
  color: var(--ink); cursor: pointer;
}
.menu-toggle .bars { width: 18px; height: 12px; position: relative; }
.menu-toggle .bars::before, .menu-toggle .bars::after, .menu-toggle .bars span {
  content: ""; position: absolute; left: 0; right: 0; height: 1.5px; background: var(--ink);
}
.menu-toggle .bars::before { top: 0; }
.menu-toggle .bars span { top: 50%; transform: translateY(-50%); }
.menu-toggle .bars::after { bottom: 0; }

@media (max-width: 960px) {
  .menu-toggle { display: inline-flex; }
  .masthead nav { display: none; flex-direction: column; gap: 14px; padding: 18px 0 4px; width: 100%; align-items: stretch; }
  .masthead nav.open { display: flex; }
  .masthead nav a { padding: 12px 8px; border-bottom: 1px solid var(--rule); }
}
```

Inline JS in markup:

```html
<button class="menu-toggle" aria-expanded="false" aria-controls="primary-nav"
        onclick="const n=document.getElementById('primary-nav');n.classList.toggle('open');this.setAttribute('aria-expanded',n.classList.contains('open'));">
  Menu <span class="bars"><span></span></span>
</button>
```

## Emergency band

```css
.emergency-bar {
  background: var(--ink); color: var(--paper);
  border-top: 3px solid var(--gilt); border-bottom: 1px solid rgba(255,255,255,.08);
  font-family: var(--display); font-style: italic; font-size: 14px;
}
.emergency-bar .wrap { display: flex; justify-content: space-between; align-items: center; gap: 24px; padding: 12px 0; flex-wrap: wrap; }
.emergency-bar .pulse {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--gilt);
  display: inline-block;
  box-shadow: 0 0 0 0 rgba(184,146,82,.7);
  animation: pulse 2.5s infinite;
}
@keyframes pulse {
  0%   { box-shadow: 0 0 0 0 rgba(184,146,82,.6); }
  70%  { box-shadow: 0 0 0 12px rgba(184,146,82,0); }
  100% { box-shadow: 0 0 0 0 rgba(184,146,82,0); }
}
.emergency-bar a { color: var(--gilt); border-bottom: 1px solid var(--gilt); padding-bottom: 2px; }
.emergency-bar a:hover { color: var(--paper); border-color: var(--paper); }
```

## Hero ken-burns

```css
.ken-burns { overflow: hidden; }
.ken-burns img {
  transform-origin: 60% 40%;
  animation: kenBurns 22s ease-in-out infinite alternate;
}
@keyframes kenBurns {
  from { transform: scale(1.0) translate(0, 0); }
  to   { transform: scale(1.06) translate(-1.2%, -.8%); }
}
@media (prefers-reduced-motion: reduce) {
  .ken-burns img { animation: none; }
}
```

## Marquee strip

```css
.marquee {
  background: var(--paper-deep);
  border-top: 1px solid var(--rule); border-bottom: 1px solid var(--rule);
  overflow: hidden; padding: 16px 0; position: relative;
}
.marquee .track {
  display: inline-flex; align-items: center; gap: 32px;
  white-space: nowrap; will-change: transform;
  animation: marqueeScroll 38s linear infinite;
}
.marquee:hover .track { animation-play-state: paused; }
.marquee .item {
  font-family: var(--display); font-style: italic; font-size: 22px; color: var(--ink);
}
.marquee .sep { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); display: inline-block; }
@keyframes marqueeScroll {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}
@media (prefers-reduced-motion: reduce) {
  .marquee .track { animation: none; }
}
```

Markup pattern (duplicate the items so the loop is seamless):

```html
<section class="marquee" aria-label="Service area marquee">
  <span style="position:absolute; left: var(--gutter, 24px); top:50%; transform:translateY(-50%); z-index:2; padding:6px 14px; background:var(--paper); border:1px solid var(--rule-strong); font-family:var(--display); font-size:11px; letter-spacing:.22em; text-transform:uppercase; color:var(--ink);">Now serving</span>
  <div class="track" style="padding-left: 200px;">
    <span class="item">[City1]</span><span class="sep"></span>
    <span class="item">[City2]</span><span class="sep"></span>
    <!-- ...repeat full list, then duplicate to fill twice -->
    <span class="item">[City1]</span><span class="sep"></span>
    <span class="item">[City2]</span><span class="sep"></span>
  </div>
</section>
```

## Scroll reveals (with IntersectionObserver)

```css
@media (prefers-reduced-motion: no-preference) {
  .reveal { opacity: 0; transform: translateY(18px); transition: opacity .9s ease, transform .9s ease; }
  .reveal.is-in { opacity: 1; transform: translateY(0); }

  .reveal-stagger > * { opacity: 0; transform: translateY(14px); transition: opacity .8s ease, transform .8s ease; }
  .reveal-stagger.is-in > *:nth-child(1) { transition-delay: 0ms;   opacity: 1; transform: none; }
  .reveal-stagger.is-in > *:nth-child(2) { transition-delay: 100ms; opacity: 1; transform: none; }
  .reveal-stagger.is-in > *:nth-child(3) { transition-delay: 200ms; opacity: 1; transform: none; }
  .reveal-stagger.is-in > *:nth-child(4) { transition-delay: 300ms; opacity: 1; transform: none; }
  .reveal-stagger.is-in > *:nth-child(n+5) { transition-delay: 400ms; opacity: 1; transform: none; }
}
```

JS at end of body:

```html
<script>
  (function(){
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      document.querySelectorAll('.reveal, .reveal-stagger').forEach(function(el){ el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal, .reveal-stagger').forEach(function(el){ io.observe(el); });
  })();
</script>
```

## Before/after gallery

```css
.gallery { padding: 96px 0; border-top: 1px solid var(--rule); }
.gallery .head { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: end; margin-bottom: 32px; }
.gallery .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
.gallery figure { margin: 0; position: relative; overflow: hidden; }
.gallery figure img { width: 100%; aspect-ratio: 4/5; object-fit: cover; transition: transform 1.2s cubic-bezier(.2,.7,.2,1); }
.gallery figure:hover img { transform: scale(1.04); }
.gallery figcaption {
  position: absolute; left: 16px; top: 16px;
  padding: 8px 14px;
  background: var(--paper); border: 1px solid var(--rule);
  font-family: var(--display); font-style: italic; font-size: 13px; color: var(--ink);
}
.gallery .story {
  margin-top: 24px; padding-top: 18px; border-top: 1px solid var(--rule);
  display: grid; grid-template-columns: auto 1fr auto; gap: 24px; align-items: baseline;
}
.gallery .story .where { font-family: var(--display); font-style: italic; color: var(--accent); font-size: 22px; }
.gallery .story .what { font-family: var(--display); font-size: 22px; color: var(--ink); }
.gallery .story .when { font-family: var(--body); font-size: 13px; color: var(--muted); }
```

## Owner signature

```css
.signature {
  margin-top: 48px; padding-top: 32px; border-top: 1px solid var(--rule);
  display: grid; grid-template-columns: auto 1fr; gap: 22px; align-items: center;
}
.signature .name {
  font-family: var(--display); font-style: italic; font-size: 32px;
  color: var(--accent); line-height: 1;
}
.signature .role {
  font-family: var(--display); font-size: 11px; letter-spacing: .2em; text-transform: uppercase;
  color: var(--muted); margin-top: 6px; display: block;
}
.signature .photo {
  width: 84px; height: 84px; border-radius: 50%; object-fit: cover;
  border: 1px solid var(--rule-strong);
}
```

## Pricing transparency strip

```css
.pricing-strip {
  padding: 56px 0;
  background: var(--paper-deep);
  border-top: 1px solid var(--rule); border-bottom: 1px solid var(--rule);
}
.pricing-strip .head { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: end; margin-bottom: 32px; }
.pricing-strip .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
.pricing-strip .row { padding-top: 18px; border-top: 1px solid var(--rule-strong); }
.pricing-strip .label {
  font-family: var(--display); font-size: 11px; letter-spacing: .18em; text-transform: uppercase;
  color: var(--muted);
}
.pricing-strip .item { font-family: var(--display); font-size: 22px; color: var(--ink); margin-top: 6px; }
.pricing-strip .price {
  font-family: var(--display); font-size: 28px; color: var(--accent);
  font-style: italic; margin-top: 8px;
}
.pricing-strip .note { font-size: 13px; color: var(--muted); margin-top: 8px; line-height: 1.45; }
.pricing-strip .disclaimer {
  font-family: var(--display); font-style: italic; color: var(--muted);
  margin-top: 28px; font-size: 14px;
}
```

## Sourced review attribution

```css
.review .src {
  display: inline-flex; align-items: center; gap: 8px;
  font-family: var(--display); font-size: 11px; letter-spacing: .18em; text-transform: uppercase;
  color: var(--muted); margin-top: 4px;
}
.review .src .mark {
  display: inline-grid; place-items: center;
  width: 18px; height: 18px;
  border: 1px solid var(--rule-strong); border-radius: 50%;
  font-family: var(--display); font-size: 11px; line-height: 1;
  color: var(--ink); font-weight: 600;
}
```

Markup:

```html
<span class="src"><span class="mark">G</span>via Google · verified</span>
<span class="src"><span class="mark">A</span>via Angi · verified pro</span>
<span class="src"><span class="mark">N</span>via NextDoor · neighborhood pick</span>
```

## SVG coverage map (themed per version)

```css
.area-map {
  width: 100%; aspect-ratio: 5/4;
  background: var(--surface);
  border: 1px solid var(--rule);
  position: relative; overflow: hidden;
}
.area-map svg { width: 100%; height: 100%; display: block; }
.area-map .grid-line { stroke: var(--rule); stroke-width: 1; }
.area-map .road { stroke: var(--rule-strong); stroke-width: 1.4; fill: none; opacity: .55; }
.area-map .pin { fill: var(--accent); }
.area-map .pin-anchor { fill: var(--paper-deep); stroke: var(--accent); stroke-width: 2; }
.area-map .pin-label {
  font-family: var(--display); font-size: 11px;
  fill: var(--muted);
}
.area-map .pin-label.primary { fill: var(--accent); font-weight: 600; }
.area-map .compass {
  fill: var(--muted);
  font-family: var(--display); font-size: 11px;
  letter-spacing: .14em; text-transform: uppercase;
}
```

SVG markup (adapt city pin coordinates to the actual city geography of the client):

```html
<svg viewBox="0 0 500 400" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <defs>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" class="grid-line"/>
    </pattern>
  </defs>
  <rect width="500" height="400" fill="url(#grid)"/>
  <!-- Stylized ring road / highway -->
  <path class="road" d="M 100 230 Q 100 130 230 130 Q 360 130 360 230 Q 360 320 230 320 Q 100 320 100 230 Z"/>
  <text x="468" y="40" text-anchor="end" class="compass">N↑</text>
  <!-- Pins -->
  <g>
    <circle cx="230" cy="230" r="9" class="pin-anchor"/>
    <circle cx="230" cy="230" r="4" class="pin"/>
    <text x="244" y="234" class="pin-label primary">[Primary city]</text>
  </g>
  <!-- ... more pins -->
</svg>
```

## Trust pills (contact form)

```css
.trust-pills {
  display: flex; gap: 10px; flex-wrap: wrap;
  margin-top: 24px; padding-top: 24px;
  border-top: 1px solid var(--rule);
}
.trust-pills .pill {
  font-family: var(--display); font-size: 11px; letter-spacing: .18em; text-transform: uppercase;
  padding: 8px 14px; border: 1px solid var(--rule-strong); border-radius: 999px;
  color: var(--ink);
  display: inline-flex; align-items: center; gap: 8px;
}
.trust-pills .pill .dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--accent); display: inline-block;
}
```

Markup:

```html
<div class="trust-pills">
  <span class="pill"><span class="dot"></span>Indiana Lic. #PC11200000</span>
  <span class="pill"><span class="dot"></span>Bonded &amp; insured</span>
  <span class="pill"><span class="dot"></span>1-year guarantee</span>
</div>
```

## Thank-you panel (post-form-submit UX)

```css
.thank-panel {
  padding: 32px;
  border: 1px solid var(--accent);
  background: var(--surface);
  margin-top: 24px;
  display: none;
  grid-column: 1 / -1;
}
.thank-panel.show { display: block; }
.thank-panel h3 {
  color: var(--accent); font-style: italic; margin-bottom: 12px;
}
.thank-panel ol { margin: 16px 0 0 24px; }
.thank-panel ol li { padding: 6px 0; color: var(--text); }
```

Form markup with mailto fallback + JS thank-you:

```html
<form action="mailto:[email]" method="post" enctype="text/plain"
      onsubmit="event.preventDefault(); this.querySelectorAll('input,textarea,select,button').forEach(el => el.disabled = true); this.querySelector('.thank-panel').classList.add('show'); this.querySelector('.thank-panel').scrollIntoView({behavior:'smooth', block:'center'});">
  <!-- fields -->
  <button class="btn btn--primary" type="submit">Send the message →</button>
  <aside class="thank-panel">
    <h3>Got it — thank you.</h3>
    <p>We'll be in touch within one business day. Here's what happens next:</p>
    <ol>
      <li>You'll get a short reply confirming we've read the message.</li>
      <li>We'll call to ask any questions and schedule a window that works for you.</li>
      <li>If it's urgent, please don't wait — the line is <a href="tel:[10-digit]"><b>([XXX]) XXX-XXXX</b></a> and we answer outside business hours too.</li>
    </ol>
  </aside>
</form>
```

## Footer social pills

```css
.colophon .social { display: flex; gap: 10px; margin-top: 18px; flex-wrap: wrap; }
.colophon .social a {
  padding: 8px 12px; border: 1px solid var(--rule-strong); border-radius: 999px;
  font-family: var(--display); font-size: 11px; letter-spacing: .14em; text-transform: uppercase;
  color: var(--ink);
  transition: border-color .25s, color .25s;
}
.colophon .social a:hover { border-color: var(--accent); color: var(--accent); }
```

Markup:

```html
<div class="social">
  <a href="https://www.google.com/search?q=[Brand]+[City]" rel="me">Google</a>
  <a href="https://www.facebook.com/[handle]" rel="me">Facebook</a>
  <a href="https://nextdoor.com/" rel="me">NextDoor</a>
</div>
```

## Per-version CSS variable patterns

Each version's `:root` should define a coherent token set:

```css
:root {
  /* Paper / ink */
  --paper: ...;
  --paper-deep: ...;
  --surface: ...;
  --ink: ...;
  --text: ...;
  --muted: ...;
  --rule: ...;
  --rule-strong: ...;

  /* Accents (per-version palette) */
  --accent: ...;
  --accent-d: ...;     /* darker variant for hover */
  --accent-l: ...;     /* lighter variant for emphasis */

  /* Type */
  --display: "...", serif;
  --body:    "...", sans-serif;
  --mono:    "JetBrains Mono", ui-monospace, monospace;

  /* Rhythm */
  --gutter: clamp(20px, 4vw, 56px);
  --max:    1240px;
}
```

This makes per-version theming trivial — change `:root` and the entire stylesheet adapts.

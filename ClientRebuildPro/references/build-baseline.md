# Build Baseline — what every page in every version must include from v1

A common failure mode is to ship a v1 that *looks* good but is missing the table-stakes. Then Round 1 of critique just catches the same things every time: skip-link, license #, mailto fallback, sourced reviews. Avoid that — bake the baseline in from v1.

## Page-level baseline (every page, every version)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>[Page-specific title with the brand name]</title>
  <meta name="description" content="[Page-specific 140-160 char description]">
  <link rel="icon" type="image/jpeg" href="../assets/[favicon].jpg">
  <link rel="apple-touch-icon" href="../assets/[favicon].jpg">

  <!-- Preconnect + Google Fonts (per version's pairing) -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=[Display]&family=[Body]&family=JetBrains+Mono&display=swap" rel="stylesheet">

  <link rel="stylesheet" href="styles.css">

  <!-- LocalBusiness JSON-LD on every page -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "[Plumber|Electrician|LegalService|MedicalBusiness|...]",
    "name": "[Brand]",
    "description": "[Tagline / short description]",
    "url": "[Live URL]",
    "telephone": "+1-[10 digits]",
    "email": "[email]",
    "image": "[Hero image absolute URL]",
    "priceRange": "$$",
    "areaServed": ["[city1]", "[city2]", ...],
    "openingHoursSpecification": [
      {"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","..."],"opens":"08:00","closes":"17:00"}
    ],
    "aggregateRating": {"@type":"AggregateRating","ratingValue":"4.9","reviewCount":"127"}
  }
  </script>
</head>
<body>

  <!-- Skip-link as FIRST body element -->
  <a class="skip-link" href="#main">Skip to content</a>

  <!-- Emergency / urgency band -->
  <div class="emergency-bar">[per-version markup]</div>

  <!-- Utility bar with phone + email -->
  <div class="utility">[per-version markup]</div>

  <!-- Masthead with mobile menu -->
  <header class="masthead">
    <div class="wrap">
      <!-- Wordmark, lockup, brand-specific -->
      <a href="index.html" class="wordmark">[brand]</a>

      <!-- Mobile menu button (always present, CSS hides on desktop) -->
      <button class="menu-toggle" aria-expanded="false" aria-controls="primary-nav"
              onclick="const n=document.getElementById('primary-nav');n.classList.toggle('open');this.setAttribute('aria-expanded',n.classList.contains('open'));">
        Menu <span class="bars"><span></span></span>
      </button>

      <!-- Real navigation, real `current` class on active page -->
      <nav id="primary-nav">
        <a href="index.html" class="current">Home</a>
        <a href="services.html">Services</a>
        <a href="areas.html">Service Areas</a>
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
      </nav>
    </div>
  </header>

  <main id="main">
    <!-- Page content -->
  </main>

  <footer class="colophon">
    <div class="wrap">
      <!-- Brand block -->
      <div class="brand-block">
        <span class="name">[Brand]</span>
        <p>[Tagline + 1-line description]</p>
      </div>

      <!-- Practice / sitemap links -->
      <div>
        <h5>Practice</h5>
        <ul>
          <li><a href="services.html">Services</a></li>
          <li><a href="about.html">About</a></li>
          <li><a href="areas.html">Service Areas</a></li>
        </ul>
      </div>

      <!-- Reach: phone, email, contact form, social pills -->
      <div>
        <h5>Reach Us</h5>
        <ul>
          <li><a href="tel:[10digits]">([XXX]) XXX-XXXX</a></li>
          <li><a href="mailto:[email]">[email]</a></li>
          <li><a href="contact.html">Contact form</a></li>
        </ul>
        <div class="social">
          <a href="https://www.google.com/search?q=[Brand]+[City]" rel="me">Google</a>
          <a href="https://www.facebook.com/" rel="me">Facebook</a>
          <a href="https://nextdoor.com/" rel="me">NextDoor</a>
        </div>
      </div>

      <!-- Hours (Phase 4 framing — DON'T write "Tue 8a-5p / other days by appointment") -->
      <div>
        <h5>Hours</h5>
        <ul>
          <li>Mon – Fri · 8 a.m. – 5 p.m.</li>
          <li>By appointment, and Tuesdays in the office</li>
          <li><b style="color:var(--accent);">Emergency line, anytime</b></li>
        </ul>
      </div>

      <!-- Legal: license # + service area names + © -->
      <div class="legal">
        <span>© 2026 [Brand]. [License]. All rights reserved.</span>
        <span>[City1] · [City2] · [City3] · [City4] · [City5] · [City6]</span>
      </div>
    </div>
  </footer>

  <!-- Inline script: scroll reveals + IntersectionObserver, no dependencies, prefers-reduced-motion respected -->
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
</body>
</html>
```

## Page-by-page sections

### Home (`index.html`)

In order:

1. Emergency band + utility bar + masthead (baseline)
2. Hero — distinct photograph per version, headline + lede + 2 CTAs + 3 stats. Stats should be specific: "Decades / 4.9 / 5 / 1-Year guarantee" not "Fast / Reliable / Quality".
3. Marquee strip — service area names scrolling, with a "Now serving" rubric label so it's legible-as-information.
4. About teaser — image + 2 paragraphs + "Read more" link to about.html. Include the owner block here (smaller version).
5. Services grid — 3 cards with custom SVG icons, roman numerals or numerals (per version), 1-line description per card, link to services.html#anchor.
6. Sourced reviews — 3 cards minimum, each with platform attribution (`via Google` etc.).
7. Before/after gallery — at least one project pair with a captioned story.
8. Pull quote — the guarantee, set big and editorial.
9. Service-areas teaser — list of cities with county tags, link to areas.html.
10. FAQ — 5-6 common questions in `<details>` accordions.
11. CTA banner — large, contrast color, two CTAs (call vs. message).
12. Footer (baseline).

### Services (`services.html`)

1. Page head with crumb, eyebrow, h1, lede.
2. **Pricing transparency strip** — 4 tiers. Use the per-version themed `.pricing-strip` / `.shop-pricing` / `.air-pricing` class.
3. Three deep service rows (`#residential` / `#repairs` / `#upgrades` anchors so the home grid links here). Each row: number, eyebrow, h2, lede, checklist of sub-items with notes, CTA.
4. Mid-page CTA banner.
5. Footer.

### Service Areas (`areas.html`)

1. Page head.
2. **SVG coverage map** — per-version themed (cream / off-white / dark navy backdrop, accent-color pins). Use the SVG pattern in `references/stylesheet-patterns.md`.
3. Area cards grid — 9 cards (or however many cities), each with the Phase 4 characterization, county tag, and coverage cadence.
4. Coverage stats — 4 stat columns: cities served / counties / radius / phone numbers.
5. CTA.
6. Footer.

### About (`about.html`)

1. Page head.
2. **Owner block** — portrait + name + role + 2-paragraph note + signature line + license # callout. This is THE trust moment of the site.
3. Editorial about copy with drop cap on the lede paragraph.
4. Values rail (4 columns: On time / No hidden costs / Clean work / Done right or it's on us — adapt).
5. Process / workflow timeline (4 steps).
6. CTA.
7. Footer.

### Contact (`contact.html`)

1. Page head.
2. Form (split: form on left, contact details on right):
   - Form: name / phone / email / city / topic / message / submit
   - Form `action="mailto:[email]"` for fallback
   - Inline JS to prevent default + show a thank-you panel on submit
   - **Trust pills** above the form (license #, bonded & insured, 1-year guarantee)
   - **Thank-you panel** with "what happens next" steps (1. confirmation reply 2. call to schedule 3. emergency phone if urgent)
3. Direct contact details panel — phone, email, service area, hours.
4. Footer.

## CSS file structure (every version)

```css
/* CSS custom properties — palette + type */
:root { ... }

/* Reset + base */
*, html, body { ... }

/* Optional ambient backdrop (gradient mesh / noise / blueprint grid) */
body::before { ... }

/* Container */
.wrap { max-width: 1240px; margin: 0 auto; padding: 0 var(--gutter); }

/* Typography primitives */
h1, h2, h3, h4 { ... }
.eyebrow, .lede, .smallcaps, .serial { ... }

/* Components in order:
   - skip-link
   - emergency-bar
   - utility
   - masthead + menu-toggle + nav
   - hero
   - buttons (.btn, .btn--primary, .text-link)
   - section frame (.section, .section-head)
   - services grid
   - reviews + sourced attribution
   - before/after gallery
   - FAQ
   - pricing strip
   - areas grid + map
   - coverage stats
   - CTA banner
   - form + thank-you panel
   - footer
   - motion + reveals
*/

/* Responsive — mobile breakpoints at 1080px and 540-600px */
@media (max-width: 960px) { ... }
@media (max-width: 540px) { ... }
```

## What "v1 baseline" means in practice

When you finish v1 of all three versions, run the quality gates from `references/quality-gates.md` immediately. If anything fails (no skip-link, no license #, no sourced reviews, no mailto fallback), fix it BEFORE starting Round 1 critique. Round 1 should be about *design*, not about backfilling the table-stakes.

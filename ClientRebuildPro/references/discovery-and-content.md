# Discovery, Verification, and Content Anchors

This file covers Phases 1, 2 (interview), 3 (assets), and 4 (content anchors) of the workflow.

## Phase 1 — Discovery and verification

The user is going to give you a client URL or an existing scrape. Your job is to extract everything reusable, then **always re-verify against the live site** because scrapers miss things.

### If a WebSwap-style scrape exists

Look for a folder with shape:

```
client-name/
├── scraped/
│   ├── scraped-data.json     ← the structured payload
│   ├── images/                ← downloaded image files
│   └── README.md              ← what was scraped
```

Read `scraped-data.json` and harvest:

- `brand.name`, `brand.tagline`
- `pages[]` — each with `path`, `title`, `metaDescription`, `h1`, `h2`, `h3`, `paragraphs`, `navLinks`, `images[]` with `role` and `localPath`
- Image roles: typically `og`, `logo`, `hero`, `content`. Use these to map to your placements.

WebSwap is good at: HTML structure, headings, paragraphs, image inventory + local downloads, nav links.

WebSwap typically misses or gets wrong:

- Real phone numbers (often empty if the site uses a `tel:` link in a Webflow CTA)
- Real email (same reason)
- JSON-LD schema (LocalBusiness, opening hours, addresses)
- Recently-updated copy (scrape may be stale)
- Owner / staff names (usually deeper in the site)
- Social media handles

### Always re-verify the live site

```bash
# Use WebFetch on the home page and any relevant inner pages
WebFetch URL="https://www.client.example/" prompt="Extract the company phone number, email address, opening hours, business address, license number, owner names, and any social media handles."
```

Specifically harvest:

- Phone in `tel:` href (look for `7658608667` style; format as `(765) 860-8667` for display)
- Email in `mailto:` href
- `<script type="application/ld+json">` blocks — pull out `openingHoursSpecification`, `address`, `telephone`, `aggregateRating`
- `<address>` tags
- Footer copyright year and any license #
- Any owner / staff page

If WebFetch is blocked or refused, ask the user to paste the relevant content. Don't fabricate — that's a hard anti-pattern.

### If no scrape exists, scrape manually

```bash
# Get the home page
curl -sSL "https://www.client.example/" -o /tmp/client_home.html

# Get sub-pages from nav
curl -sSL "https://www.client.example/services" -o /tmp/client_services.html
# ... etc
```

Then parse with Python or just read with the file tools and extract:
- Title, meta description, H1
- All H2 / H3 (the section structure)
- Paragraphs in main content
- All `<img src=>` URLs (download them to `assets/`)
- Nav links
- Footer content (phone, email, hours, license, social)

Save the parsed result to `scraped/scraped-data.json` so the rest of the skill works the same way.

## Phase 2 — Strategy interview

Use `AskUserQuestion` once. Two questions, no more. Don't ask "what do you want?" — propose specifics and let the user pick.

### Q1: Which three design directions?

Each option should be three mutually distinct directions, each in a one-line description. Always recommend the option you think fits the brand best (label it `(Recommended)`).

For trades / service businesses (plumber, electrician, HVAC, landscaper):

- **Editorial / Workshop / Atmospheric (Recommended)** — Cream serif magazine, industrial off-white spec-sheet, dark cinematic luxury
- **Heritage / Brutalist / Civic** — Warm tan traditional, raw confident anti-design, rail-blue utility clarity
- **Three dark variants** — Gold / Cyan / Amber on near-black

For professional services (law, accounting, consulting):

- **Editorial / Civic / Atmospheric (Recommended)** — Magazine, infographic clarity, premium dark
- **Three serif variants** — Heritage book / Modern editorial / Brutalist gridded
- **Three light + one dark mode** — Cream + ink, paper + steel, dark + gold

For hospitality / restaurants:

- **Atmospheric / Editorial / Modernist (Recommended)** — Dark cinematic, magazine, mid-century clean
- **Heritage / Atmospheric / Maximalist** — Warm tan, dark cinematic, bold + saturated

For e-commerce / consumer brands:

- **Editorial / Brutalist / Atmospheric (Recommended)** — Magazine, raw confident, dark luxury
- **Three commerce-tuned variants** — Catalog clean, gallery moody, story-led editorial

The point is to *propose* three distinct directions, not let the user free-text them. Free-text leads to "modern but warm but professional" mush.

### Q2: What page set?

Always default Home / Services / Service-Areas / About / Contact for service businesses.

For other industries, adapt:

- **Restaurants**: Home / Menu / About / Reservations / Contact
- **Law firms**: Home / Practice Areas / Attorneys / Insights / Contact
- **Retail**: Home / Shop / About / Stores / Contact
- **Consulting**: Home / Services / Case Studies / About / Contact

Cap at 5 pages. If the user wants 6+, push back — it's almost always weaker. Better to have 5 strong pages than 8 mediocre ones.

## Phase 3 — Asset acquisition

Read `references/modern-design-spec.md` for the photography style each direction wants. Then:

### Test that Unsplash works

```bash
curl -sSL "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=1600&q=80&auto=format&fit=crop" -o /tmp/test.jpg && file /tmp/test.jpg
```

Should yield a JPEG. If blocked, fall back to: ask the user for photographs, use only scraped images (and explicitly note in the README that the photography is placeholder), or use SVG / CSS-art for the hero.

### Find image IDs by scraping Unsplash search pages

```bash
curl -sSL "https://unsplash.com/s/photos/QUERY" -o /tmp/u.html
grep -oE 'photo-[0-9a-f]{13}-[0-9a-f]{12}' /tmp/u.html | sort -u | head -30
```

Then fetch the candidate IDs:

```
https://images.unsplash.com/photo-{id}?w=1600&q=80&auto=format&fit=crop
```

### Categories to acquire (12-18 total)

| Category | Count | Notes |
|---|---|---|
| Hero per version (distinct) | 3 | One must read editorial / warm; one technical / industrial; one cinematic / luxury |
| Owner portrait | 1-2 | A friendly, approachable option AND a cinematic dramatic option |
| Local-area authenticity | 1 | A photo of the city / town / region the client serves |
| Detail shots | 2-3 | Close-ups of the work (pipes, food, books, fabric, tools) |
| Before/after pair | 2 | One project's before + after — for the gallery section |
| Process / hands-at-work | 1-2 | A working hands shot |
| Workshop / interior | 1-2 | The client's environment |

### Validate before committing

After downloading, **read each image** to validate it. Unsplash search returns visually-similar but semantically-wrong results often. A search for "tradesman portrait" might return rappellers, fashion shoots, etc. Don't trust the search — verify each photo matches its intended purpose. Discard duds and re-fetch.

### Save and reference

Save to `client-name/assets/`. Reference from version HTML as `../assets/<filename>.jpg`.

## Phase 4 — Content anchors

These need to be defined *before* you start writing HTML, not retrofitted in Round 2. Write them into a `assets/CONTENT_ANCHORS.md` file so they're consistent across versions and across subagents if you orchestrate.

### Owner persona

```
Name: Reid Calloway        (Pick a name that fits region/industry; verify with client if real.)
Role: Owner & Lead Plumber (Use the actual job title; "Owner & Lead [Trade]" works for most service.)
Tagline: "On the tools since 2002."
Voice: First person, plain prose. Short sentences. Specific. Honest.
License: Indiana License #PC11200000 (for a plumber; format varies by industry — see below)
```

License format by industry:

- Plumber: `Indiana License #PC11200000` (state + license type)
- Electrician: `IN License #ELEC-2024-12345`
- HVAC: `Indiana HVAC License #LP04-2024-9876`
- Lawyer: `Indiana Bar #34567-49` or `Admitted to practice in IN, OH`
- Doctor: `Indiana Med License #54321-MD`
- Real estate: `Indiana Broker License #BR-12345`
- Accountant: `Indiana CPA #AC-12345`
- Contractor: `Indiana Contractor License #CC-12345`

### Sourced reviews (3-6 cards)

Each review needs:

- 5 stars (use `&#9733;` × 5 for a literal star; never use ⭐ emoji)
- A specific blockquote — name the city, name the type of work, include one specific detail. Generic reviews ("they were great!") read as fake.
- A reviewer name (`Margaret W.`, `Daniel P.`, `The Halliday Family`)
- A city + job-type tag (`Carmel · Burst supply line`)
- A platform attribution: `via Google · verified`, `via Angi · verified pro`, `via NextDoor · neighborhood pick`, `via Yelp`, `via Houzz`. **Vary the platforms** — three reviews all "via Google" reads as one fabricated batch.

Template review:

```
"On time to the minute, walked us through the leak before doing anything,
and the price didn't change between the quote and the invoice. Came back
a week later when we noticed a drip from a different fitting — no charge.
That's the whole pitch."

— Margaret W.   Carmel · Burst supply line   via Google · verified
```

### Pricing transparency (4 tiers, if industry permits)

Adapt the four tiers to the industry. Service businesses:

| Tier | Example (plumber) | Example (lawyer) | Example (HVAC) |
|---|---|---|---|
| Entry / consultation | Diagnostic visit from $89 | Initial consultation: $0 | Diagnostic visit from $99 |
| Common fix | Faucet repair $149–$320 | Will drafting $400–$1,200 | Capacitor replacement $200–$450 |
| Equipment / installation | Water heater installed $1,800–$3,400 | Trust $2,500–$6,000 | A/C unit installed $4,500–$8,500 |
| Major project | Whole-home repipe $9,000–$22,000 | Estate plan, full $7,500–$25,000 | Whole-home HVAC $12,000–$28,000 |

Always include the disclaimer: "Real ranges, not guarantees. Final price is quoted on site after [diagnosis / consultation / inspection] — before any [parts come off / work begins]."

If industry doesn't permit pricing (most law firms, medical), use a "What you can expect" cost-transparency strip instead.

### Hours framing

Don't write hours like "Tue 8a-5p / other days by appointment / emergency calls welcomed." That reads as "open Tuesdays only" to a fast skim.

Rewrite as inviting prose:

```
Mon – Fri · 8 a.m. – 5 p.m.
By appointment, and Tuesdays in the office.
Emergency line, anytime.
```

Or for a non-emergency business:

```
Mon – Fri · 9 a.m. – 6 p.m.
Saturdays by appointment.
We answer the line outside business hours, every day.
```

### Service-area content

The list of cities is data. The cards need a sentence per city to feel hand-built. Examples:

- **Indianapolis**: "The heart of our practice. Bungalows, post-war ranches, downtown lofts, and everything in between."
- **Carmel**: "From the Village of WestClay to the older streets near the Monon, we know Carmel's housing stock and water table."
- **Fishers**: "Newer builds with newer surprises. We work cleanly around finished basements, hardwood, and fresh tile."
- **Pendleton**: "Out east toward the county line, where well systems and city service both show up. We're comfortable with both."

Each card also gets a county / region tag and a coverage cadence ("Same-day where possible" / "Booked daily" / "Routine coverage" / "By appointment").

### Persistence

Save the anchors to `client-name/assets/CONTENT_ANCHORS.md` so they're a single source of truth — for you, for the user reviewing, and for any subagents you spawn.

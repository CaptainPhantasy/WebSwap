# Industry Adapters

The skill's defaults are tuned for a service / trades business (the original Simple Man Plumbing build). For every other industry you need to adapt: page set, page-content shape, content anchors, schema.org type, and the kind of trust signals that matter.

This file is the lookup table.

## How to use this file

After Phase 1 discovery, identify the client's industry from the row that fits best, then apply that row's adaptations through Phase 2 (interview), Phase 4 (content anchors), and Phase 5 (build).

If the client doesn't cleanly fit any row, pick the closest one and adapt — the skill's spine (3 versions, motion, sourced trust signals, owner identity, accessibility, motion-rich + accessible) doesn't change.

## The matrix

| Industry | Default page set | Schema.org `@type` | "Owner identity" maps to | Trust signals that matter | Pricing transparency? | Reviews source mix |
|---|---|---|---|---|---|---|
| **Trades / service** (plumber, electrician, HVAC, landscaper, roofer, painter) | Home / Services / Service Areas / About / Contact | `Plumber` / `Electrician` / `HVACBusiness` / `RoofingContractor` / etc. | Owner & Lead [Trade] | License # · bonded & insured · years in business · service-area extent · workmanship guarantee | Yes — 4-tier strip works well | Google · Angi · NextDoor |
| **Hospitality — restaurant / bar** | Home / Menu (or Cocktails) / About / Visit (or Reservations) / Press | `Restaurant` / `BarOrPub` / `CafeOrCoffeeShop` | Chef / Bartender / Owner-Chef | Press mentions · awards (Michelin, Best Bars NA, Eater 38) · neighborhood · open since · chef pedigree | Often no (menus only) — but a "what to expect" cost-tier indicator works ($ / $$ / $$$) | Yelp · Google · Resy ratings · OpenTable |
| **Hospitality — hotel / B&B** | Home / Rooms / Amenities / Visit / Reservations | `Hotel` / `BedAndBreakfast` | Innkeeper / GM / Founders | Press · awards (AAA Diamonds, Forbes) · neighborhood · year built / restored · sustainability | Yes — room rates + seasonal | Booking · TripAdvisor · Google |
| **Professional services — law** | Home / Practice Areas / Attorneys / Insights / Contact | `LegalService` / `Attorney` | Founding Partner / Managing Partner | Bar admission(s) · Super Lawyers · representative cases · pro bono record · year of bar | Usually no (consult-based) — show "consultation: $0 / hourly: $X-Y" | Avvo · Google · Martindale-Hubbell |
| **Professional services — medical** | Home / Specialties / Doctors / Patient Info / Contact | `MedicalBusiness` / `Physician` | Lead Physician / Practice Director | Board certifications · years practicing · hospital affiliations · patient testimonials with consent | No (insurance) — show "we accept most major insurance" | HealthGrades · Vitals · Google |
| **Professional services — accounting / financial** | Home / Services / Team / Insights / Contact | `AccountingService` / `FinancialService` | Managing Partner / Principal | CPA license · years · industries served · case studies | Sometimes — show packages ($ / $$ / $$$) | Google · LinkedIn endorsements · client logos |
| **Professional services — consulting / agency** | Home / Services / Work / About / Contact | `ProfessionalService` | Founder / Principal / CD | Client logos · case studies with results · awards (Webby, FWA, Awwwards) · team bios | Rarely — value-priced | Clutch · Google · client logo wall |
| **Real estate (residential)** | Home / Properties / Communities / About / Contact | `RealEstateAgent` | Realtor / Team Lead / Brokerage | Brokerage license · MLS member · years · sold $ volume · list of communities | Yes — show closed-sale price ranges | Zillow · Realtor.com · Google |
| **Real estate (commercial)** | Home / Properties / Services / About / Contact | `LocalBusiness` w/ `RealEstateAgent` sub | Principal Broker | Specialty (industrial, office, retail) · years · transaction volume · case studies | Yes — listing prices public anyway | LoopNet · CoStar · Google |
| **Retail — e-commerce** | Home / Shop / Collections / About / Customer Care | `Store` / `OnlineStore` | Founder / Maker | Founding story · materials sourcing · sustainability · returns policy clarity | Yes (every product has a price) | Trustpilot · Google · Instagram tags |
| **Retail — local store** | Home / Shop / Visit / About / Contact | `Store` (with physical location) | Owner / Buyer | Year founded · neighborhood · staff picks · sustainability | Yes for inventory | Yelp · Google · Foursquare |
| **Education — school / academy** | Home / Programs / Faculty / Admissions / Contact | `EducationalOrganization` / `School` | Head of School / Founder | Accreditation · faculty pedigrees · alumni · year founded · graduation/placement rates | Tuition page (sometimes) | Niche.com · Google · alumni testimonials |
| **Non-profit / cause** | Home / Mission / Programs / Get Involved / Donate | `NGO` / `Charity` | Executive Director / Founder | 501(c)(3) status · annual report transparency · board · year founded · impact stats | n/a — show donation tiers | Charity Navigator · GuideStar · Google |
| **Fitness / wellness** | Home / Classes (or Services) / Trainers / Visit / Contact | `HealthClub` / `Spa` / `YogaStudio` | Lead Trainer / Owner | Certifications · class types · year founded · transformation stories (with consent) | Yes — packages | Google · ClassPass · Yelp |
| **Personal brand / portfolio** | Home / Work / About / Press / Contact | `Person` (not a business) | The person | Press · clients · awards · years working · process | Rarely — let the work do the talking | LinkedIn endorsements · client testimonials |

## What the adaptation actually changes

- **Page set** — never just default to "Home / Services / Areas / About / Contact" without asking. The matrix is your starting proposal in Phase 2.
- **Schema.org** — the JSON-LD `@type` in every page's `<head>` block. Use the right one; Google's local-pack ranking depends on it.
- **Owner persona naming** — "Owner & Lead Plumber" doesn't fit a chef or a lawyer. Match the title to the industry.
- **Trust signals** — vary by industry. A plumber leads with license # and bonded-insured. A bar leads with press mentions. A law firm leads with bar admission and Super Lawyers. Don't paste plumber trust signals onto a restaurant.
- **Pricing transparency** — varies dramatically. Plumbers should show ranges; lawyers usually can't; restaurants show $$$; consultants almost never. Confirm with the client.
- **Review platforms** — Google works for everyone, but the *second* and *third* platforms vary. A restaurant cares about Yelp + Resy ratings. A trades business cares about Angi + NextDoor. A consulting firm cares about Clutch + LinkedIn. Match the platforms to the industry.
- **Photography focus** — service business shows people-doing-the-work. Restaurant shows the food + the room + the team. Real estate shows the properties. Each industry has a photographic vocabulary.

## A worked adaptation: cocktail bar

Take the "Hospitality — restaurant / bar" row and turn it into the same artifacts the trades workflow produces:

- **Phase 2 page set proposal** (Q2 in the strategy interview):
  - Default: Home / Cocktails / About / Visit / Reservations
  - Variant 1: Home / Cocktails / Bites / About / Reserve (if food is a real component)
  - Variant 2: Home / Bar Program / The Team / Press / Reserve (if the bartenders are the draw)

- **Phase 4 owner persona**:
  - Name: `[Bartender / Owner / Bar Director]`
  - Role: `Bar Director` or `Owner-Bartender`
  - Tagline: `"Behind the stick since YYYY"` or `"Pouring in [Neighborhood] since YYYY"`
  - License/auth: Liquor license # (if state requires public display) · "Established [Year]"

- **Phase 4 trust signals replacing reviews**:
  - Press mentions block replaces the Google/Angi/NextDoor review cards: "Featured in Eater · Punch · Imbibe · NY Times Cooking"
  - Awards: "James Beard Semifinalist 2024 · Best Bars America 2025"

- **Phase 4 pricing replacement**:
  - No 4-tier pricing strip. Instead a "What to expect" tier line: `Cocktails $16-22 · Reservations encouraged · Walk-ins welcome at the bar · Closed Mondays`

- **Schema**: `BarOrPub` not `Plumber`.

The skill spine — 3 distinct directions, real photography, motion idiom per version, accessibility, owner identity, sourced trust, 3+ rounds of per-version critique — is unchanged. Only the *content shape* adapts.

## Anti-pattern: defaulting to trades vocabulary

If a subagent or orchestrator copy-pastes "Service Areas" onto a hotel site, "License #" onto a chef bio, or "Emergency line" onto a wedding photographer's footer, that's a hard fail. Always cross-check the industry adapter row before writing copy.

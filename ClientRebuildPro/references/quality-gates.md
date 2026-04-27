# Quality Gates — verification commands and pass criteria

Run these gates after every iteration round. **Don't ship until all pass.**

## Gate 1 — Emoji scan (expected: 0)

```bash
cd /path/to/client-name && python3 -c "
import re, glob
emoji_pat = re.compile(r'[\U0001F300-\U0001FAFF\U0001F600-\U0001F64F\U0001F900-\U0001F9FF☀-⛿✀-➿]')
total = 0
for f in sorted(glob.glob('version-*/*.html')):
    txt = open(f, encoding='utf-8').read()
    hits = emoji_pat.findall(txt)
    if hits:
        print(f, ':', len(hits), '->', sorted(set(hits)))
        total += len(hits)
print('TOTAL:', total)
"
```

Expected output: `TOTAL: 0`

If any hits: replace each emoji with an inline SVG icon, a Unicode dingbat that's typographic (`★`, `→`, `·`), or remove entirely.

## Gate 2 — Real data scan

```bash
# Real phone present on every HTML page
for f in version-*/*.html; do
  c=$(grep -c "[10-digit phone, no formatting]" "$f")
  echo "  $f -> $c (expect: ≥2)"
done

# Real email present on every page
for f in version-*/*.html; do
  c=$(grep -c "[the real email]" "$f")
  echo "  $f -> $c (expect: ≥2)"
done

# License # present on every page
for f in version-*/*.html; do
  c=$(grep -c "[the license # like PC11200000]" "$f")
  echo "  $f -> $c (expect: ≥1)"
done
```

Expected: every page has real phone (typically 3-4 occurrences from utility bar + footer + emergency band), real email (typically 2-4 from utility bar + footer + contact aside), and license # (typically 1-2).

If any zeros: backfill the missing data. **Never substitute fabricated data** — always verify against the live site or ask the user.

## Gate 3 — Authority + trust scan

```bash
# Sourced reviews on every home page
for v in 1 2 3; do
  g=$(grep -c "via Google" "version-$v/index.html")
  a=$(grep -c "via Angi" "version-$v/index.html")
  n=$(grep -c "via NextDoor" "version-$v/index.html")
  echo "  v$v home -> Google:$g Angi:$a NextDoor:$n (expect: ≥1 each)"
done

# Owner name on About + home pages
for v in 1 2 3; do
  for p in index about; do
    c=$(grep -c "[Owner name e.g. Reid Calloway]" "version-$v/$p.html")
    echo "  v$v/$p.html -> $c"
  done
done

# Pricing strip on services pages
for v in 1 2 3; do
  c=$(grep -c "from \$" "version-$v/services.html")
  echo "  v$v services -> $c (expect: ≥1)"
done
```

## Gate 4 — Accessibility scan

```bash
# Skip-link on every page
for f in version-*/*.html; do
  c=$(grep -c "skip-link" "$f")
  echo "  $f -> $c (expect: 1)"
done

# Mobile menu with aria-expanded on every page
for f in version-*/*.html; do
  c=$(grep -c "menu-toggle" "$f")
  echo "  $f -> $c (expect: 1)"
done

# Mailto fallback on contact forms
for v in 1 2 3; do
  c=$(grep -c 'action="mailto:' "version-$v/contact.html")
  echo "  v$v contact -> $c (expect: 1)"
done

# All HTML files have <html lang>
for f in version-*/*.html; do
  c=$(grep -c '<html lang=' "$f")
  echo "  $f -> $c (expect: 1)"
done

# All <img> tags have alt
python3 -c "
import re, glob
for f in sorted(glob.glob('version-*/*.html')):
    txt = open(f, encoding='utf-8').read()
    imgs = re.findall(r'<img[^>]*>', txt)
    no_alt = [i for i in imgs if 'alt=' not in i]
    if no_alt: print(f, ':', len(no_alt), 'imgs missing alt')
"
```

## Gate 5 — Hero photography distinct per version

```bash
# Each version's home hero img path
for v in 1 2 3; do
  echo "  v$v/index.html hero:"
  python3 -c "
import re
txt = open('version-$v/index.html').read()
m = re.search(r'class=\"hero[^\"]*\"[\s\S]*?<img\s+src=\"([^\"]+)\"', txt)
print('   ', m.group(1) if m else 'NO HERO IMG FOUND')
"
done
```

Expected: three different paths. If two share the same path, fix in the version-specific HTML.

## Gate 6 — Render check (Playwright)

```bash
# Install once
pip install playwright --break-system-packages --quiet
python3 -m playwright install chromium

# Render every home + a sample inner page per version, both desktop and mobile
python3 <<'PY'
import asyncio, os
from playwright.async_api import async_playwright

PAGES = [
  ('v1_home_desk',  'version-1/index.html', 1440),
  ('v1_about_desk', 'version-1/about.html', 1440),
  ('v1_home_mob',   'version-1/index.html', 390),
  ('v2_home_desk',  'version-2/index.html', 1440),
  ('v2_services_desk','version-2/services.html', 1440),
  ('v2_home_mob',   'version-2/index.html', 390),
  ('v3_home_desk',  'version-3/index.html', 1440),
  ('v3_areas_desk', 'version-3/areas.html', 1440),
  ('v3_home_mob',   'version-3/index.html', 390),
]
ROOT = '/path/to/client-name'
OUT  = '/path/to/verify'
os.makedirs(OUT, exist_ok=True)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for name, rel, w in PAGES:
            h = 900 if w == 1440 else 844
            c = await b.new_context(viewport={'width':w,'height':h})
            pg = await c.new_page()
            try: await pg.goto('file://' + os.path.join(ROOT, rel), wait_until='networkidle', timeout=15000)
            except: await pg.goto('file://' + os.path.join(ROOT, rel), wait_until='domcontentloaded', timeout=15000)
            await pg.wait_for_timeout(900)
            await pg.screenshot(path=os.path.join(OUT, f'{name}.png'), full_page=False)
            await c.close()
            print('OK', name)
        await b.close()
asyncio.run(main())
PY
```

Then **read each screenshot** with the Read tool to visually verify. Look for:

- Layout breakage (overflow, misaligned elements, missing images)
- Mobile nav showing the hamburger button at 390px
- Mobile nav hiding the desktop nav at 390px
- Hero photo loaded and positioned correctly
- No emoji visible anywhere
- No "Tuesdays only" hours interpretation in footer
- Sourced reviews visible
- Pricing strip visible (services pages)
- Owner block visible (about pages)
- Sticky / emergency band visible

## Gate 7 — Responsive breakpoint check

Open each page at three widths via Playwright: 1440 / 1080 / 390.

Common breakpoint failures:

- Header masthead grid breaks (nav wrapping awkwardly)
- Hero `grid-template-columns` overflows
- Promise rail / values rail border math goes wrong (border-right toggling)
- Marquee strip overflowing the viewport horizontally
- Service-row figures stacking the wrong way
- Footer columns collapsing into illegible single column

## Gate 8 — README updated

The README at the project root should document:

- Three direction names + one-line description each
- Which assets used where
- Which round each polish item closed in
- Any deviations from the spec

If the README still says "v1 placeholder" after Round 3, fix it.

## What to do when a gate fails

Don't paper over it — fix the underlying issue. If Gate 4 shows a missing skip-link on `version-2/contact.html`, add it. If Gate 5 shows V1 and V3 sharing a hero image, swap one out. If Gate 6 shows mobile breakage, fix the breakpoint CSS.

## Final delivery

Once all gates pass:

1. Update the README with the verification log (each gate, count, pass/fail)
2. Take a final round of full-page screenshots for the user to inspect
3. Present the three home pages via `cowork:present_files` if available, otherwise provide `computer://` links
4. Hand off with a one-paragraph summary per version

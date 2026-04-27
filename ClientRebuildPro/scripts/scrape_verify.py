#!/usr/bin/env python3
"""
scrape_verify.py — Fetch a live website and extract the data scrapers commonly miss.

Why this exists: in the Simple Man Plumbing build the existing scrape returned
`phones: []` and `emails: []` because the site uses Webflow `tel:` / `mailto:`
CTAs that the scraper didn't catch. We discovered this by re-fetching the live
site. This script automates that re-fetch + extraction so the discovery phase
is reliable, not bespoke.

Usage:
    python3 scripts/scrape_verify.py https://www.example.com
    python3 scripts/scrape_verify.py https://www.example.com --out /path/to/out.json
    python3 scripts/scrape_verify.py https://www.example.com --diff /path/to/scraped-data.json

What it extracts:
    - All `tel:` href values (phone numbers)
    - All `mailto:` href values (emails)
    - Every `<script type="application/ld+json">` block (LocalBusiness schema, hours, etc.)
    - The first `<address>` block
    - Every social-handle URL pattern (facebook.com, instagram.com, nextdoor.com, etc.)
    - Footer copyright year
    - Every link's href + text (so you can spot license # callouts, owner pages, etc.)
"""
from __future__ import annotations
import argparse, json, re, sys, urllib.parse, urllib.request, html
from html.parser import HTMLParser
from pathlib import Path

UA = "Mozilla/5.0 (compatible; ClientSiteOverhaul/1.0; +https://anthropic.com/skills)"
TIMEOUT = 20
SOCIAL_DOMAINS = {
    "facebook.com": "facebook",
    "instagram.com": "instagram",
    "twitter.com": "twitter",
    "x.com": "x",
    "linkedin.com": "linkedin",
    "nextdoor.com": "nextdoor",
    "yelp.com": "yelp",
    "google.com/maps": "google_maps",
    "g.page": "google_business",
    "tiktok.com": "tiktok",
    "youtube.com": "youtube",
    "houzz.com": "houzz",
    "angi.com": "angi",
}

class Harvester(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tels = set()
        self.mailtos = set()
        self.jsonld_blocks = []
        self._in_jsonld = False
        self._buf = []
        self.addresses = []
        self._in_address = False
        self._addr_buf = []
        self.links = []
        self.footer_text = []
        self._in_footer = False
        self._footer_depth = 0
        self._tag_stack = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self._in_jsonld = True; self._buf = []
        if tag == "a":
            href = attrs.get("href", "")
            if href.startswith("tel:"):
                self.tels.add(href[4:].strip())
            elif href.startswith("mailto:"):
                self.mailtos.add(href[7:].split("?")[0].strip())
            else:
                self.links.append({"href": href, "rel": attrs.get("rel", "")})
        if tag == "address":
            self._in_address = True; self._addr_buf = []
        if tag == "footer" or (tag == "div" and "footer" in (attrs.get("class") or "").lower()):
            self._in_footer = True; self._footer_depth = len(self._tag_stack)
        self._tag_stack.append(tag)

    def handle_endtag(self, tag):
        if self._tag_stack and self._tag_stack[-1] == tag:
            self._tag_stack.pop()
        if tag == "script" and self._in_jsonld:
            self._in_jsonld = False
            try:
                self.jsonld_blocks.append(json.loads("".join(self._buf)))
            except json.JSONDecodeError:
                self.jsonld_blocks.append({"_raw": "".join(self._buf)[:300] + "...", "_parse_error": True})
        if tag == "address" and self._in_address:
            self._in_address = False
            self.addresses.append(" ".join("".join(self._addr_buf).split()))
        if self._in_footer and len(self._tag_stack) <= self._footer_depth:
            self._in_footer = False

    def handle_data(self, data):
        if self._in_jsonld: self._buf.append(data)
        if self._in_address: self._addr_buf.append(data)
        if self._in_footer: self.footer_text.append(data)

    def link_text_for(self, href: str) -> str | None:
        # Captured separately if needed — placeholder for symmetry
        return None


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,*/*"})
    with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
        body = r.read()
    enc = r.headers.get_content_charset() or "utf-8"
    return body.decode(enc, errors="replace")


def extract_socials(links):
    found = {}
    for l in links:
        href = l.get("href", "")
        for domain, key in SOCIAL_DOMAINS.items():
            if domain in href and key not in found:
                found[key] = href
    return found


def extract_license_hints(text):
    """Look for license-number-like patterns in any text."""
    patterns = [
        r"License\s*#?\s*([A-Z]{1,4}[-\s]?\d{4,12})",
        r"Lic\.\s*#?\s*([A-Z]{1,4}[-\s]?\d{4,12})",
        r"\b([A-Z]{2,4}\s?\d{6,10})\b",
        r"Bar\s*#?\s*([\d-]{4,12})",
        r"License\s+No\.\s*([\w-]{4,20})",
    ]
    hits = []
    for p in patterns:
        for m in re.finditer(p, text, re.I):
            hits.append(m.group(0).strip())
    seen, out = set(), []
    for h in hits:
        if h not in seen:
            seen.add(h); out.append(h)
    return out[:8]


def normalize_phone(p: str) -> str:
    """Take any tel: value and produce digits-only + a display form."""
    digits = re.sub(r"[^\d]", "", p)
    if len(digits) == 11 and digits.startswith("1"):
        digits = digits[1:]
    if len(digits) == 10:
        return digits, f"({digits[0:3]}) {digits[3:6]}-{digits[6:10]}"
    return digits, p


def report(url: str, html_text: str, diff_path: str | None = None) -> dict:
    h = Harvester()
    h.feed(html_text)

    phones_norm = [normalize_phone(p) for p in h.tels]
    socials = extract_socials(h.links)
    license_hints = extract_license_hints(html_text)
    title_match = re.search(r"<title>(.*?)</title>", html_text, re.I | re.S)
    desc_match = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', html_text, re.I)
    h1_matches = re.findall(r"<h1[^>]*>(.*?)</h1>", html_text, re.I | re.S)
    h1s = [re.sub(r"<[^>]+>", "", html.unescape(h1_)).strip() for h1_ in h1_matches]
    copyright_year = None
    cm = re.search(r"©|Copyright|\(c\)", html_text, re.I)
    if cm:
        ym = re.search(r"\b(19|20)\d{2}\b", html_text[cm.start():cm.start() + 200])
        if ym: copyright_year = ym.group(0)

    payload = {
        "url": url,
        "title": (title_match.group(1).strip() if title_match else None),
        "meta_description": (desc_match.group(1).strip() if desc_match else None),
        "h1": h1s,
        "phones": [{"raw": p, "digits": d, "display": disp} for p, (d, disp) in zip(h.tels, phones_norm)],
        "emails": sorted(h.mailtos),
        "addresses": h.addresses,
        "jsonld": h.jsonld_blocks,
        "socials": socials,
        "license_hints": license_hints,
        "copyright_year": copyright_year,
    }

    if diff_path:
        try:
            old = json.loads(Path(diff_path).read_text())
            old_phones = old.get("brand", {}).get("phones", []) or []
            old_emails = old.get("brand", {}).get("emails", []) or []
            payload["diff"] = {
                "phones_in_live_not_scrape": [p for p in payload["phones"] if p["digits"] not in [re.sub(r"[^\d]", "", op) for op in old_phones]],
                "emails_in_live_not_scrape": [e for e in payload["emails"] if e not in old_emails],
                "scrape_path": diff_path,
            }
        except Exception as e:
            payload["diff"] = {"error": str(e)}

    return payload


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("url", help="Live site URL to fetch and parse")
    ap.add_argument("--out", help="Write JSON report to this path; otherwise prints to stdout")
    ap.add_argument("--diff", help="Path to existing scraped-data.json to compare against")
    args = ap.parse_args()

    try:
        body = fetch(args.url)
    except Exception as e:
        sys.stderr.write(f"Failed to fetch {args.url}: {e}\n"); sys.exit(2)

    rep = report(args.url, body, args.diff)

    if args.out:
        Path(args.out).write_text(json.dumps(rep, indent=2, ensure_ascii=False))
        print(f"Wrote report to {args.out}", file=sys.stderr)
        # Print human-readable summary too
        print()
        print(f"  URL:       {rep['url']}")
        print(f"  Title:     {rep['title']}")
        print(f"  Phones:    {[p['display'] for p in rep['phones']]}")
        print(f"  Emails:    {rep['emails']}")
        print(f"  Addresses: {rep['addresses']}")
        print(f"  JSON-LD blocks: {len(rep['jsonld'])}")
        print(f"  Socials:   {list(rep['socials'].keys())}")
        if rep['license_hints']:
            print(f"  License candidates: {rep['license_hints']}")
        if 'diff' in rep:
            print(f"  Phones in live not in scrape: {[p['display'] for p in rep['diff'].get('phones_in_live_not_scrape', [])]}")
            print(f"  Emails in live not in scrape: {rep['diff'].get('emails_in_live_not_scrape', [])}")
    else:
        print(json.dumps(rep, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()

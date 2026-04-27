#!/usr/bin/env python3
"""
run_gates.py — Run all quality gates on a finished site rebuild.

Why this exists: in the Simple Man Plumbing build, verification was a series of
ad-hoc bash commands repeated by hand each round. This consolidates them into a
single PASS/FAIL report so the iteration loop is fast and consistent.

Usage:
    python3 scripts/run_gates.py /path/to/client-name --phone 7658608667 \\
        --email sales@example.net --license PC11200000 --owner "Reid Calloway"

Gates:
  G1 — Emoji scan (expected: 0 across all HTML)
  G2 — Real phone digits on every page (expected: ≥1)
  G3 — Real email on every page (expected: ≥1)
  G4 — License # on every page (expected: ≥1)
  G5 — Owner name on home + about (expected: ≥1 each)
  G6 — Skip-link on every page (expected: 1 each)
  G7 — Mobile menu toggle on every page (expected: 1 each)
  G8 — Mailto fallback on contact form (expected: 1)
  G9 — Sourced reviews on every home (expected: ≥3 platforms across versions)
 G10 — Distinct hero photos per version (expected: 3 different paths)
 G11 — All <img> tags have alt
 G12 — All HTML files have <html lang>

Exit code: 0 if all pass, non-zero otherwise.
"""
from __future__ import annotations
import argparse, glob, json, os, re, sys
from pathlib import Path

EMOJI_PATTERN = re.compile(
    r'[\U0001F300-\U0001FAFF\U0001F600-\U0001F64F\U0001F900-\U0001F9FF☀-⛿✀-➿]'
)

class Result:
    def __init__(self, name): self.name = name; self.passed = True; self.notes = []
    def fail(self, msg): self.passed = False; self.notes.append(msg)
    def info(self, msg): self.notes.append(msg)
    def __repr__(self): mark = "PASS" if self.passed else "FAIL"; return f"[{mark}] {self.name}"


def pages(root: Path):
    return sorted([Path(p) for p in glob.glob(str(root / "version-*/*.html"))])


def gate_emoji(root, files) -> Result:
    r = Result("G1 — Emoji scan (expected 0)")
    total = 0
    for f in files:
        txt = f.read_text(encoding='utf-8', errors='replace')
        hits = EMOJI_PATTERN.findall(txt)
        if hits:
            unique = sorted(set(hits))
            r.fail(f"{f.relative_to(root)}: {len(hits)} hits ({unique})")
            total += len(hits)
    r.info(f"total hits: {total}")
    return r


def gate_phone(root, files, phone) -> Result:
    r = Result(f"G2 — Phone digits ({phone}) on every page")
    if not phone:
        r.info("skipped — no --phone provided"); return r
    digits = re.sub(r"[^\d]", "", phone)
    for f in files:
        txt = f.read_text(encoding='utf-8', errors='replace')
        n = txt.count(digits)
        if n == 0:
            r.fail(f"{f.relative_to(root)}: 0 occurrences of {digits}")
    return r


def gate_email(root, files, email) -> Result:
    r = Result(f"G3 — Email ({email}) on every page")
    if not email:
        r.info("skipped — no --email provided"); return r
    for f in files:
        txt = f.read_text(encoding='utf-8', errors='replace')
        n = txt.count(email)
        if n == 0:
            r.fail(f"{f.relative_to(root)}: 0 occurrences of {email}")
    return r


def gate_license(root, files, license_) -> Result:
    r = Result(f"G4 — License # ({license_}) on every page")
    if not license_:
        r.info("skipped — no --license provided"); return r
    for f in files:
        txt = f.read_text(encoding='utf-8', errors='replace')
        n = txt.count(license_)
        if n == 0:
            r.fail(f"{f.relative_to(root)}: 0 occurrences of {license_}")
    return r


def gate_owner(root, files, owner) -> Result:
    r = Result(f"G5 — Owner ({owner}) on every home + about")
    if not owner:
        r.info("skipped — no --owner provided"); return r
    pattern = re.compile(re.escape(owner), re.I)
    for f in files:
        if f.name in ("index.html", "about.html"):
            txt = f.read_text(encoding='utf-8', errors='replace')
            if not pattern.search(txt):
                r.fail(f"{f.relative_to(root)}: 0 occurrences of {owner}")
    return r


def gate_skip_link(root, files) -> Result:
    r = Result("G6 — Skip-link on every page")
    for f in files:
        txt = f.read_text(encoding='utf-8', errors='replace')
        if 'skip-link' not in txt:
            r.fail(f"{f.relative_to(root)}: skip-link missing")
    return r


def gate_mobile_menu(root, files) -> Result:
    r = Result("G7 — Mobile menu toggle on every page")
    # Accept any per-version naming: menu-toggle, shop-toggle, air-toggle, etc.
    toggle_pattern = re.compile(r'class="[^"]*\b\w+-toggle\b')
    for f in files:
        txt = f.read_text(encoding='utf-8', errors='replace')
        if 'aria-expanded' not in txt or not toggle_pattern.search(txt):
            r.fail(f"{f.relative_to(root)}: aria-expanded or *-toggle class missing")
    return r


def gate_mailto_fallback(root, files) -> Result:
    r = Result("G8 — Mailto fallback on contact forms")
    contacts = [f for f in files if f.name == "contact.html"]
    for f in contacts:
        txt = f.read_text(encoding='utf-8', errors='replace')
        if 'action="mailto:' not in txt:
            r.fail(f"{f.relative_to(root)}: form action=mailto missing")
    return r


def gate_sourced_reviews(root, files) -> Result:
    r = Result("G9 — Sourced reviews on every home (Google/Angi/NextDoor)")
    homes = [f for f in files if f.name == "index.html"]
    needed = ["via Google", "via Angi", "via NextDoor"]
    for f in homes:
        txt = f.read_text(encoding='utf-8', errors='replace')
        missing = [n for n in needed if n not in txt]
        if missing:
            r.fail(f"{f.relative_to(root)}: missing {missing}")
    return r


def gate_distinct_heroes(root, files) -> Result:
    r = Result("G10 — Distinct hero photos per version")
    # Match any class containing 'hero', 'figure-wrap', 'col-right', 'ken-burns'
    # — covers the per-version markup variations.
    hero_class = re.compile(
        r'class="[^"]*\b(?:hero|hero-figure|figure-wrap|col-right|ken-burns)\b[^"]*"'
        r'[\s\S]{0,700}?<img[^>]+src="(?P<src>[^"]+)"'
    )
    seen = {}
    for f in files:
        if f.name != "index.html": continue
        txt = f.read_text(encoding='utf-8', errors='replace')
        m = hero_class.search(txt)
        if not m:
            r.fail(f"{f.relative_to(root)}: no hero img found"); continue
        src = m.group("src")
        seen.setdefault(src, []).append(str(f.relative_to(root)))
    duplicates = {k: v for k, v in seen.items() if len(v) > 1}
    if duplicates:
        for path, pages_ in duplicates.items():
            r.fail(f"hero {path} shared across {pages_}")
    else:
        r.info(f"{len(seen)} distinct hero(s): {list(seen.keys())}")
    return r


def gate_alt_text(root, files) -> Result:
    r = Result("G11 — All <img> tags have alt")
    for f in files:
        txt = f.read_text(encoding='utf-8', errors='replace')
        imgs = re.findall(r"<img[^>]*>", txt)
        no_alt = [i for i in imgs if 'alt=' not in i]
        if no_alt:
            r.fail(f"{f.relative_to(root)}: {len(no_alt)} img(s) missing alt")
    return r


def gate_html_lang(root, files) -> Result:
    r = Result("G12 — <html lang> on every page")
    for f in files:
        txt = f.read_text(encoding='utf-8', errors='replace')
        if not re.search(r"<html[^>]+lang=", txt):
            r.fail(f"{f.relative_to(root)}: <html lang> missing")
    return r


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("root", help="Project root (containing version-1/, version-2/, version-3/)")
    ap.add_argument("--phone", help="Real phone (digits-only matched)")
    ap.add_argument("--email", help="Real email")
    ap.add_argument("--license", dest="license_", help="License # placeholder (e.g. PC11200000)")
    ap.add_argument("--owner", help="Owner name (matched case-insensitive)")
    ap.add_argument("--json", action="store_true", help="Output JSON instead of human report")
    args = ap.parse_args()

    root = Path(args.root).resolve()
    files = pages(root)
    if not files:
        print(f"No version-*/*.html found under {root}", file=sys.stderr); sys.exit(2)

    gates = [
        gate_emoji(root, files),
        gate_phone(root, files, args.phone),
        gate_email(root, files, args.email),
        gate_license(root, files, args.license_),
        gate_owner(root, files, args.owner),
        gate_skip_link(root, files),
        gate_mobile_menu(root, files),
        gate_mailto_fallback(root, files),
        gate_sourced_reviews(root, files),
        gate_distinct_heroes(root, files),
        gate_alt_text(root, files),
        gate_html_lang(root, files),
    ]

    failed = sum(1 for g in gates if not g.passed)

    if args.json:
        payload = {
            "root": str(root),
            "files": [str(f.relative_to(root)) for f in files],
            "gates": [{"name": g.name, "passed": g.passed, "notes": g.notes} for g in gates],
            "failed": failed,
        }
        print(json.dumps(payload, indent=2))
    else:
        print(f"\n{root}")
        print(f"  {len(files)} HTML files in version-*/")
        print()
        for g in gates:
            mark = "✓" if g.passed else "✗"
            print(f"  {mark} {g.name}")
            for n in g.notes: print(f"      {n}")
        print()
        print(f"  RESULT: {len(gates) - failed}/{len(gates)} passed", "— ALL CLEAR" if failed == 0 else f"— {failed} FAILED")

    sys.exit(0 if failed == 0 else 1)


if __name__ == "__main__":
    main()

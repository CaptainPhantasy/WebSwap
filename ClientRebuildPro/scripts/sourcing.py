#!/usr/bin/env python3
"""
sourcing.py — Curate an Unsplash-based photography library for a site rebuild.

Why this exists: in the Simple Man Plumbing build I curated 18 photos by
manually scraping Unsplash search pages, downloading by guess, then reading each
image to validate. This automates the curation loop. You provide a categories
manifest; the script searches Unsplash, downloads candidates, validates them as
JPEGs, and writes a manifest you can review before committing the final picks.

Usage:
    python3 scripts/sourcing.py /path/to/output-assets-folder \\
        --categories scripts/sourcing-categories.example.json

The categories file is a JSON array of search specs:
    [
      {"slug": "hero-editorial",  "query": "copper kitchen faucet", "candidates": 4},
      {"slug": "hero-workshop",   "query": "industrial pipe fitting", "candidates": 4},
      {"slug": "hero-premium",    "query": "marble luxury bathroom", "candidates": 4},
      {"slug": "owner-portrait",  "query": "tradesman portrait",    "candidates": 4},
      {"slug": "before-bath",     "query": "outdated bathroom",     "candidates": 3},
      {"slug": "after-bath",      "query": "modern bathroom",       "candidates": 3},
      {"slug": "indy-area",       "query": "Indianapolis monument", "candidates": 3}
    ]

For each category, the script downloads the requested number of candidates as
`<slug>-A.jpg`, `<slug>-B.jpg`, etc. After running, **read each candidate image**
in the agent loop and pick the best per slug — Unsplash search returns
visually-similar but semantically-wrong results often.
"""
from __future__ import annotations
import argparse, json, re, sys, urllib.parse, urllib.request
from pathlib import Path

UA = "Mozilla/5.0 (compatible; ClientSiteOverhaul/1.0)"
TIMEOUT = 20

def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
        return r.read()


def search_unsplash_ids(query: str, limit: int = 12) -> list[str]:
    """Scrape an Unsplash search page and extract candidate photo IDs."""
    q = urllib.parse.quote(query)
    url = f"https://unsplash.com/s/photos/{q}"
    html = fetch(url).decode("utf-8", errors="replace")
    ids = re.findall(r"photo-[0-9a-f]{13}-[0-9a-f]{12}", html)
    seen, out = set(), []
    for i in ids:
        if i not in seen:
            seen.add(i); out.append(i)
        if len(out) >= limit: break
    return out


def download_candidate(photo_id: str, dest: Path, w: int = 1600) -> dict:
    url = f"https://images.unsplash.com/{photo_id}?w={w}&q=80&auto=format&fit=crop"
    try:
        body = fetch(url)
    except Exception as e:
        return {"id": photo_id, "url": url, "ok": False, "error": str(e)}
    if not body[:3] in (b"\xff\xd8\xff",):
        return {"id": photo_id, "url": url, "ok": False, "error": f"not a JPEG ({len(body)} bytes)"}
    dest.write_bytes(body)
    return {"id": photo_id, "url": url, "ok": True, "size": len(body), "path": str(dest)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out_dir", help="Folder to save candidate images into")
    ap.add_argument("--categories", required=True, help="Path to categories JSON")
    args = ap.parse_args()

    out = Path(args.out_dir); out.mkdir(parents=True, exist_ok=True)
    cats = json.loads(Path(args.categories).read_text())

    manifest = []
    for cat in cats:
        slug = cat["slug"]
        query = cat["query"]
        n = int(cat.get("candidates", 4))
        sys.stderr.write(f"\n=== {slug}  ({query}, {n} candidates) ===\n")
        ids = search_unsplash_ids(query, limit=n * 2)
        if not ids:
            sys.stderr.write(f"   no candidates found\n"); continue
        results = []
        letter = "A"
        for pid in ids[:n]:
            dest = out / f"{slug}-{letter}.jpg"
            r = download_candidate(pid, dest)
            results.append(r)
            sys.stderr.write(f"   {letter}: {pid}  {'OK' if r['ok'] else r.get('error')}\n")
            letter = chr(ord(letter) + 1)
        manifest.append({"slug": slug, "query": query, "results": results})

    manifest_path = out / "_manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2))
    sys.stderr.write(f"\nWrote manifest to {manifest_path}\n")
    sys.stderr.write("\nNEXT STEP: read each candidate image in the agent loop, pick the best per slug,\n")
    sys.stderr.write("and rename the chosen file to its final name (e.g. hero-editorial-A.jpg → hero-editorial.jpg).\n")
    sys.stderr.write("Discard the rest. The manifest is a record of what you considered.\n")


if __name__ == "__main__":
    main()

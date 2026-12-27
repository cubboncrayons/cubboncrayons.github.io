#!/usr/bin/env python3
"""Stage only public Cubbon Crayons assets for the no-index Cloudflare preview."""
import argparse
import shutil
import subprocess
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
EXCLUDED = {"responsive-reading-review.html", "responsive-review.html",
            "voice-preview.html", "voice-preview.css"}
ASSET_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".svg", ".gif", ".avif",
                    ".js", ".css", ".woff", ".woff2", ".ttf", ".mp3",
                    ".ogg", ".wav", ".m4a", ".mp4", ".webm", ".txt", ".ico"}
TOP_EXTENSIONS = {".html", ".css", ".js", ".xml"}

def public_file(name):
    p = PurePosixPath(name)
    if name in EXCLUDED or not p.parts:
        return False
    if len(p.parts) == 1:
        return p.suffix.lower() in TOP_EXTENSIONS or name == "robots.txt"
    if p.parts[0] == "parent-corner":
        return p.suffix.lower() == ".html"
    return (p.parts[0] == "assets" and not name.startswith("assets/audio/source/")
            and p.suffix.lower() in ASSET_EXTENSIONS)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    output = args.output.resolve()
    if output == ROOT or ROOT in output.parents:
        raise SystemExit("Output must be outside the repository")
    if output.exists():
        raise SystemExit("Output must be a fresh directory")
    output.mkdir(parents=True)
    names = subprocess.check_output(["git", "-C", str(ROOT), "ls-files", "-z"]).decode().split("\0")
    selected = []
    for name in names:
        if not name or not public_file(name):
            continue
        src = ROOT / name
        if src.is_symlink() or not src.is_file():
            raise SystemExit(f"Unexpected file: {name}")
        if src.stat().st_size > 25 * 1024 * 1024:
            raise SystemExit(f"File exceeds Cloudflare Pages limit: {name}")
        target = output / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, target)
        selected.append(name)
    if "index.html" not in selected:
        raise SystemExit("Missing index.html")
    if len(selected) + 1 > 20_000:
        raise SystemExit("Exceeds Cloudflare Pages free plan file count")
    (output / "_headers").write_text("/*\n  X-Robots-Tag: noindex, nofollow\n", encoding="utf-8")
    print(f"Prepared {len(selected) + 1} public files ({sum((output / n).stat().st_size for n in selected):,} bytes), no paid PDFs")

if __name__ == "__main__":
    main()

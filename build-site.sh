#!/usr/bin/env bash
# Builds the public Cloudflare Pages output in dist/ from the site files only.
# Internal notes (docs/), backups (_backup/), page sources (_src/, _templates/), tools (_tools/)
# and Markdown/text manifests are deliberately left out.
# Cloudflare Pages settings: Build command `bash build-site.sh`, Build output directory `dist`.
# videos/hero.mp4 (31 MB) stays out because Cloudflare Pages has a 25 MiB per-file limit;
# the desktop hero loads it from the GitHub Pages copy, exactly as before.
set -euo pipefail
rm -rf dist
mkdir dist
tar -cf - --exclude='./videos/hero.mp4' \
  ./*.html ./css ./js ./images ./journal ./videos ./_headers ./_redirects ./robots.txt ./sitemap.xml \
  | tar -xf - -C dist
echo "dist/ ready: $(find dist -type f | wc -l) files"

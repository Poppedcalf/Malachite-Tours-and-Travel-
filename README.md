# Malachite Travel & Tours website

Static multi-page website. Live (Cloudflare Pages): https://malachite-travel-and-tours.pages.dev/
Original GitHub Pages copy: https://poppedcalf.github.io/Malachite-Tours-and-Travel-/ (also hosts the desktop hero video).

## Pages
`index.html` (Home), `destinations.html`, `packages.html`, `social-responsibility.html`, `about.html`, `plan.html` (Plan Your Trip and contact), `credentials.html`, `cancellation-policy.html` (Cancellation & Refund Policy, linked in the footer), `journal.html`, `404.html`. `trips.html` redirects to `packages.html`.

## Folders
- `css/style.css`: all styling (brand colours and fonts are variables at the top)
- `js/data.js`: contact settings, packages, prices, team, FAQ, galleries (edit here)
- `js/app.js`: behaviour shared by every page
- `images/`, `videos/`: media (see `docs/ASSETS.md` and `docs/ASSET-INVENTORY.md`)
- `docs/`: guides, asset inventory and the list of information still needed
- `_src/`, `_tools/`, `_templates/`, `_backup/`: source pages, the build script, the article template and backups of earlier versions

## Editing pages
Page content lives in `_src/pages/`; the shared header, footer and dialogs live in `_src/partials/`. After editing, run `python3 _tools/build.py` to regenerate the pages in the project root. Open the site locally with `python3 -m http.server 8000`.

## Deploying to Cloudflare Pages
Build command: `rm -rf dist && mkdir dist && tar --exclude=./dist --exclude=./.git --exclude=./videos/hero.mp4 -cf - . | tar -xf - -C dist`
Output directory: `dist`. The 31 MB `videos/hero.mp4` stays in the repository (the desktop hero loads it from the GitHub Pages address) but must stay out of the Cloudflare output, which has a 25 MiB per-file limit.

**Do not edit the hero video block** (the `<video>` element and its script) in `_src/pages/index.html` or `js/app.js` without a separate task. Only the hero's three text strings were re-worded in the refinement round.

Read `docs/SEARCH-AND-GROWTH-PLAN.md` and `docs/ROUND11-SEO-PERFORMANCE.md` first (search, speed and next steps), then `docs/ROUND10-NOTES.md` and `docs/ROUND9-NOTES.md` (latest content rounds). Round 8 (`docs/ROUND8-REDESIGN.md`) was not adopted.

## Deployment hygiene (28 November 2026)
- Branches (1 December 2026): `main` is the confirmed version and Cloudflare Pages' production branch. `version-1` (formerly `Multi-page`) holds Version 1 and is kept identical to `main` until Version 1 is complete. `development` is for experiments and improvements; changes there reach `main` only when Malachite approves them.
- The GitHub Pages copy that hosts the desktop hero video was set up on `Multi-page`; after the rename it should publish from `version-1` (check Settings > Pages, or point it at `main`).
- Photos not on the site are kept in `_library/photos` (see `_library/README.md`); that folder is never published.
- Internal files (`docs/`, `_backup/`, `_src/`, `_tools/`, `_templates/`, Markdown and text manifests) were being published with the site. `build-site.sh` builds `dist/` from the public site files only. To use it, change the Cloudflare Pages build command to `bash build-site.sh` (output directory `dist`).
- Until then, `_redirects` sends requests for those paths to the home page on Cloudflare Pages. GitHub Pages ignores `_redirects`, so the GitHub Pages copy still exposes them while the repository is public; making the repository private (and moving the hero video) needs the owner's and Malachite's decision.

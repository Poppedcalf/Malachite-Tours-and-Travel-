# Replacing photos and video

To change a photo, save the new picture under a **new file name** and change the page (or `js/data.js`) to use it. Do not save a different picture over an existing file name: browsers and Cloudflare keep images for 30 days (see `_headers`), so people who have already visited would keep seeing the old picture for up to a month (this happened with Champion's portrait, December 2026). Saving the same picture again, for example re-compressed, is fine. Alt text (what screen readers and search engines read) and captions are in the page files in `_src/pages/` and in `js/data.js`. Update them when a photo changes.

## Hero (top of the homepage)

| What | File | Notes |
|---|---|---|
| Hero video | `videos/hero.mp4` | Silent loop, 10 to 15 seconds, H.264 MP4, 1280x720 or 1920x1080, under 5 MB, no watermark or black bars. |
| Hero video for phones | `videos/hero-phone-hq.mp4` | The same footage as the main video, cropped to a tall 608x1080 frame for phones, near-lossless (about 19 MB). Re-make it whenever the main video changes, and give it a new file name so browsers fetch the new one. |
| Hero still image | `images/hero-falls-flood-640/960/1200/1920.jpg` (computers and landscape tablets) and `images/hero-falls-flood-tall-640/960.jpg` (phones and portrait tablets) | Shown first, and for visitors with reduced-motion or data-saver on. Since 5 December 2026: Victoria Falls in full flood under a blue sky. To replace it: make both sets from one photo (the wide set from the whole photo, at least 1920 px wide; the tall set a crop about 0.64 wide to 1 high, with the main subject in the middle and some sky or trees at the top, where the headline sits on phones), give the files a new name (images are cached for 30 days), and change the names in the `<picture>` and in the `preload` line at the top of `_src/pages/index.html`. |

Prepare footage with ffmpeg (free):

    ffmpeg -i source.mp4 -t 14 -an -vf "scale=1280:-2,fps=25" -c:v libx264 -crf 26 -preset slow -movflags +faststart videos/hero.mp4
    ffmpeg -i videos/hero.mp4 -an -vf "crop=608:1080:(iw-608)/2:0" -c:v libx264 -preset slower -crf 18 -profile:v high -pix_fmt yuv420p -movflags +faststart videos/hero-phone-hq.mp4

## Photos

New photos come in three sizes: `name-640.jpg`, `name-1200.jpg` and `name-1920.jpg`. Existing photos are a single file, `name.jpg`. To add a new photo:

1. Make the sizes (640, 1200 and 1920 px wide, JPEG quality about 72) and put them in `images/`.
2. Run `python3 _tools/build.py`. It updates the photo list inside `js/data.js` automatically.
3. Use it in a page with `{{photo name|Description for screen readers|sizes|class|eager}}` in `_src/pages/*.html`, or add it to a gallery in `js/data.js` (`GAL`).

See `ASSET-INVENTORY.md` for what each current photo is and where it is used.

## Galleries
Galleries are lists in `js/data.js` (`GAL`): `[file name without .jpg, description, caption]`. The homepage gallery should have 12 photos (photos 1 and 6 show large, 4 and 10 wide). Destination galleries use 3 or 6 photos.

## Web Design page (screenshots of this website)
| What | File | Notes |
|---|---|---|
| Computer screenshot (page hero and the package card on Packages) | `images/webdesign-our-work-home-640/960/1200.jpg` | The homepage at 1440x900, taken 5 December 2026 (with the sunset hero still). |
| Phone screenshot (page hero) | `images/webdesign-our-work-filming-phone.jpg` | The Filming page on a 390px phone, 480 px wide. |

They are real screenshots of this site, used as "our work". If the site changes a lot (for example the homepage hero), take new ones and save them under new file names.


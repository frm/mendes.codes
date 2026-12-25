# Work in progress

Nothing in this folder is part of the live site. The site itself is on `main`, and this branch has the same site code.
Vercel only deploys `main`, so pushing here changes nothing on mendes.codes.

## prototype/

The design prototype: one page, `index.html`, with every section of the site in it. The photography page is only here so far.

    cd wip/prototype && python3 -m http.server 8123

Then open http://localhost:8123/#photography. Fonts and the terminal player load from a CDN.

## photography/

The source for the photography page.

- `photos.json`: the photos in order, with title, size, layout (`full`, `alone` or in a row) and camera settings.
- `base.html`: the prototype just before the page was added.
- `build.py`: puts the page into `base.html` and writes `../prototype/index.html`. The layout, the viewer and the
  effect that makes photos soak in like prints are all in this file. Changes made straight to the prototype are
  overwritten when it runs.
- `make.py`: makes the 480, 800 and 1280 px AVIF files. It needs originals in `raw/<number>.jpg`, which aren't included.

**The 20 photos are stand-ins** from github.com/yavuzceliker/sample-images. Their titles and camera settings are made up.
Replace them all before this goes live.

Still to do on the real site:

- a photo collection in the CMS: order, layout, title, alt text
- sizes made on upload, with the location removed from every file, and camera settings read from the photo
- uploads over 4 MB, which means sending them straight to Vercel Blob from the browser
- the page at `/photography`, "Photos" in the menu, and the link from About
- final wording for the intro, which is a draft

## banners/

X headers, 1500 × 500, drawn with the site's own ink simulation. The four PNGs are the finished ones, without red.

- `ban.html`: the ink on its own, set up to be stirred by a script.
- `candidates.py`: six quick versions to choose from.
- `render.py <number>`: one of them in full detail. Banner 1 is number 3, and banner 2 is number 5.
- `make.py`: rebuilds `ban.html` from the prototype, with the red back in. To take it out, change `dd.z>.01` to `dd.z>9.`

## checks/

Browser scripts used to test the site: playing each game through, the CMS from first login to deleting a post, the sunset
theme, code on phones, scrollbars, and the photo viewer. They're rough. Most expect the site at localhost:3000, the last
one expects the prototype at localhost:8123, and they write screenshots to `/tmp`. They need Python with Playwright, Pillow
and numpy. Run the CMS ones only against a throwaway database, because they create and delete content.

## earlier/

`motion-studies.html`: the first background ideas. The site went with the ink instead.

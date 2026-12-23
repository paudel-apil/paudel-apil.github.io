# paudel-apil.github.io

My portfolio: three see-through 3D devices you can press, play and take apart.

It is a plain static site. There is nothing to install and no build step.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Change the content

Everything is in `index.html`:

- **Projects, tools and colours:** the block marked "edit this block to change the site". A project's name, icon and text also appear on its key, on the handheld's screen and on its tape.
- **About and contact:** the sections with those ids.
- **Fonts:** `--display` (titles and keys) and `--text` (reading text) at the top of the styles, plus the Google Fonts link above them. The devices use the same two.

The devices are built for exactly six projects.

## Files

| Path | What it does |
|---|---|
| `index.html` | Content, styles and page logic |
| `js/kit.js` | Shared 3D parts, plastics and sound |
| `js/keypad.js`, `js/handheld.js`, `js/tape.js` | One device each |
| `js/stage.js` | Camera, scrolling, pointer and keyboard |
| `vendor/three.min.js` | three.js 0.160.0 (MIT) |
| `preview.png` | Picture shown when the link is shared |

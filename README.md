# Shishukoli Reunion Card Generator

A simple web tool for creating a personalised photo card for the **2nd Reunion 2027** of Shishukoli Model Secondary School (শিশুকলি মডেল মাধ্যমিক বিদ্যালয়).

Upload your photo, set your name and batch, and download the finished card. Everything runs in the browser. No photo or data is sent to or stored on any server.

<a href="https://sumujnibeen.github.io/SMHS-Reunion-Photocard/">**Live site :**</a> `https://sumujnibeen.github.io/SMHS-Reunion-Photocard`

## Features

- Upload or change your photo
- Zoom in/out (slider, buttons, mouse wheel, or two-finger pinch)
- Move the photo by dragging or with the arrow buttons
- The photo is placed behind the card frame and tilts with it
- Name in Bangla or English, curved to match the frame
- Batch shown in a rounded blue box
- Default text: `Your Name` / `Batch - 0000`
- Tap the name or batch on the card to jump to its input
- Fonts: Anek Bangla for Bangla text, Russo One for English text
- Download as a high-quality PNG (2048 × 2048)

## Project structure

```
├── index.html
├── style.css
├── script.js
└── image/
    └── card.png      # transparent-window card frame (2048 × 2048)
```

## Run locally

Open the project through a web server rather than double-clicking `index.html`. Opening it as a plain file stops the browser from exporting the finished image.

```bash
# any one of these
python3 -m http.server 8000
npx serve
```

Then visit `http://localhost:8000`.

## Deploy on GitHub Pages

1. Push all files, including the `image/` folder, to the repository.
2. Go to **Settings → Pages**.
3. Set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, then save.
4. The site will be live at `https://<username>.github.io/<repo-name>/`.

## Customisation

All settings are at the top of `script.js` and inside the draw functions:

| What | Where |
|---|---|
| Photo window position, size and tilt | `WIN` object |
| Name font size and maximum width | `fitSize(text, 122, 960)` in `drawName` |
| Batch font size and maximum width | `fitSize(text, 76, 620)` in `drawBatch` |
| Batch box colour | `ctx.fillStyle = '#0d47a1'` in `drawBatch` |
| Distance of name/batch from the frame | `anchor(175)` and `anchor(315)` |

To use a different card design, replace `image/card.png` with a 2048 × 2048 PNG whose photo area is transparent, then adjust the `WIN` values to match the new frame.

## Tech

HTML, CSS and vanilla JavaScript with the Canvas API. Fonts are loaded from Google Fonts, so an internet connection is needed.

## Credit

Made by [Shafiul Mujnibeen](https://sumujnibeen.github.io/s.mujnibeen/), Batch 2020.

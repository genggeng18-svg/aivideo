# Keichan AI

A responsive, dark-mode AI video editing platform starter with a regal emerald-green visual identity.

## What's included

This v2 refinement improves sidebar contrast, logo sizing, spacing, button styling, and body-text readability. The logo asset is trimmed to remove excess transparent canvas.

- Dedicated **Home** landing page.
- Separate **Video Editor**, **My Media**, **AI Studio**, and **Brand Kit** sections.
- Larger, more readable typography and responsive layouts.
- Logo asset referenced consistently from `assets/keichan-ai-logo.png`.
- Local video import, drag-and-drop, browser preview, playback, aspect-ratio preview, color adjustments, and text overlays.
- Session-only media library for imported videos and images.
- AI Studio creative brief builder (front-end concept only).

## Run locally

Open `index.html` in a modern browser. No build step or package installation is needed.

## Publish to GitHub Pages

1. Upload the **contents** of this folder to the root of your `aivideo` repository.
2. Make sure the repository has this structure:

   ```text
   aivideo/
   ├── assets/
   │   └── keichan-ai-logo.png
   ├── index.html
   ├── styles.css
   ├── app.js
   └── README.md
   ```

3. Commit the changes to the `main` branch.
4. In **Settings → Pages**, choose **Deploy from a branch**, `main`, and `/(root)`.
5. Wait for the GitHub Pages deployment to finish.

Your project site should be available at `https://genggeng18-svg.github.io/aivideo/`.

## Logo troubleshooting

The logo is loaded with a relative path: `assets/keichan-ai-logo.png`. The filename and capitalization must match exactly. Upload the `assets` folder itself; do not upload only the PNG into the repository root.

## Important functionality notes

This is a front-end starter, not a complete AI video-processing service. Browser preview and simple visual adjustments work locally, but this starter does not render/export a newly edited video. AI generation, auto subtitles, smart cuts, and generative effects require a secure backend and a connected AI/video API. Never put private API keys in frontend JavaScript or a public GitHub repository.

Imported media is session-only in this version and is cleared when the page is refreshed or closed.


## V4 refinements
- Sidebar and mobile header use the standalone emerald K symbol only, enlarged and centered.
- The editor includes trim start/end controls and an MP4 export panel.
- MP4 rendering uses FFmpeg.wasm loaded from a CDN; the first export needs an internet connection and larger files may need substantial browser memory.
- AI generation remains a concept UI until a secure backend and provider are connected.


## V5 homepage visuals

- `assets/anime-hero-background.jpg` is the cinematic anime artwork used as the homepage hero background.
- `assets/anime-template-preview.jpg` is the featured anime-inspired template preview shown on the homepage.


## V6 visual update
- Premium cinematic anime hero artwork and featured template poster.
- Fixed hero artwork stacking so the background is visible.
- Rebuilt featured-template layout with consistent image sizing and overlay labels.
- Refined spacing, typography, card depth, borders and responsive behavior.

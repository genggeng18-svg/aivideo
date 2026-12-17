# Keichan AI

A dark, emerald-green starter interface for an AI video-editing website.

## Preview locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser.

No build step or package installation is required.

## Publish with GitHub Pages

1. Create a GitHub repository (for example, `keichan-ai`).
2. Upload all files and folders in this project to the repository root.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select your main branch and the `/ (root)` folder, then save.
6. Wait for GitHub Pages to publish your site.

## Included in this starter

- Responsive dark-mode UI with a regal emerald-green palette.
- Keichan AI logo artwork in `assets/keichan-ai-logo.png`.
- Local video import with drag-and-drop support.
- Browser-based video preview and playback controls.
- Live brightness, contrast, and saturation adjustments.
- Caption overlay and aspect-ratio preview.
- Timeline-style visual workspace.

## Important: AI and export functionality

This is a front-end starter, not a complete AI video-processing backend. Video files are previewed locally in the browser. AI generation, automatic subtitles, smart cuts, and rendered video export require a backend or third-party video/AI API.

Do not put secret API keys in frontend JavaScript or in a public GitHub repository. Add a secure backend (for example, a serverless function) to call paid or private APIs.

## Project structure

```text
keichan-ai/
├── assets/
│   └── keichan-ai-logo.png
├── index.html
├── styles.css
├── app.js
└── README.md
```

# Aman Narang — Portfolio

An interactive portfolio for AI/ML developer and full-stack builder Aman Narang. Designed as an editorial dark canvas with expressive type, a small generative 3D scene, live GitHub project metadata, and a keyboard quick-navigation palette.

## Stack

- React 19 + TypeScript + Vite
- React Three Fiber + Three.js + Drei for the interactive hero object
- Motion-aware CSS, prefers-reduced-motion support, and Lucide icons
- GitHub REST API for live public repository count and featured project stars

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Publish

The Vite build outputs to `dist/` and can be deployed to GitHub Pages, Vercel, or Netlify. The project includes a GitHub Actions workflow for GitHub Pages.

## Content notes

Profile summary and technology list are based on the public GitHub profile README. Featured project descriptions are based on public repository READMEs or repository metadata. The portfolio links to LinkedIn but does not infer employment or education details from an inaccessible profile.

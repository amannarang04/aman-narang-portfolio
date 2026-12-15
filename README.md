# Aman Narang — Portfolio

An interactive portfolio for AI/ML developer and full-stack builder Aman Narang. Inspired by Aman’s earlier cyberpunk portfolio, this version turns its boot-up sequence, neon CRT atmosphere, and terminal interactions into a more polished responsive experience, with live GitHub project data and a generative 3D scene.

## Stack

- React 19 + TypeScript + Vite
- React Three Fiber + Three.js + Drei for the interactive hero object
- Canvas-rendered digital rain, animated boot sequence, and typewriter role loop
- Interactive terminal with commands, optional synthesized key sounds, and a keyboard easter egg
- Motion-aware styling, prefers-reduced-motion support, and Lucide icons
- GitHub REST API for live public repository count and featured project stars

### Terminal commands

Open **TERMINAL** or press `~`, then try `help`, `whoami`, `projects`, `stack`, `theme`, or `matrix`. Use `sudo hire aman` for a small easter egg. Sound is off until explicitly enabled.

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

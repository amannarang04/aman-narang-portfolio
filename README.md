# Aman Narang — Personal Workspace

An interactive portfolio built as a small desktop environment instead of a scrolling landing page. Open apps, move and stack windows, browse live repository data, explore skill groups, and use the safe in-browser command interpreter.

## Stack

- React 19 + TypeScript + Vite
- Lucide icons and custom CSS window manager
- GitHub REST API for live public repositories, descriptions, topics, languages, stars, and update times
- Local theme and wallpaper preferences

## Run locally

```bash
npm install
npm run dev
```

## Apps

- **Projects** — searchable, filterable live GitHub repository explorer
- **About** — profile, focus areas, and principles
- **Skill map** — interactive groups and selectable tools
- **Terminal** — safe browser-only commands (`help`, `whoami`, `projects`, `skills`, `theme`, `wallpaper`, `contact`)
- **Contact** — email copy and social links
- **Control room** — switch color themes and wallpapers
- **World clock** — live IST clock and connection status

Drag windows by their title bars, minimize/maximize/close them, or launch apps from the desktop, dock, or `⌘K` quick launcher. Right-click the desktop for shortcuts. No terminal command runs on the computer.

## Publish

GitHub Actions builds and deploys the site to GitHub Pages on pushes to `main`.

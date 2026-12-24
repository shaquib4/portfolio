# Shaquib Khan · Developer portfolio

[Visit the site](https://shaquib4.github.io/portfolio/) · [GitHub](https://github.com/shaquib4) · [LinkedIn](https://www.linkedin.com/in/mohd-shaquib-khan-7bb795202/)

A responsive, static-first portfolio. The public biography is aligned with GitHub and LinkedIn: Analyst Developer at FNZ, Building @ NeuroCoach, and working toward forward-deployed AI engineering. This site does not scrape LinkedIn or automatically publish changes to either profile.

## Run locally

Requires Node.js supported by the pinned Vite version.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Open the URL ending in `/portfolio/`. Vite builds to `dist/`, for the existing GitHub Pages project path. The live site is published from the `gh-pages` branch. The former React implementation remains in repository history and its source folders; the current entry point is root `index.html`. Edit biography and project links there to keep profile copy aligned.

## Interaction

The Signal Room’s Retrieve / Act / Verify demo is an illustrative workflow, not a live agent. It starts with an SVG diagram and loads Three.js only as the figure approaches the viewport. Reduced-motion, data-saving and browsers without WebGL 2 keep the lightweight diagram and step controls. Drag the 3D scene to orbit or select a node by clicking or tapping it. Native step buttons also work with touch and keyboard. A Pause motion control freezes the animation, and the scene stops rendering off-screen. The rest of the site does not require the canvas.

## Motion and guided demo

The redesigned layout includes CSS-rendered, explicitly illustrative project previews and a reading-progress indicator. One-time entry animations run only when a section enters view, never hide the content when JavaScript is unavailable, and respect reduced-motion preferences. The optional Run sequence button advances Retrieve → Act → Verify and stops at the end, if the browser becomes hidden, when the exhibit leaves view, or when another step is selected manually. The exhibit is illustrative, not connected to any actual agent or external data.

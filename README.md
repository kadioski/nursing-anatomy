# Anatomy Together

A free, interactive anatomy study companion created by practical nursing students, for nursing students. Built with **React, Vite, and CSS**, with a lavender, teal, white, and dark navy design.

## Run locally

Install [Node.js](https://nodejs.org/) **22.12 or later** (a current LTS version is recommended). npm comes with Node.js.

From the project folder:

```sh
npm install
npm run dev
```

Open the local URL shown in the terminal (usually **http://localhost:5173**). Keep that terminal running while developing. Vite refreshes the page when you save changes. Press **Ctrl+C** to stop the server.

**Windows PowerShell:** if execution policy blocks `npm.ps1`, use `npm.cmd install` and `npm.cmd run dev`. No execution-policy or Git configuration changes are necessary.

To test on a phone connected to the same Wi-Fi:

```sh
npm run dev -- --host 0.0.0.0
```

Open the **Network** URL printed by Vite on your phone. Your computer’s firewall may need to allow Node.js on your private network.

## What works

- **Home:** responsive landing page, featured body systems, skeleton deep links, and learning calls to action.
- **Anatomy Explorer:** searchable cards for all six requested systems. Each system has a sample lesson with key structures, locations, functions, and a nursing connection.
- **Skeletal System:** original interactive **3D skeleton** built with React Three Fiber, Drei, and Three.js. Drag to rotate, scroll/pinch to zoom, and right-drag/two-finger drag to pan. Click or tap individual bones to highlight the associated bone group and show its name, common name, location, function, and nursing relevance. Hover identifies individual structures, including left/right bones, numbered ribs, and vertebrae. Front/back/side presets, zoom/rotation buttons, and reset are available. The searchable list, region filter, next-bone navigation, and **22 learning entries** remain available. Selection is shareable in the URL, e.g. `/skeletal?bone=femur`.
- **Quizzes:** eight multiple-choice questions with one submission per question, immediate feedback, explanations, progress, score, restart, and an expandable answer recap. The highest completed percentage is saved locally in this browser; no account is needed. Practice still works if storage is disabled.
- **About:** the student-created mission, learning approach, and educational sources.
- **Accessibility:** keyboard-selectable HTML bone list, visible focus styles, labelled inputs, skip link, live feedback, responsive navigation, and reduced-motion support. Focus the 3D viewer and use arrow keys to rotate, +/− to zoom, or Home to reset; camera controls also have labelled buttons. If WebGL is unavailable or its context is lost, the HTML list and learning content remain usable.

## Project structure

```text
public/
  favicon.svg
src/
  App.jsx                     Routes and page navigation behaviour
  main.jsx                    React entry point
  components/                 Shared layout, cards, system icons, home SVG illustration
  data/
    bones.js                  Bone information and nursing connections
    questions.js              Quiz questions, choices, answers, explanations
    systems.js                Six system summaries and sample lessons
  features/
    home/Home.jsx             Landing page
    explorer/                 System dashboard and reusable system lesson
    skeletal/                 Selection/filtering, 3D viewer, model geometry, detail panel
    quiz/                     Quiz experience and scoring/storage helpers
    about/About.jsx           Mission and sources
  styles/index.css            Design tokens, shared styles, feature sections,
                             responsive breakpoints and animations
tests/*.test.js                Content, 3D anatomy coverage, scoring, and storage checks
tests/browser/skeleton.spec.js Production-browser 3D interaction checks
```

## Working together

Features are isolated so one developer can work on `src/features/skeletal/` and `src/data/bones.js` while the other works on `src/features/quiz/` and `src/data/questions.js`. Agree on changes to shared components, `src/App.jsx`, and the shared stylesheet before editing those together. CSS is divided into named feature sections; new feature-specific stylesheets can also be colocated with their components and imported there.

- **Add a bone:** add an entry in `src/data/bones.js` and corresponding geometry with a matching learning ID in `src/features/skeletal/skeletonModel.js`. Each independent mesh group needs a unique key and anatomical label. The searchable list automatically includes new data. The home-page SVG in `src/components/Skeleton.jsx` is a separate decorative illustration.
- **Add a quiz question:** add an object to `src/data/questions.js`. `answer` is the **zero-based** index of the correct choice. Scores and progress adapt automatically. The saved personal best is a percentage, not a raw number of correct answers.
- **Edit a body-system lesson:** update its entry in `src/data/systems.js`.
- **Change colours:** start with the custom properties in `:root` and the `.theme-*` classes in `src/styles/index.css`.

### Automatic synchronization in OpenCode

Our shared branch is `main` in [kadioski/nursing-anatomy](https://github.com/kadioski/nursing-anatomy). The repository's [AGENTS.md](AGENTS.md) gives OpenCode permanent project instructions to:

1. Check status and fetch `origin/main` before a coding task, then pull automatically only when the working tree is clean and a fast-forward is safe.
2. Stop for pre-existing local changes, conflicts, unpublished unrelated commits, or diverged branches, preserving everyone's work.
3. Run lint, tests, and the production build after completing the task.
4. Commit only the task's intended changes, refresh the remote state, and push normally when synchronization is safe.

Both students should pull these instructions into their own checkout and run OpenCode from the project. GitHub authentication and write permission must already work. This is an agent workflow, not continuous background synchronization: it does not automatically upload manual editor changes or run while OpenCode is closed. If concurrent work creates divergence, or a fetch, pull, or push fails, OpenCode must stop and explain rather than merge automatically, rewrite history, or force-push. Repository rules may also require a pull request instead of a direct push.

Git configuration and the existing GitHub remote are not changed by this setup.

## Checks and production build

```sh
npm run lint
npm test
npm run build
npm run test:skeleton
npm run preview
```

`npm test` uses Node’s built-in test runner; no additional test package is required. `npm run build` produces `dist/`. `npm run preview` serves that build locally, usually at **http://localhost:4173**; it is a preview server, not a production hosting service.

For browser verification, run `npx playwright install chromium` once after installing dependencies, then `npm run build` and `npm run test:skeleton`. The browser suite starts a production preview on port 4175 and checks real WebGL rendering and bone picking, rotation, zoom, keyboard controls, every learning entry, search/filter/deep links, mobile touch selection/layout, and context-loss recovery. Browser artifacts are ignored by Git.

For deployment, publish `dist/` to a static host with **SPA fallback**: requests such as `/skeletal` and `/explorer/respiratory` must serve `index.html`. If deploying under a subdirectory, configure Vite’s `base` and the router’s `basename` for that path. The default setup assumes hosting at the domain root.

## Packages, privacy, and assets

All packages used are free and open source: React, React DOM, React Router, React Three Fiber, Drei, Three.js, Vite, the React Vite plugin, Lucide icons, Playwright, and ESLint tooling. No API key, `.env` file, account, backend, or paid API is required. There are no analytics or tracking integrations. Only the completed quiz’s best percentage is stored in browser local storage (`anatomy-together-best`).

The 3D skeleton geometry, SVG skeleton, and decorative illustrations are original project assets. The 3D model is generated locally from geometric primitives; it requires no external model download or third-party asset licence. The WebGL viewer is lazy-loaded and renders on demand. Google Fonts supplies DM Sans and Manrope; system-font fallbacks keep the website functional if the fonts are unavailable. To remove the external font request, delete the `@import` at the top of `src/styles/index.css`.

`.gitignore` excludes dependencies, build output, local environment files, caches, and logs. Commit `package-lock.json` so both developers install consistent dependency versions; use `npm ci` for repeatable installs once the lockfile is committed.

## Educational content

Sample content is informed by [OpenStax Anatomy and Physiology 2e](https://openstax.org/details/books/anatomy-and-physiology-2e), a free reference. The website provides original, introductory summaries and nursing connections. The skeleton is simplified, and small or paired structures are grouped; this is a foundation rather than a complete anatomical atlas. Use alongside your course resources, instructor guidance, and current clinical policies. Expand and review content together as you progress through your programme.

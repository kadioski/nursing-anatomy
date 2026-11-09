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
- **Skeletal System:** a detailed **BodyParts3D-derived anatomical GLB** from [Écorché](https://github.com/Charleeh/ecorche), with **198 individually identified bone meshes**. React Three Fiber, Drei, and Three.js provide drag rotation, scroll/pinch zoom, and right-drag/two-finger panning. Click/tap a bone to highlight that actual mesh and identify it by its source name and FMA ID. The detail panel shows its learning group's location, anatomical function, and nursing relevance. Sidebar selection highlights the whole learning group. Front/back/side presets, camera controls, reset, and **Focus bone** support close inspection of skull, hands, feet, and other regions. Search, region filters, next-bone navigation, and **23 learning entries** are available, including a separate facial-bones lesson. Selection is shareable, e.g. `/skeletal?bone=femur&mesh=FMA24475`.
- **Cardiovascular System:** a self-hosted **Z-Anatomy / BodyParts3D heart-and-lung GLB**, with 85 source meshes linked to **14 learning entries**. Open the cardiovascular card or `/cardiovascular`. Rotate, zoom, pan, select actual surfaces, focus a structure, or use front/back/side views. Adjustable cutaway exposes chamber and valve surfaces; translucent lung context adds pulmonary vascular branches. Search and group filters connect chambers, valves, great vessels, coronary vessels and lungs to nursing explanations. A 13-stop circulation guide follows both circuits. Deep links work at `/cardiovascular?structure=aorta`; the previous `/explorer/cardiovascular` route also opens the viewer. Selecting a valve enables cutaway; selecting lungs enables lung context. Layers can be toggled independently of selection.
- **Quizzes:** eight multiple-choice questions with one submission per question, immediate feedback, explanations, progress, score, restart, and an expandable answer recap. The highest completed percentage is saved locally in this browser; no account is needed. Practice still works if storage is disabled.
- **About:** the student-created mission, learning approach, and educational sources.
- **Accessibility:** keyboard-selectable HTML bone list, visible focus styles, labelled inputs, skip link, live feedback, responsive navigation, and reduced-motion support. Focus the 3D viewer and use arrow keys to rotate, +/− to zoom, or Home to reset; camera controls also have labelled buttons. If WebGL is unavailable or its context is lost, the HTML list and learning content remain usable.

## Project structure

```text
public/
  favicon.svg
  models/ecorche/              Pinned licensed GLB, full license and attribution
  models/heart/                Heart/lung subset, license and provenance
scripts/export-heart.py        Reproduce the heart GLB with Blender 4.2 LTS
src/
  App.jsx                     Routes and page navigation behaviour
  main.jsx                    React entry point
  components/                 Shared layout, cards, system icons, home SVG illustration
  data/
    bones.js                  Bone information and nursing connections
    heart.js                  Heart structures and circulation teaching sequence
    questions.js              Quiz questions, choices, answers, explanations
    systems.js                Six system summaries and sample lessons
  features/
    home/Home.jsx             Landing page
    explorer/                 System dashboard and reusable system lesson
    skeletal/                 Selection/filtering, GLB viewer, mesh-to-lesson mapping
    cardiovascular/           Heart explorer, cutaway, lung context, feature styles
    quiz/                     Quiz experience and scoring/storage helpers
    about/About.jsx           Mission and sources
  styles/index.css            Design tokens, shared styles, feature sections,
                             responsive breakpoints and animations
tests/*.test.js                Content, 3D anatomy coverage, scoring, and storage checks
tests/browser/skeleton.spec.js Production-browser 3D interaction checks
tests/browser/heart.spec.js    Heart picking, layers, circulation, mobile and fallbacks
```

## Working together

Features are isolated so one developer can work on `src/features/skeletal/` and `src/data/bones.js` while the other works on `src/features/quiz/` and `src/data/questions.js`. Agree on changes to shared components, `src/App.jsx`, and the shared stylesheet before editing those together. CSS is divided into named feature sections; new feature-specific stylesheets can also be colocated with their components and imported there.

- **Add or change a bone lesson:** edit `src/data/bones.js` and the source-metadata mapping in `src/features/skeletal/skeletonAsset.js`. Mesh identities come from the GLB's FMA IDs and anatomical metadata, not mesh-array order or rewritten node names. `npm test` checks every real bone against the lessons. If changing the asset, verify its license first, preserve required notices, update the provenance and checksums, and rerun browser picking checks. The home-page SVG in `src/components/Skeleton.jsx` is a separate decorative illustration.
- **Edit heart content:** update `src/data/heart.js`. The heart GLB's `structureId` and `sourceName` extras link original source geometry to learning entries; `heartAsset.js` controls which pulmonary branches appear in heart-only mode. See [heart provenance and reproduction](public/models/heart/README.md) before changing the model. Viewer materials are owned by each scene instance; geometry stays in the local GLTF cache.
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

`npm test` uses Node’s built-in test runner. It also decodes the actual compressed GLB locally to check bone identities, anatomy coverage, geometry, provenance, and asset integrity. `npm run build` produces `dist/`. `npm run preview` serves that build locally, usually at **http://localhost:4173**; it is a preview server, not a production hosting service.

For browser verification, run `npx playwright install chromium` once after installing dependencies, then `npm run build` and `npm run test:skeleton`. The browser suite starts a production preview on port 4175 and checks actual anatomical mesh picking across the skull, ribs, spine, pelvis, limbs, wrists, fingers, and toes; individual mesh highlighting/deep links; focus; rotation/zoom/keyboard/touch controls; every lesson; search/filter/navigation; attribution; and asset-load/WebGL fallbacks. Browser artifacts are ignored by Git.

Despite its original name, `npm run test:skeleton` runs **all** browser specs, including the heart. Heart checks cover actual chamber/vessel picking, camera controls, section depth, lung context, every learning entry, both routes, the full circulation sequence, mobile touch selection, failed downloads, and WebGL context loss. `npm test` also loads the actual heart GLB to validate geometry, attribution, and every structure mapping.

For deployment, publish `dist/` to a static host with **SPA fallback**: requests such as `/skeletal` and `/explorer/respiratory` must serve `index.html`. If deploying under a subdirectory, configure Vite’s `base` and the router’s `basename` for that path. The default setup assumes hosting at the domain root.

## Packages, privacy, and assets

All packages used are free and open source: React, React DOM, React Router, React Three Fiber, Drei, Three.js, Vite, the React Vite plugin, Lucide icons, Playwright, and ESLint tooling. No API key, `.env` file, account, backend, or paid API is required. There are no analytics or tracking integrations. Only the completed quiz’s best percentage is stored in browser local storage (`anatomy-together-best`).

### Anatomical model license and provenance

The 3D asset is **Écorché**, revision `320805e06aee51e2e6f6b22533eb2a59d43f2d4d`, licensed **CC BY-SA 4.0**. Required credit: Écorché (github.com/Charleeh/ecorche), CC BY-SA 4.0. Based on BodyParts3D, © The Database Center for Life Science, CC BY 4.0, and Z-Anatomy by Gauthier Kervyn, CC BY-SA 4.0.

License and source notices were verified before downloading. The unmodified, self-hosted `public/models/ecorche/ecorche.meshopt.glb` is 6,004,016 bytes; the skeleton contains 106,302 bone vertices / 212,076 bone triangles. [Asset provenance](public/models/ecorche/README.md), [upstream attribution and modification history](public/models/ecorche/ATTRIBUTION.md), and the [full CC BY-SA 4.0 license](public/models/ecorche/CC-BY-SA-4.0.txt) accompany the asset and are linked beside the viewer. Redistributed model adaptations must retain attribution and the required share-alike license.

The viewer displays original bone geometry, teeth, costal cartilage, and intervertebral discs, with original normals and baked vertex colors. Muscles, eyes, and ear/nasal cartilage are omitted from the displayed instance. Only framing and selection materials change at runtime. There is no primitive-geometry skeleton fallback. The GLB and its Meshopt decoder are served locally; no third-party model service, API key, or external decoder request is needed. The viewer is lazy-loaded and renders on demand.

The heart model is an adapted subset of **Z-Anatomy — The libre 3D atlas of anatomy**, by Gauthier Kervyn, derived from **BodyParts3D — The Database Center for Life Science**, original model by Kousaku Okubo. Source revision: `56016ea6da9de755ee4229f61fafc2b313db66ff`. The adapted GLB is **CC BY-SA 4.0**; the upstream's original BodyParts3D **CC-BY-SA 2.1 Japan** credit is retained. [Provenance and limits](public/models/heart/README.md), [upstream license](public/models/heart/UPSTREAM-LICENSE.txt), and [full legal code](public/models/heart/CC-BY-SA-4.0.txt) accompany the asset and are linked from the viewer. The model is served locally and rendered on demand; its materials distinguish tissue and selection. Lung lobes are translucent. Cutaway clips source surfaces rather than reconstructing a section. Only one mitral and two tricuspid leaflets are independently represented; the model is not a complete valve atlas. No separately segmented septum, microscopic capillaries, or conduction system is included.

The home-page SVG skeleton and decorative illustrations are original project assets. Google Fonts supplies DM Sans and Manrope; system-font fallbacks keep the website functional if the fonts are unavailable. To remove the external font request, delete the `@import` at the top of `src/styles/index.css`.

`.gitignore` excludes dependencies, build output, local environment files, caches, and logs. Commit `package-lock.json` so both developers install consistent dependency versions; use `npm ci` for repeatable installs once the lockfile is committed.

## Educational content

Sample content is informed by [OpenStax Anatomy and Physiology 2e](https://openstax.org/details/books/anatomy-and-physiology-2e), a free reference. The website provides original, introductory summaries and nursing connections. The anatomical model represents one adult male, with web-optimised surface detail. It is not a complete 206-bone atlas: both triquetra, the auditory ossicles, hyoid, and a separately identified coccyx are absent from this asset, while the sternum has three separate meshes. Model mesh count is not standard anatomical bone count. These source limitations are documented beside the viewer; absent bones have not been fabricated. Nursing explanations are grouped by related structures. Use alongside your course resources, instructor guidance, and current clinical policies. The source model is for education/visualisation, not clinical diagnosis or treatment.

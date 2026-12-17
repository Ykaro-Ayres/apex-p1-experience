# APEX — The McLaren P1 Experience

[Português do Brasil](README.pt-BR.md) · [Technical sources](TECHNICAL_SOURCES.md) · [Validation report](docs/VALIDATION.md)

![APEX opening screen with the P1's tail lights reflected on a wet road](docs/screens/ignition.jpg)

**Engineering the impossible.** An independent interactive portrait of the McLaren P1 by [Ykaro Steffano Souza da Silva](https://ykaro-ayres.github.io/Portifolio/). Eight chapters connect the shape of the car to the engineering beneath it. You can open the doors, follow the air over the rear wing, take apart a twin-turbo V8 demonstrator and time a simulated launch.

This portfolio project has no affiliation with McLaren Automotive.

## Open the Windows edition

1. Right-click the ZIP and choose **Extract All**.
2. Open **`APEX.html`** in a current version of Microsoft Edge or Google Chrome. The file includes the application, film, sound, fonts, photos, model code and credits. No installation, server or internet connection is needed for the experience. External references and portfolio links need internet access.
3. Choose **Start engine** or **Enter without sound**. Scroll through the story or open the chapter menu to jump straight into a lab.

English is the default language. The EN / PT-BR switch and sound control save preferences when the browser allows local storage. Tab moves between controls, Enter or Space activates buttons, and the arrow keys adjust sliders. The interface respects the operating system's reduced-motion setting.

The root `index.html` is Vite's source entry point. The `dist/` folder is the web build. If local files are restricted on your machine, use the local server instructions below.

## Full HD edition

The opening film runs at 1920 × 1080 and 24 fps with stereo audio. In chapter 03, **Cockpit** switches to a camera inside the 3D model. **Interior** opens the [cabin photograph](docs/screens/interior.jpg) and the [instrument panel](docs/screens/interior-panel.jpg). Use the arrows, thumbnails or a swipe to change photographs. The magnifier lets you zoom and drag to inspect the details. Escape exits zoom and then closes the gallery.

## A guided drive

| Chapter | Try it |
| --- | --- |
| 01 · Ignition | Replay the startup or pause the film. A crossfade lets the illuminated idle scene repeat without restarting the engine. |
| 02 · The Icon | Compare combined output, torque and acceleration with [McLaren’s published figures](TECHNICAL_SOURCES.md). |
| 03 · Design Studio | Drag to orbit, zoom, cycle through viewpoints, compare seven finishes and change the lighting. Open the doors and raise the wing. |
| 04 · Sculpted by Air | Move the speed slider, toggle the flow lines and inspect the air intakes and diffuser. |
| 05 · The Heart | Scrub from 0 to 100% disassembly. Find a piston, isolate it and navigate to adjacent parts. Reassemble the engine and run the mechanical animation. |
| 06 · Hybrid Intelligence | Trace electric drive, combined power and charging. The V8 view isolates its contribution for study. |
| 07 · Performance Lab | Start the engine and hold the accelerator or ↑. Release to brake. The instrument panel records splits at 100, 200 and 300 km/h. |
| 08 · The Legacy | Select a year between 2012 and 2015 to follow the P1 from Paris to the last production car in Woking. |

| Design Studio | The Heart |
| --- | --- |
| ![Three-dimensional P1 with paint controls](docs/screens/studio.jpg) | ![Exploded V8 demonstrator](docs/screens/exploded.jpg) |
| **Hybrid Intelligence** | **Performance Lab** |
| ![Hybrid energy paths](docs/screens/hybrid.jpg) | ![Virtual driving instruments and output curves](docs/screens/performance.jpg) |

[Mobile view](docs/screens/mobile.jpg) · [Mobile studio](docs/screens/studio-mobile.jpg) · [Film](docs/screens/film.jpg) · [The Icon](docs/screens/icon.jpg) · [Airflow](docs/screens/air.jpg) · [Assembled engine](docs/screens/heart.jpg) · [Timeline](docs/screens/legacy.jpg)

## Develop locally

Use Node.js 24 LTS with npm, matching CI. The supported ranges are in [package.json](package.json). Run the following in the project directory, where `package-lock.json` lives. Dependency installation requires network access.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Stop the server with Ctrl+C. To test the web build locally, run `npm run build` and then `npm start`. To recreate the Windows file, run `npm run portable`. This also rebuilds `dist/`. Both generated outputs are excluded from Git.

| Command | Result |
| --- | --- |
| `npm run typecheck` · `npm run lint` | Check TypeScript and ESLint. |
| `npm run format` | Rewrite source, scripts and tests with Prettier. |
| `npm test` | Run the deterministic Vitest suite. |
| `npm run build` | Check types and create the static site, metadata and licence notices. |
| `npm run preview` | Serve the existing web build without opening a browser. |
| `npm run screens` | Regenerate the screenshot gallery and sharing image from the portable build. Rebuild to include the new sharing image. |

### Browser checks

```sh
npx playwright install chromium
npm run portable
npm run test:e2e
npm run test:portable
```

The browser suite starts a preview server on port 4173. Stop an old preview before testing a new build. Set `CHROMIUM_PATH` to use an existing Chromium executable, or `TEST_URL` to exercise an already running web build.

The delivery run passed **16/16 Vitest tests** and **16/16 Playwright tests**. Coverage includes video and preferences, navigation, WebGL interaction, GLB recovery, gallery zoom, engine assembly, hybrid paths, acceleration and SVG fallback. The responsive sweep uses the fallback renderer at 320, 375, 390, 768, 1024, 1440, 1920 and 2560 px. The portable check separately exercises touch emulation and offline operation. See [validation and measured performance](docs/VALIDATION.md) for environment and scope.

## Architecture

- [App.tsx](src/App.tsx) coordinates section visibility, lazy imports, motion preferences and WebGL detection. React 19, TypeScript and Vite form the application shell. [Zustand](src/stores/experience.ts) stores language and sound preferences.
- [Sections](src/sections/) contain the film, specifications and timeline. [Services](src/services/) connect GSAP ScrollTrigger to Lenis and resolve local media for the web and portable editions.
- [Vehicle](src/vehicle/) loads the uploaded mesh and generates a fallback when needed. [Studio](src/studio/) shares camera and material controls across the showroom and airflow scenes. Three.js, React Three Fiber and GLSL render the interactive views. Rendering is tied to chapter visibility.
- [Engine](src/engine/) holds part metadata, rest transforms, assembly logic, picking and the schematic fallback. [Hybrid](src/hybrid/) maps energy paths for both renderers.
- [Performance](src/performance/) separates the physics loop from D3-based instrument curves and Web Audio synthesis. [Scripts](scripts/) handle media preparation, build metadata and the single-file edition.

## Fidelity and limitations

The [vehicle](docs/VEHICLE.md) was converted from the supplied FBX and textures. Its hinge paths are approximate. A procedural interpretation takes over when the GLB is unavailable. The [engine](docs/ENGINE.md) is a **provisional demonstrator** with 55 selectable units. A dimensionally verified, redistributable M838TQ assembly with independent parts was unavailable. The engine notes describe a GLB replacement path for the web build. External replacement models require separate packaging to work offline.

Airflow curves and energy routes are instructional. The V8-only view does not represent a selectable road-car mode. The [launch model](docs/PERFORMANCE.md) integrates traction, gearing, mass and resistance at 5 ms intervals. Its 0–100 km/h estimate is 2.87 s at full throttle, compared with the published 2.8 s. Its sound is synthesized. The opening uses the supplied film's soundtrack.

Full 3D inspection requires WebGL 2. Interactive SVG diagrams preserve exploration on unsupported devices. H.264/AAC playback support is needed for the film. A poster remains available when decoding fails.

## GitHub Pages

**No deployment has been made.** Before sharing the source or build publicly, confirm redistribution rights for the model, textures, interior photographs, film, audio, poster and derivative captures. Git ignores `public/local/`. The Pages workflow blocks that folder. Without it, a fresh build uses the procedural car and omits the interior gallery. The delivered ZIP, HTML file and `dist/` include private media. Retain the [asset credits](ASSET_LICENSES.md) and [photography attributions](docs/PHOTOGRAPHS.md).

1. After approval, place the source in the intended GitHub repository. In **Settings → Pages**, select **GitHub Actions**.
2. [Verify APEX](.github/workflows/verify.yml) checks pushes and pull requests. It performs no deployment.
3. From **Actions → Publish APEX manually**, select the default branch, confirm the rights and publication checkbox and run the [deployment workflow](.github/workflows/pages.yml). It builds, tests and uploads only `dist/`.

The workflow sets `VITE_SITE_URL` and `VITE_REPO_URL` from GitHub. Add a repository variable named `VITE_LINKEDIN_URL` only after confirming the profile address. For other hosts, set these public variables in `.env.local` before building. A valid final site URL enables the canonical URL, sitemap and absolute social image URL. Unconfigured profile and repository links stay hidden.

## Credits and rights

Designed and developed by **[Ykaro Steffano Souza da Silva](https://ykaro-ayres.github.io/Portifolio/)**. The [project licence](LICENSE) reserves rights in the original work. Photography by Rutger van der Maar, Norbert Aepli and Axion23, with crops by ReneeWrites and Tony Patt. [Asset licences](ASSET_LICENSES.md) identify the Creative Commons terms, font and software licences, and supplied media. The build writes dependency notices to `dist/info/THIRD_PARTY.txt`.


# APEX · Rights and credits

The author credited for the project is Ykaro Steffano Souza da Silva. The portfolio owner has not selected an open-source licence. See LICENSE. Third-party terms apply independently. Names and automotive designs remain with their respective owners. This project has no sponsorship or endorsement from McLaren Automotive.

## Opening film and sound

The user supplied `gemini_generated_video_0c3530bd_9fc2ca8a_1080p.mp4` directly for this project. There is no public source URL or independent authorship or distribution licence in the attachments. Use is limited here to the requested private delivery. The owner should confirm permission to publish or replace the movie, embedded audio, poster and derived social and README captures before making them public. The filename alone does not establish a licence.

The original H.264/AAC source is 1920 × 1080, 24 fps with 48 kHz stereo. The deliverable includes a recut, a WebP poster from 9.42 s, and screenshots. A crossfade joins the tail to the idle section. The delivered cut retains the source resolution. The three initial reference images informed the project and are not redistributed separately.

## User-supplied vehicle and interior photographs · private edition

- `mclaren-p1-wwwvecarzcom.zip` contains the FBX `mclaren_p1.c4d.fbx` and textures. The local export in `public/local/p1.glb` contains converted geometry and 16 embedded textures. We normalized scale, grouped meshes for interaction, removed duplicate alternatives, adjusted materials and compressed the geometry with Meshopt. No author, original source URL or redistribution licence was supplied. File and node names, including the inner archive `ac-mclaren-p1.zip`, suggest a possible simulator origin. They do not establish ownership, extraction history or licensing. Do not distribute this asset or its captures publicly without verifying its provenance and permission.
- `buyers_guide_-_mclaren_p1_2014_-_interior.zip` supplies the two unchanged photos. See [the photo register](docs/PHOTOGRAPHS.md) for attribution details. No public redistribution rights have been established for them.
- The private build contains these materials in `public/local/`, `dist/local/` and the embedded HTML. The local assets, related screenshots and generated builds are excluded from Git. The Pages workflow blocks a checkout containing `public/local`. Source-only builds without this directory show the procedural car and omit the photo viewer.

## Original work

- APEX logotype, monogram, CSS, SVG schematics, GLSL, procedural fallback vehicle, engine, powertrain, aerodynamic curves, procedural textures and simulated engine tone are project-specific work. Author credit and usage terms are in LICENSE. Sources are included in src. The supplied GLB and its textures remain third-party work.
- The fallback car is an independent reconstruction. The provisional twin-turbo V8 is an engineering demonstrator with approximate motion. See docs/VEHICLE.md and docs/ENGINE.md for the acquisition checks, object inventories and limitations. Exact CAD and rights for a detailed P1 power unit were unavailable.
- The performance sound uses local oscillator synthesis through Web Audio. The opening uses the supplied recording instead.

## Photographs

The following table is part of this notice. All five images from Wikimedia Commons were resized and converted to WebP. The Creative Commons Attribution licences permit redistribution and adaptation with credit, links to source and licence and disclosure of changes. Retain previous adaptation credits.
| Local file | Work and source | Credit | License | Delivered size |
| --- | --- | --- | --- | --- |
| `paris.webp` | [McLaren P1 at the Mondial de l'Automobile Paris 2012](<https://commons.wikimedia.org/wiki/File:McLaren_P1_at_the_Mondial_de_l%27Automobile_Paris_2012.jpg>) · [Flickr](https://www.flickr.com/photos/rutgervandermaar/49794526852/) | Rutger van der Maar | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 2000 × 1296 |
| `geneva.webp` | [2013-03-05 Geneva Motor Show 7845 (cropped)](<https://commons.wikimedia.org/wiki/File:2013-03-05_Geneva_Motor_Show_7845_(cropped).JPG>) · [Uncropped photograph](https://commons.wikimedia.org/wiki/File:2013-03-05_Geneva_Motor_Show_7845.JPG) | Norbert Aepli, Switzerland. Crop by ReneeWrites. | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | 2000 × 1006 |
| `blue.webp` | [Azure Blue McLaren P1 Driving](<https://commons.wikimedia.org/wiki/File:Azure_Blue_McLaren_P1_Driving_(14193637588).jpg>) · [Flickr](https://www.flickr.com/photos/22526198@N07/14193637588) | Axion23 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 2000 × 1325 |
| `papaya.webp` | [McLaren P1 in Race Mode](<https://commons.wikimedia.org/wiki/File:McLaren_P1_in_Race_Mode_(16765249335).jpg>) · [Flickr](https://www.flickr.com/photos/22526198@N07/16765249335) | Axion23 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 2000 × 1333 |
| `coast.webp` | [McLaren P1](https://commons.wikimedia.org/wiki/File:McLaren_P1.jpg) · [Black McLaren P1 on 17 Mile Drive](<https://commons.wikimedia.org/wiki/File:Black_McLaren_P1_on_17_Mile_Drive_(20744898595).jpg>) · [Flickr](https://www.flickr.com/photos/22526198@N07/20744898595) | Axion23. Crop by Tony Patt. | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 2000 × 1333 |


See docs/PHOTOGRAPHS.md for the full attribution, including image dates, original versions and adaptations. The deployed credits contain the same attribution sheet.

## Fonts, icons and software

| Resource | Source and author | Terms, modifications and redistribution |
| --- | --- | --- |
| Manrope variable | [Manrope Project Authors](https://github.com/sharanda/manrope) | SIL OFL 1.1. Unmodified Fontsource Latin WOFF2 subset. Bundling is permitted with copyright and licence. |
| IBM Plex Mono | [IBM](https://github.com/IBM/plex) | SIL OFL 1.1. Unmodified Fontsource Latin Regular WOFF2 subset. Keep copyright and licence. |
| Meshoptimizer 0.22 | [Arseny Kapoulkine](https://github.com/zeux/meshoptimizer) | MIT. WebAssembly decoder from the Three.js add-ons. The licence is included in the software notices. |
| Lucide | [Lucide contributors](https://lucide.dev/license) | ISC, MIT for inherited Feather icons. Selected React components with CSS sizing. Keep notices. |
| GSAP, ScrollTrigger | [GreenSock / Webflow](https://gsap.com/standard-license/) | Standard no-charge licence for integration into this site. Do not extract or resell the library. |
| React, React DOM, R3F, Three.js, Zustand, Lenis | [Meta](https://react.dev), [Poimandres](https://github.com/pmndrs), [Three.js authors](https://threejs.org/), [darkroom.engineering](https://github.com/darkroomengineering/lenis) | MIT. Bundled by Vite with licence notices retained. |
| D3 Shape and Path | [Mike Bostock and contributors](https://github.com/d3/d3-shape) | ISC. Bundled with notices. |

The dependency versions and npm integrity hashes are locked in package-lock.json. The build copies package licence texts and package URLs into dist/info/THIRD_PARTY.txt. Build tools stay outside the browser application.

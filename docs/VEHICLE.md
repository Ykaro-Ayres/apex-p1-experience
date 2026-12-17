# APEX · McLaren P1

## Modelo do usuário · edição privada

O estúdio e o túnel de vento usam `public/local/p1.glb`. O arquivo foi convertido do FBX e das texturas entregues em `mclaren-p1-wwwvecarzcom.zip`. Ele tem 202.364 triângulos, 138.782 vértices, 66 lotes de desenho, 35 materiais e 16 texturas. Após o ajuste de escala, a caixa delimitadora mede 4,590 m de comprimento, 2,145 m de largura com espelhos e 1,189 m de altura. A conversão não certifica as dimensões do carro real.

O carregador Three.js com Meshopt decodifica a malha uma vez. As cenas compartilham geometria e texturas, mas cada uma tem suas próprias transformações e materiais. A câmera da cabine fica atrás do volante à esquerda. As dobradiças e a extensão de 24 cm da asa são animações aproximadas. O fluxo de ar é ilustrativo. Confira as limitações de redistribuição em [ASSET_LICENSES.md](../ASSET_LICENSES.md).

## Private GLB and fallback

[The loader](../src/vehicle/supplied.ts) expects `Chassis`, `DoorL`, `DoorR` and `Wing` in metres with +X forward and +Y up. The two front pivots remain independent. The controls update `Paint`, `Carbon`, `DRL`, `Beam`, `Tail` and `Marker`. The [conversion scripts](../scripts/converter/) reproduce this file from the original archive with Blender, Python and Node. The private build includes the Meshopt decoder locally. No external textures or decoding service are needed.

If the file is absent at build time, fails to load or lacks required controls, the original procedural model described below is used. Without WebGL 2, a labelled SVG replaces the 3D stage. Interior photos work independently of both renderers. To change the GLB, verify rights, node names, scale, UVs, material bindings and camera positions. Rebuild with `npm run portable`.

## Original procedural fallback

The fallback renders an original, procedural interpretation of the McLaren P1. The body, interior, wheels, paint and woven carbon pattern are generated locally in `src/vehicle`. The supplied side and rear references informed the silhouette. The [front three-quarter reference](https://commons.wikimedia.org/wiki/File:McLaren_P1.jpg) informed the headlamp and door shapes. No vehicle mesh, UV layout, texture or geometry from those images or from a third-party model is embedded in this asset.

**Fidelity.** This independent reconstruction approximates the silhouette, lighting signatures and mechanisms. The cockpit is a stylized right-hand-drive arrangement. The panel joints, surface contours, undertray and hinge paths are illustrative. Fine intersections can be visible at close range. The dimensions are artist targets. Do not use this model to measure the actual car or for computational fluid dynamics.

**Fidelidade.** A carroceria e o interior foram modelados em código com base nas referências visuais. O modelo é uma interpretação artística independente, com volante à direita. O formato dos painéis, o assoalho e o movimento das portas e da asa são aproximações. Podem aparecer pequenas interseções em detalhes ampliados. A geometria não serve para medir o carro real nem para análises de dinâmica dos fluidos.

### Acquisition and rights review for the procedural fallback

- [Sketchfab search](https://api.sketchfab.com/v3/search?type=models&q=mclaren%20p1&downloadable=true) returned a [P1 by hartwelkisaka](https://api.sketchfab.com/v3/models/e791b5aee5c6497c83994f4e5f1db84b) marked CC Attribution. The official download endpoint required authentication (HTTP 401). Its geometry, part separation, source files and embedded licensing could not be inspected.
- The [listing by NodeStar](https://api.sketchfab.com/v3/models/747cedadc302451db61deafc85941395) explicitly identified game geometry. A second listing had the same face count and unclear provenance. Both were excluded.
- The [Poly Haven model catalogue](https://api.polyhaven.com/assets?t=models) returned no McLaren. GitHub repository searches for “mclaren p1” and “mclaren p1 glb” did not establish asset-specific redistribution rights for a suitable P1.
- The generated geometry follows the repository code licence. Author and usage terms are in [ASSET_LICENSES.md](../ASSET_LICENSES.md). Third-party names and the underlying vehicle design remain the property of their respective owners.

### Construction and editing of the fallback

`createVehicle()` builds an independent Three.js group called `APEX.P1`. Y is up, X points towards the nose, Z points towards the right door. Coordinates use metre-scale values. The closed model is approximately 4.59 m long and 2.15 m wide including mirrors. Mirrored children reuse geometry and materials only within one instance.

| Group | Construction | Runtime control |
| --- | --- | --- |
| `Center` | Seats, steering wheel, console, exhaust and rear plate | Instrument and light materials |
| `Chassis`, `Chassis.right` | Cubic station loft, arch panels, canopy, diffusers and ten-spoke wheels | Paint, glazing, side markers, projectors, rear LEDs |
| `Hinge`, `Hinge.right` | Each carries its own `Dihedral` assembly with inset trim, mirror and side window | Absolute two-sided rotations about the front pillar |
| `ActiveWing` | Two foil halves and telescopic supports | Vertical displacement up to 0.24 scene units |

Meshes are batched by material within each assembly, e.g. `Chassis.body`, `Chassis.LED`, `Dihedral.tinted`. Wheel detail is batched into the fixed chassis. The model has **63 mesh instances, 36 distinct geometries, 17 material definitions and 126,148 triangles** including mirrored parts. `configureVehicle` applies absolute transforms and edits shared PBR materials. Carbon uses a repeating 64 × 64 procedural texture. No image filters, remote model service or model decoder are used.

The maintained asset is code. A temporary binary glTF exported with Three.js `GLTFExporter` was imported into Blender 4.3.2 in background mode. Blender reported 63 mesh instances, 17 materials and 126,148 faces. The test file was excluded from the distribution to avoid shipping redundant geometry. The following browser-side module snippet can generate a snapshot for editing.

```ts
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { createVehicle, configureVehicle } from './src/vehicle'

const vehicle = createVehicle()
configureVehicle(vehicle, { color: '#ff7800', carbon: false, lights: true, doors: 0, wing: 1 })
const binary = await new GLTFExporter().parseAsync(vehicle, { binary: true })
if (binary instanceof ArrayBuffer) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([binary], { type: 'model/gltf-binary' }))
  link.download = 'apex-p1.glb'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
```

For a replacement, verify model and embedded texture rights independently, author real pivots, retain separate emissive lenses, then adapt `src/vehicle/supplied.ts` to load and bind those nodes. Update the camera targets in `src/studio/useOrbit.ts`, check marker positions and airflow clearance, and recheck the fallback diagram. A static export preserves scene geometry and current material state. Runtime interaction logic lives in TypeScript.

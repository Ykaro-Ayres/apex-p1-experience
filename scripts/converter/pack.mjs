// Convert the Blender data into a local glTF binary with material batches.
// Run "node pack.mjs" next to batches.{json,bin}, textures/ with meshoptimizer 0.22 installed.
import { readFileSync as read, writeFileSync as write } from 'node:fs'
import { createRequire } from 'node:module'
const { MeshoptEncoder: codec } = createRequire(import.meta.url)('meshoptimizer')
await codec.ready
const batches = JSON.parse(read('batches.json', 'utf8'))
const raw = read('batches.bin')
const ext = 'EXT_meshopt_compression'
const clear = 'KHR_materials_clearcoat'
const spec = 'KHR_materials_specular'

function build(compressed) {
  const gltf = {
    asset: { version: '2.0', generator: 'APEX - local studio conversion' },
    extensionsUsed: compressed ? [clear, spec, ext] : [clear, spec],
    ...(compressed && { extensionsRequired: [ext] }),
    scene: 0,
    scenes: [{ name: 'P1', nodes: [] }],
    nodes: [],
    meshes: [],
    materials: [],
    textures: [],
    images: [],
    accessors: [],
    bufferViews: [],
    buffers: [],
  }
  const parts = []
  let byteLength = 0,
    decodedLength = 0
  const append = (bytes) => {
    const offset = byteLength
    const padding = (4 - (bytes.length % 4)) % 4
    parts.push(bytes, Buffer.alloc(padding))
    byteLength += bytes.length + padding
    return offset
  }
  const textures = {}
  function texture(name) {
    if (textures[name] !== undefined) return { index: textures[name] }
    const data = read('textures/' + name)
    const bufferView =
      gltf.bufferViews.push({ buffer: 0, byteOffset: append(data), byteLength: data.length }) - 1
    const mimeType = name.endsWith('.png') ? 'image/png' : 'image/jpeg'
    const source = gltf.images.push({ mimeType, bufferView }) - 1
    textures[name] = gltf.textures.push({ source }) - 1
    return { index: textures[name] }
  }
  function view(array, count, byteStride, target) {
    const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength)
    const item = { target, byteLength: bytes.byteLength }
    if (target === 34962) item.byteStride = byteStride
    if (compressed) {
      const mode = target === 34962 ? 'ATTRIBUTES' : 'TRIANGLES'
      const chunk = codec.encodeGltfBuffer(bytes, count, byteStride, mode)
      item.buffer = 1
      item.byteOffset = decodedLength
      decodedLength += Math.ceil(bytes.byteLength / 4) * 4
      item.extensions = {
        [ext]: {
          buffer: 0,
          byteOffset: append(chunk),
          byteLength: chunk.byteLength,
          byteStride,
          count,
          mode,
        },
      }
    } else {
      item.byteOffset = append(bytes)
      item.buffer = 0
    }
    return gltf.bufferViews.push(item) - 1
  }
  const mats = {}
  function material(name, color, metallicFactor, roughnessFactor, map = '', extra = {}) {
    const pbrMetallicRoughness = {
      baseColorFactor: [...color, extra.opacity ?? 1],
      metallicFactor,
      roughnessFactor,
    }
    if (map) pbrMetallicRoughness.baseColorTexture = texture(map)
    const item = { name, pbrMetallicRoughness, doubleSided: true }
    if (extra.opacity) item.alphaMode = 'BLEND'
    if (extra.mask) Object.assign(item, { alphaMode: 'MASK', alphaCutoff: extra.mask })
    if (extra.emission) {
      item.emissiveFactor = extra.emission
      if (map) item.emissiveTexture = texture(map)
    }
    if (extra.coat)
      item.extensions = {
        [clear]: { clearcoatFactor: extra.coat, clearcoatRoughnessFactor: 0.145 },
      }
    if (extra.satin) item.extensions = { [spec]: { specularFactor: 0.095 } }
    if (extra.normal) item.normalTexture = { ...texture(extra.normal), scale: 0.75 }
    mats[name] = gltf.materials.push(item) - 1
  }
  const white = [1, 1, 1],
    charcoal = [0.008, 0.009, 0.011]
  material('Paint', [1, 0.188, 0], 0.52, 0.23, '', { coat: 0.83 })
  material('Carbon', [0.45, 0.48, 0.55], 0.0, 0.71, 'carbon1.jpeg', { satin: true })
  material('InteriorCarbon', [0.74, 0.76, 0.8], 0.33, 0.44, 'carbon1.jpeg')
  material('Gloss', [0.004, 0.005, 0.007], 0.34, 0.247, '', { coat: 0.52 })
  material('Matte', charcoal, 0.21, 0.52)
  material('Plastics', white, 0.15, 0.52, 'Plastics_D.png')
  material('Mechanicals', white, 0.47, 0.41, 'Mechanicals_D.png')
  material('Chrome', [0.61, 0.64, 0.67], 0.91, 0.205)
  material('WindowEdge', [0.003, 0.003, 0.004], 0.14, 0.153, '', { coat: 0.73 })
  material('Glass', [0.009, 0.016, 0.024], 0.19, 0.115, '', { coat: 0.8, opacity: 0.64 })
  material('Lens', [0.019, 0.023, 0.036], 0.21, 0.14, '', { coat: 0.31, opacity: 0.051 })
  material('Mirror', [0.75, 0.77, 0.82], 0.96, 0.085)
  material('Rim', [0.13, 0.14, 0.16], 0.79, 0.26)
  material('Tyre', [0.39, 0.4, 0.405], 0.065, 0.71, 'Gomma_Base.png', {
    normal: 'Gomma_BAse_NM.png',
  })
  material('Brake_Disk', [0.145, 0.145, 0.143], 0.69, 0.47)
  material('Brake_Caliper', white, 0.29, 0.31, 'Brake_Calipers_D.png')
  material('Grid', white, 0.05, 0.71, 'Grid1_D.png', { satin: true })
  material('Grille', white, 0.4, 0.35, 'Grid2_D.png', { mask: 0.32 })
  material('Details', white, 0.51, 0.28, 'Details_D.png')
  material('Seams', white, 0.09, 0.57, 'cuciture.png', { mask: 0.31 })
  material('Display', white, 0.05, 0.45, 'Decals.png', { emission: [0.74, 0.75, 0.78] })
  material('Decals', white, 0.24, 0.43, 'Decals.png', { mask: 0.34 })
  material('Aluminium', [0.36, 0.38, 0.4], 0.76, 0.39)
  material('Leather', [0.19, 0.19, 0.21], 0.02, 0.59, 'leather.png')
  material('Alcantara', [0.08, 0.08, 0.09], 0.01, 0.91, 'Velvet.png')
  material('Carpet', [0.08, 0.08, 0.08], 0, 0.9, 'Carpet.png')
  material('SeatBelts', white, 0.035, 0.71, 'Cockpit_Belt.png')
  material('Speakers', [0.028, 0.029, 0.031], 0.26, 0.63)
  material('Rubber', [0.021, 0.024, 0.027], 0.06, 0.73)
  material('Trim', [0.015, 0.017, 0.019], 0.21, 0.46)
  material('Beam', [0.34, 0.39, 0.44], 0.25, 0.14, '', { emission: [0.8, 0.91, 1] })
  material('DRL', [0.27, 0.31, 0.36], 0.32, 0.18, '', { emission: [0.79, 0.87, 1] })
  material('Tail', [0.41, 0.002, 0.001], 0.2, 0.29, '', { emission: [1, 0.001, 0] })
  material('Marker', [0.28, 0.001, 0.002], 0.23, 0.24, '', { emission: [1, 0.002, 0] })
  material('Taillights', white, 0.24, 0.22, 'Taillights_D_B.png')

  const groups = {}
  for (const { group, translation, mat, count, indexCount, start } of batches) {
    if (!groups[group]) {
      const mesh = gltf.meshes.push({ name: group + 'Parts', primitives: [] }) - 1
      groups[group] = gltf.meshes[mesh]
      gltf.scenes[0].nodes.push(gltf.nodes.push({ name: group, mesh, translation }) - 1)
    }
    const primitive = groups[group].primitives
    const values = new Float32Array(raw.buffer, raw.byteOffset + start, count * 8)
    const indices = new Uint32Array(
      raw.buffer,
      raw.byteOffset + start + count * 32,
      indexCount,
    ).slice()
    const [remap, n] = codec.reorderMesh(indices, true, true)
    if (n !== count || mats[mat] === undefined) throw Error('Invalid data for ' + mat)
    const sorted = new Float32Array(count * 8)
    const min = [Infinity, Infinity, Infinity],
      max = [-Infinity, -Infinity, -Infinity]
    for (let i = 0; i < count; i++) {
      sorted.set(values.subarray(i * 8, i * 8 + 8), remap[i] * 8)
      for (let k = 0; k < 3; k++) {
        const v = values[i * 8 + k]
        min[k] = Math.min(min[k], v)
        max[k] = Math.max(max[k], v)
      }
    }
    const bufferView = view(sorted, count, 32, 34962)
    const attribute = (type, byteOffset, info = {}) =>
      gltf.accessors.push({ type, bufferView, byteOffset, componentType: 5126, count, ...info }) - 1
    const attributes = {
      POSITION: attribute('VEC3', 0, { min, max }),
      NORMAL: attribute('VEC3', 12),
      TEXCOORD_0: attribute('VEC2', 24),
    }
    const small = count < 65535
    const indexView = view(
      small ? new Uint16Array(indices) : indices,
      indexCount,
      small ? 2 : 4,
      34963,
    )
    const indexAccessor =
      gltf.accessors.push({
        bufferView: indexView,
        count: indexCount,
        componentType: small ? 5123 : 5125,
        type: 'SCALAR',
      }) - 1
    primitive.push({ attributes, indices: indexAccessor, material: mats[mat] })
  }
  gltf.buffers.push({ byteLength })
  if (compressed)
    gltf.buffers.push({ byteLength: decodedLength, extensions: { [ext]: { fallback: true } } })
  const json = Buffer.from(JSON.stringify(gltf))
  const jsonLength = Math.ceil(json.length / 4) * 4
  const total = 28 + jsonLength + byteLength
  const header = Buffer.from(new Uint32Array([0x46546c67, 2, total, jsonLength, 0x4e4f534a]).buffer)
  const binary = Buffer.from(new Uint32Array([byteLength, 0x004e4942]).buffer)
  const data = Buffer.concat([
    header,
    json,
    Buffer.alloc(jsonLength - json.length, 32),
    binary,
    ...parts,
  ])
  if (data.length !== total) throw Error('Invalid length')
  const path = compressed ? 'p1.glb' : 'p1-uncompressed.glb'
  write(path, data)
  console.log(path, total)
}
build(false)
build(true)

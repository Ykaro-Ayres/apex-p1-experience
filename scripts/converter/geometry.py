"""Bake the supplied Cinema 4D FBX into four animated groups in car space.

Run with Blender 4.3.2 in a fresh working directory containing p1.fbx and textures/.
"""

import json
from collections import defaultdict
from pathlib import Path

import bpy
import numpy as np

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(
    filepath=str(Path("p1.fbx").resolve()), use_image_search=False, use_anim=False
)

# Blender world to glTF coordinate system. Nose +X, driver to -Z, up +Y.
BASIS = np.array([[0, -1, 0], [0, 0, 1], [-1, 0, 0]], dtype=float)
MATERIALS = {
    "Carpaint": "Paint",
    "Carpaint_Black": "Gloss",
    "Carbon_Mult50": "Carbon",
    "INT_carbon": "InteriorCarbon",
    "Windows": "WindowEdge",
    "Windows_alpha": "Glass",
    "Clear_Glass": "Lens",
    "INT_Cuciture": "Seams",
    "INT_Skin_A": "Leather",
    "INT_Carpet": "Carpet",
    "INT_Velvet": "Alcantara",
    "INT_METAL_Aluminium": "Aluminium",
    "INT_DISPLAY": "Display",
    "IN_Cinture": "SeatBelts",
    "INT_PLASTIC_Black": "Trim",
    "INT_PLASTIC_Rubber": "Rubber",
    "INT_PLASTIC_Speakers": "Speakers",
    "Grid1_Mult70": "Grid",
    "Grid2": "Grille",
    "Matte_Black": "Matte",
}
UNMAPPED = {
    "Gloss", "Matte", "WindowEdge", "Glass", "Mirror", "Chrome", "Rubber",
    "Beam", "DRL", "Speakers", "Lens", "Aluminium", "Rim", "Trim", "Brake_Disk",
}
# The hinges are visual approximations in metres. The wing translates vertically.
PIVOTS = {
    "Chassis": [0, 0, 0],
    "DoorR": [0.885, 0.758, 0.702],
    "DoorL": [0.885, 0.758, -0.702],
    "Wing": [0, 0, 0],
}


def describe(obj):
    material = obj.active_material.name
    name = obj.name
    # Remove duplicate glazing and the fastened version of the driver's belt.
    if name.startswith((
        "polymsh_extracted_SUB", "polymsh_extracted11_", "polymsh_extracted12_", "CINTURE_ON"
    )):
        return None
    group = "Chassis"
    if name.startswith(("polymsh5_SUB", "GEO_DOOR_L_")):
        group = "DoorL"
    if name.startswith(("GEO_DOOR_RR_", "GEO_DOOR_R1_")):
        group = "DoorR"
    if name.startswith("g_Wing_"):
        group = "Wing"
    if name.startswith("LIGHT_BRAKE_"):
        material = "Tail" if name in ("LIGHT_BRAKE_0_2", "LIGHT_BRAKE_1_2") else "Marker"
    if name == "LIGHT_1_2":
        material = "DRL"
    if name == "LIGHT_0_2":
        material = "Beam"
    if material.startswith("INT_Decals"):
        material = "Decals"
    return group, MATERIALS.get(material, material)


def array(source, key, width, dtype=np.float32):
    result = np.empty(len(source) * width, dtype=dtype)
    source.foreach_get(key, result)
    return result.reshape((-1, width))


def extract(obj):
    geometry = obj.data
    assert len(geometry.materials) == 1
    geometry.calc_loop_triangles()
    world = np.array(obj.matrix_world, dtype=float)
    transform = BASIS @ world[:3, :3]
    offset = BASIS @ world[:3, 3]
    vertex = array(geometry.vertices, "co", 3) @ transform.T + offset
    corners = array(geometry.loops, "vertex_index", 1, np.int32).reshape(-1)
    normal = array(geometry.corner_normals, "vector", 3) @ np.linalg.inv(transform)
    normal /= np.maximum(np.linalg.norm(normal, axis=1, keepdims=True), 1e-9)
    # The atlas V coordinates occupy [1, 2] in the supplied FBX.
    uv = array(geometry.uv_layers.active.data, "uv", 2)
    uv[:, 1] = 2.0 - uv[:, 1]
    triangles = array(geometry.loop_triangles, "loops", 3, np.int32)
    if np.linalg.det(transform) < 0:
        triangles = triangles[:, ::-1]
    return np.column_stack((vertex[corners], normal, uv))[triangles.reshape(-1)]


def bake_uvs(a, material):
    # Keep a continuous weave between doors and fixed surfaces, replacing
    # the C4D-specific cubic mapping with a portable value for each corner.
    if material in ("Paint", "Carbon", "InteriorCarbon"):
        a[:, 6] = (a[:, 0] + a[:, 2] * 0.77) * 7
        a[:, 7] = (a[:, 1] - a[:, 2] * 0.83) * 7
    if material == "Grid":
        a[:, 6] *= 38
        a[:, 7] *= 99
    if material == "Grille":
        a[:, 6] *= 8
        a[:, 7] *= 20
    if material in ("Alcantara", "Leather", "Carpet"):
        a[:, 6:] *= 9
    if material in UNMAPPED:
        a[:, 6:] = 0


def weld(a):
    # Shared corners retain authored seams and split normals.
    assert np.isfinite(a).all()
    a[:, :3] = np.rint(a[:, :3] * 131072.0) / 131072.0
    a[:, 3:6] = np.rint(a[:, 3:6] * 8192.0) / 8192.0
    a[:, 6:] = np.rint(a[:, 6:] * 32768.0) / 32768.0
    # Drop zero-area rim details and repair undefined decal normals.
    faces = a.reshape(-1, 3, 8)
    points = faces[:, :, :3]
    cross = np.cross(points[:, 1] - points[:, 0], points[:, 2] - points[:, 0])
    length = np.linalg.norm(cross, axis=1)
    keep = length > 1e-13
    bad = np.linalg.norm(faces[:, :, 3:6], axis=2) < 0.5
    safe = cross / np.maximum(1e-13, length[:, None])
    faces[:, :, 3:6] = np.where(bad[:, :, None], safe[:, None, :], faces[:, :, 3:6])
    kept = faces[keep].reshape(-1, 8)
    return np.unique(kept.astype("<f4"), axis=0, return_inverse=True)


parts = defaultdict(list)
for obj in bpy.context.scene.objects:
    if obj.type != "MESH":
        continue
    tag = describe(obj)
    if tag:
        parts[tag].append(extract(obj))

lo = np.min([a[:, :3].min(0) for batch in parts.values() for a in batch], axis=0)
hi = np.max([a[:, :3].max(0) for batch in parts.values() for a in batch], axis=0)
center = (lo + hi) / 2
center[1] = lo[1]
scale = 4.59 / (hi[0] - lo[0])
print("bounds in m", (lo - center) * scale, (hi - center) * scale)
manifest = []
with open("batches.bin", "wb") as stream:
    for (group, mat), batch in sorted(parts.items()):
        a = np.concatenate(batch)
        a[:, :3] = (a[:, :3] - center) * scale
        bake_uvs(a, mat)
        a[:, :3] -= PIVOTS[group]
        unique, indices = weld(a)
        manifest.append({
            "group": group,
            "translation": PIVOTS[group],
            "mat": mat,
            "count": len(unique),
            "indexCount": indices.size,
            "start": stream.tell(),
        })
        unique.tofile(stream)
        indices.astype("<u4").tofile(stream)
Path("batches.json").write_text(json.dumps(manifest))
print(len(manifest), "primitives")
print(sum(x["indexCount"] // 3 for x in manifest), "triangles")
print(sum(x["count"] for x in manifest), "vertices")

"""Reproduce the CC BY-SA heart/lung subset, using Blender 4.2 LTS.

blender --background --factory-startup --threads 1 --python scripts/export-heart.py -- SOURCE.blend OUTPUT.glb
Source: Z-Anatomy/Models-of-human-anatomy, revision recorded in the asset README.
Only the named cardiovascular and lung objects are exported; no NC kidney/ear assets.
"""
import bpy
import sys
from mathutils import Matrix, Vector

source, destination = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.open_mainfile(filepath=source, load_ui=False, use_scripts=False)
names = {
    'Left atrium': 'left-atrium', 'Right atrium': 'right-atrium',
    'Left ventricle': 'left-ventricle', 'Right ventricle': 'right-ventricle',
    'Posterior leaflet of left atrioventricular valve': 'mitral-valve',
    'Inferior leaflet of right atrioventricular valve': 'tricuspid-valve',
    'Septal leaflet of right atrioventricular valve': 'tricuspid-valve',
    'Left coronary leaflet': 'aortic-valve', 'Right coronary leaflet': 'aortic-valve',
    'Non-coronary leaflet': 'aortic-valve',
    'Ascending aorta': 'aorta', 'Aortic arch': 'aorta',
    'Superior vena cava': 'vena-cava', 'Inferior vena cava (thoracic part)': 'vena-cava',
    'Pulmonary trunk': 'pulmonary-arteries', 'Bifurcation of pulmonary trunk': 'pulmonary-arteries',
    'Left pulmonary artery': 'pulmonary-arteries', 'Right pulmonary artery': 'pulmonary-arteries',
}
for side in ['Left', 'Right']:
    for level in ['superior', 'inferior']:
        names[f'{side} {level} pulmonary vein'] = 'pulmonary-veins'
for direction in ['Anterior', 'Left', 'Right']:
    names[f'{direction} semilunar leaflet of pulmonary valve'] = 'pulmonary-valve'
for name in ['Inferior papillary muscle of left ventricle', 'Inferior papillary muscle of right ventricle', 'Anterior papillary muscle of right ventricle', 'Septal papillary muscle of right ventricle']:
    names[name] = 'left-ventricle' if 'left' in name else 'right-ventricle'
for obj in bpy.data.objects:
    collections = {c.name for c in obj.users_collection}
    if obj.type in {'MESH', 'CURVE'} and not obj.name.endswith(('.j', '.t', '.g')):
        if 'Arteries of heart' in collections or 'Cardiac veins' in collections:
            names[obj.name] = 'coronary-vessels'
        if 'Lungs' in collections:
            names[obj.name] = 'lungs'
        # Include the real intrapulmonary vascular branches for circulation context.
        if 'Pulmonary arteries' in collections and obj.name not in names:
            names[obj.name] = 'pulmonary-arteries'
        if 'Pulmonary veins' in collections and obj.name not in names:
            names[obj.name] = 'pulmonary-veins'

graph = bpy.context.evaluated_depsgraph_get()
converted = []
center = Vector((0.022, -0.027, 1.30))
normalize = Matrix.Scale(60, 4) @ Matrix.Translation(-center)
for name, anatomy in names.items():
    original = bpy.data.objects.get(name)
    if original is None:
        raise RuntimeError(f'Missing source structure: {name}')
    evaluated = original.evaluated_get(graph)
    mesh = bpy.data.meshes.new_from_object(evaluated, depsgraph=graph)
    if len(mesh.polygons) == 0:
        continue
    mesh.transform(normalize @ original.matrix_world)
    # Evaluated anatomical geometry, smooth original surfaces; no remodelling.
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    mesh.materials.clear()
    obj = bpy.data.objects.new(name, mesh)
    obj['structureId'] = anatomy
    obj['sourceName'] = name
    obj['source'] = 'Z-Anatomy / BodyParts3D'
    obj['license'] = 'CC-BY-SA-4.0'
    converted.append(obj)

# Preserve the evaluated source annotation as a landmark, not a fabricated septum mesh.
original = bpy.data.objects['Interatrial septum.j']
evaluated = original.evaluated_get(graph)
locator_mesh = evaluated.to_mesh()
points = [normalize @ original.matrix_world @ vertex.co for vertex in locator_mesh.vertices]
evaluated.to_mesh_clear()
print('SEPTUM LOCATOR (Blender coordinates):', [list(p) for p in points])

# Export from a fresh scene so hidden source collections and label hooks cannot leak in.
scene = bpy.data.scenes.new('Anatomy Together cardiovascular subset')
bpy.context.window.scene = scene
for obj in converted:
    scene.collection.objects.link(obj)
    obj.select_set(True)
scene['copyright'] = 'Z-Anatomy / BodyParts3D. Adapted by Anatomy Together. CC BY-SA 4.0.'
bpy.ops.export_scene.gltf(filepath=destination, export_format='GLB', use_selection=True,
    export_extras=True, export_materials='NONE', export_animations=False,
    export_copyright=scene['copyright'])
print('EXPORTED', len(converted), 'anatomical meshes')

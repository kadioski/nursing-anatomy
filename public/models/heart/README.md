# Anatomical heart and lung subset

**Credit:** Z-Anatomy — The libre 3D atlas of anatomy, by Gauthier Kervyn, derived
from BodyParts3D — The Database Center for Life Science (original model by Kousaku
Okubo). Adapted for Anatomy Together. **CC BY-SA 4.0**.

## Source and license verification

- Source repository: https://github.com/Z-Anatomy/Models-of-human-anatomy
- Pinned revision: `56016ea6da9de755ee4229f61fafc2b313db66ff`
- Source archive: `Z-Anatomy.zip`, containing `Z-Anatomy/Startup.blend`.
- Source license: [UPSTREAM-LICENSE.txt](./UPSTREAM-LICENSE.txt), wording preserved
  from that revision's `License.txt`; trailing whitespace normalized for Git checks.
- Adapted model: [heart.glb](./heart.glb), licensed under
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Full legal code: [CC-BY-SA-4.0.txt](./CC-BY-SA-4.0.txt).
- Upstream requests the additional original credit: “BodyParts3D — The Database
  Center for Life Science — CC-BY-SA 2.1 Japan”. This notice is retained in the
  upstream license. Original license: https://creativecommons.org/licenses/by-sa/2.1/jp/.

Verified on 2026-11-09: CC BY-SA permits sharing and adaptation **including
commercial use**, provided attribution, license links, modification notices, and
share-alike licensing for the adapted material are retained. Do not imply author
endorsement or impose additional restrictions on the model. These model terms
are distinct from the application's original lesson text and implementation.

The atlas also contains separately attributed noncommercial kidney and inner-ear
assets. **Neither is included.** The export is an explicit subset of the heart,
cardiovascular vessels, and lung lobes from the BodyParts3D-derived anatomy.
No upstream definitions or atlas application code are copied.

## Modifications and reproduction

`scripts/export-heart.py` extracts named objects with Blender 4.2 LTS, evaluates
their existing modifiers/curves, preserves anatomical relationships and source
object names in GLB extras, and translates/uniformly scales the subset for display.
No primitive heart, reconstructed valve, or invented septum geometry is added.
Materials are supplied by the viewer to distinguish tissues and selection.
Cutaway is a runtime clipping plane; it does not change the downloadable mesh.
The step-by-step circulation guide is a teaching sequence, not measured haemodynamics.

Run with an independently obtained source blend file:

```sh
blender --background --factory-startup --threads 1 --python scripts/export-heart.py -- /path/to/Startup.blend public/models/heart/heart.glb
```

## Anatomical limits

The source has four chamber surfaces, three aortic cusps, three pulmonary cusps,
**one named mitral leaflet (posterior)** and **two named tricuspid leaflets
(inferior and septal)**. The anterior mitral and anterior tricuspid leaflets are
not independently present. It must not be described as a complete valve atlas.
Papillary muscles are retained; a complete chordal apparatus and conduction
system are not represented.

The septum is part of the chamber-wall anatomy, **not an independently segmented
mesh**. There is no separately selectable septum in this viewer. The export script
prints the source's interatrial septum annotation coordinates for reference only.

The cutaway reveals the source's chamber-wall and valve surfaces, not a
histological section or validated reconstruction of wall thickness. The lungs
are real lobar surfaces; alveoli and microscopic gas exchange are explained by
the circulation guide. Blood is always red in life; blue denotes lower oxygen
content by educational convention. Chamber colours distinguish tissue, not oxygen
content. The viewer defaults to approximate anatomical tissue colours with
procedural colour, roughness and fine bump variation; these are artistic shading,
not scanned tissue textures or additional anatomy. Educational colours remain
optional. A restrained warm highlight indicates selection. Lighting and material
changes are runtime-only; the downloadable geometry is unchanged.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { Box3, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { bones } from '../src/data/bones.js';
import { describeBone, isSkeletonContext, skeletonAssetSha256 } from '../src/features/skeletal/skeletonAsset.js';

const bytes = await readFile(new URL('../public/models/ecorche/ecorche.meshopt.glb', import.meta.url));
const json = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
const boneNodes = json.nodes.filter((node) => node.extras?.tissue === 'bone');

test('bundled anatomical GLB is the pinned licensed upstream asset and is self-contained', () => {
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF');
  assert.equal(bytes.readUInt32LE(4), 2);
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), skeletonAssetSha256);
  // Upstream Git blob ID from the pinned source tree, independent of our SHA256.
  assert.equal(createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex'), '72b73aaac9951876e889736128800dbf7674758a');
  assert.match(json.asset.copyright, /BodyParts3D.*Database Center for Life Science.*CC BY 4.0/);
  assert.match(json.asset.copyright, /Z-Anatomy.*Gauthier Kervyn.*CC BY-SA 4.0/);
  assert.ok(json.buffers.every((buffer) => !buffer.uri));
  assert.equal(json.images?.length || 0, 0);
});

test('every real bone has a stable identity and a valid nursing lesson, including facial bones', () => {
  assert.equal(boneNodes.length, 198);
  const mapped = boneNodes.map((node) => describeBone(node.extras));
  for (let i = 0; i < mapped.length; i++) {
    assert.ok(mapped[i], `Unmapped: ${boneNodes[i].name}`);
    assert.equal(mapped[i].label, boneNodes[i].extras.name);
    assert.ok(bones.some((bone) => bone.id === mapped[i].id));
  }
  assert.equal(new Set(mapped.map((bone) => bone.key)).size, mapped.length);
  assert.deepEqual(new Set(mapped.map((bone) => bone.id)), new Set(bones.map((bone) => bone.id)));
  const find = (name) => mapped.find((bone) => bone.label === name)?.id;
  assert.equal(find('Frontal bone'), 'cranium');
  assert.equal(find('Left maxilla'), 'facial-bones');
  assert.equal(find('Mandible'), 'mandible');
  assert.equal(find('Left scaphoid'), 'carpals');
  assert.equal(find('Navicular bone of right foot'), 'tarsals');
  assert.equal(describeBone({ layer: 'skeleton', tissue: 'bone', name: 'Unknown bone', fma: 'UNKNOWN' }), null);
});

test('source covers individual vertebrae, rib pairs, and hand/foot phalanges; context is not mislabelled as bone', () => {
  const count = (id) => boneNodes.filter((node) => describeBone(node.extras).id === id).length;
  assert.equal(count('ribs'), 24);
  assert.equal(count('vertebral-column'), 24);
  assert.equal(count('phalanges-hand'), 28);
  assert.equal(count('phalanges-foot'), 28);
  assert.equal(count('metacarpals'), 10);
  assert.equal(count('metatarsals'), 10);
  assert.equal(count('tarsals'), 14);
  // The source omits both triquetra. Preserve/report the source; do not create
  // replacement geometry or claim that it contains all 206 anatomical bones.
  assert.equal(count('carpals'), 14);
  for (const node of json.nodes.filter((node) => node.extras?.tissue !== 'bone')) assert.equal(describeBone(node.extras || {}), null);
  assert.ok(isSkeletonContext({ layer: 'skeleton', tissue: 'cartilage', name: 'Left first costal cartilage' }));
  assert.equal(isSkeletonContext({ layer: 'skeleton', tissue: 'eye', name: 'Left sclera' }), false);
});

test('actual compressed meshes decode locally with detailed nondegenerate geometry and anatomical proportions', async () => {
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  gltf.scene.updateMatrixWorld(true);
  const bounds = new Box3();
  let triangles = 0;
  gltf.scene.traverse((mesh) => {
    if (!mesh.isMesh || !describeBone(mesh.userData)) return;
    const box = new Box3().setFromObject(mesh);
    assert.ok([...box.min.toArray(), ...box.max.toArray()].every(Number.isFinite));
    assert.ok(box.getSize(new Vector3()).length() > 0);
    assert.ok(mesh.geometry.attributes.normal && mesh.geometry.attributes.color);
    triangles += mesh.geometry.index.count / 3;
    bounds.union(box);
  });
  assert.ok(triangles > 200_000, 'Must retain detailed source geometry');
  const size = bounds.getSize(new Vector3());
  assert.ok(size.y > 1.6 && size.y < 1.9, 'Adult reference in metres');
  assert.ok(size.x > 0.5 && size.z > 0.2);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Vector3 } from 'three';
import { heartStructures, circulationSteps } from '../src/data/heart.js';
import { loadHeart } from './helpers/realHeart.js';

test('shipped anatomical model has real surfaces and a source mapping for every learning entry', async () => {
  const { scene, asset } = await loadHeart();
  assert.match(asset.copyright, /Z-Anatomy.*BodyParts3D.*CC BY-SA 4.0/);
  const found = new Set();
  let triangles = 0;
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return;
    assert.ok(heartStructures.some((item) => item.id === mesh.userData.structureId), `Unmapped source: ${mesh.name}`);
    assert.ok(mesh.userData.sourceName);
    assert.equal(mesh.userData.license, 'CC-BY-SA-4.0');
    assert.ok(mesh.geometry.attributes.position.count > 30);
    triangles += mesh.geometry.index.count / 3;
    found.add(mesh.userData.structureId);
  });
  assert.deepEqual(found, new Set(heartStructures.map((item) => item.id)));
  assert.ok(triangles > 30_000, 'Expected detailed anatomical surfaces');
  const extent = new Box3().setFromObject(scene).getSize(new Vector3());
  assert.ok(extent.x > 0 && extent.y > 0 && extent.z > 0);
});

test('circulation teaching sequence connects both circuits in physiological order', () => {
  const order = circulationSteps.map((step) => step.id);
  assert.deepEqual(order, ['vena-cava', 'right-atrium', 'tricuspid-valve', 'right-ventricle', 'pulmonary-valve', 'pulmonary-arteries', 'lungs', 'pulmonary-veins', 'left-atrium', 'mitral-valve', 'left-ventricle', 'aortic-valve', 'aorta']);
  for (const step of circulationSteps) assert.ok(heartStructures.some((item) => item.id === step.id));
  assert.equal(circulationSteps[5].oxygen, 'lower');
  assert.equal(circulationSteps[7].oxygen, 'higher');
});

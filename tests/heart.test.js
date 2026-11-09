import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, PerspectiveCamera, Vector3 } from 'three';
import { heartStructures, circulationSteps } from '../src/data/heart.js';
import { loadHeart } from './helpers/realHeart.js';
import { isHeartContext } from '../src/features/cardiovascular/heartAsset.js';
import { fitHeartDistance } from '../src/features/cardiovascular/heartFraming.js';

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

test('heart framing keeps every source vertex visible on desktop and mobile through rotation and lung context', async () => {
  const { scene } = await loadHeart();
  scene.updateMatrixWorld(true);
  for (const context of [false, true]) {
    const points = [], bounds = new Box3();
    scene.traverse((mesh) => {
      if (!mesh.isMesh || (!context && !isHeartContext(mesh.userData))) return;
      bounds.union(new Box3().setFromObject(mesh));
      const position = mesh.geometry.attributes.position;
      for (let index = 0; index < position.count; index++) points.push(new Vector3().fromBufferAttribute(position, index).applyMatrix4(mesh.matrixWorld));
    });
    const center = bounds.getCenter(new Vector3());
    for (const aspect of [764 / 560, 308 / 420]) {
      for (const direction of [new Vector3(0, 0, 1), new Vector3(0, 0, -1), new Vector3(1, 0, 0), new Vector3(1, 1, 1).normalize(), new Vector3(0, 1, 0.13).normalize()]) {
        const camera = new PerspectiveCamera(36, aspect, 0.1, 150);
        camera.position.copy(center).addScaledVector(direction, fitHeartDistance(points, center, aspect, camera.fov, direction));
        camera.lookAt(center);
        camera.updateMatrixWorld(true);
        const projected = new Vector3();
        for (const point of points) {
          projected.copy(point).project(camera);
          assert.ok(Math.abs(projected.x) < 0.95 && Math.abs(projected.y) < 0.95 && Math.abs(projected.z) < 1, 'Source vertex must fit with a visible margin');
        }
      }
    }
  }
});

import { readFile } from 'node:fs/promises';
import { Box3, Group, PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { describeBone, isSkeletonContext } from '../../src/features/skeletal/skeletonAsset.js';

// Locate visible source-mesh triangle centres offline. Browser tests still send
// real pointer events to the production canvas and assert the resulting UI;
// there is no application test hook or programmatic selection shortcut.
const reference = (async () => {
  const bytes = await readFile(new URL('../../public/models/ecorche/ecorche.meshopt.glb', import.meta.url));
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  scene.updateMatrixWorld(true);
  const meshes = [];
  const bounds = new Box3();
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return;
    if (describeBone(mesh.userData)) meshes.push(mesh);
    if (describeBone(mesh.userData) || isSkeletonContext(mesh.userData)) bounds.union(new Box3().setFromObject(mesh));
  });
  const group = new Group();
  const scale = 10.7 / bounds.getSize(new Vector3()).y;
  group.scale.setScalar(scale);
  group.position.copy(bounds.getCenter(new Vector3()).multiplyScalar(-scale));
  group.add(scene);
  group.updateMatrixWorld(true);
  return meshes;
})();

export async function findBoneTarget(label, width, height) {
  const meshes = await reference;
  const mesh = meshes.find((mesh) => mesh.userData.name === label);
  if (!mesh) throw new Error(`No source bone: ${label}`);
  const camera = new PerspectiveCamera(36, width / height, 0.1, 100);
  camera.position.set(0, 0.1, Math.max(18.5, 6 / camera.aspect));
  camera.lookAt(0, 0.1, 0);
  camera.updateMatrixWorld(true);
  const ray = new Raycaster();
  const position = mesh.geometry.attributes.position;
  const index = mesh.geometry.index;
  const vertex = new Vector3();
  const safelyInside = (center) => {
    // Avoid subpixel triangle silhouettes: native input coordinates can round
    // differently from a mathematical ray, particularly on touch devices.
    for (const [dx, dy] of [[0, 0], [-0.7, 0], [0.7, 0], [0, -0.7], [0, 0.7]]) {
      ray.setFromCamera(new Vector2(center.x + 2 * dx / width, center.y + 2 * dy / height), camera);
      if (ray.intersectObjects(meshes, false)[0]?.object !== mesh) return false;
    }
    return true;
  };
  for (let triangle = 0; triangle < index.count; triangle += 3) {
    const center = new Vector3();
    for (let corner = 0; corner < 3; corner++) center.add(vertex.fromBufferAttribute(position, index.getX(triangle + corner)));
    center.multiplyScalar(1 / 3).applyMatrix4(mesh.matrixWorld).project(camera);
    if (Math.abs(center.x) > 0.95 || Math.abs(center.y) > 0.95) continue;
    if (safelyInside(center)) return { x: (center.x + 1) * width / 2, y: (1 - center.y) * height / 2 };
  }
  throw new Error(`No visible anterior surface for ${label}`);
}

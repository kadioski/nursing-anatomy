import { readFile } from 'node:fs/promises';
import { Box3, DoubleSide, Group, PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { isHeartContext } from '../../src/features/cardiovascular/heartAsset.js';
import { fitHeartDistance } from '../../src/features/cardiovascular/heartFraming.js';

export async function loadHeart() {
  const bytes = await readFile(new URL('../../public/models/heart/heart.glb', import.meta.url));
  return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
}

// Resolve a real, visible source triangle offline, then send native pointer
// events to its projected position in the production canvas.
export async function findHeartTarget(id, width, height) {
  const { scene } = await loadHeart();
  const meshes = [];
  const bounds = new Box3();
  scene.updateMatrixWorld(true);
  scene.traverse((mesh) => {
    if (mesh.isMesh && isHeartContext(mesh.userData)) {
      meshes.push(mesh);
      mesh.material.side = DoubleSide;
      bounds.union(new Box3().setFromObject(mesh));
    }
  });
  const group = new Group();
  const scale = 9 / bounds.getSize(new Vector3()).y;
  group.scale.setScalar(scale);
  group.position.copy(bounds.getCenter(new Vector3()).multiplyScalar(-scale));
  group.add(scene);
  group.updateMatrixWorld(true);
  const points = [];
  for (const mesh of meshes) {
    const position = mesh.geometry.attributes.position;
    for (let index = 0; index < position.count; index++) points.push(new Vector3().fromBufferAttribute(position, index).applyMatrix4(mesh.matrixWorld));
  }
  const camera = new PerspectiveCamera(36, width / height, 0.1, 150);
  camera.position.z = fitHeartDistance(points, new Vector3(), camera.aspect, camera.fov);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld(true);
  const ray = new Raycaster();
  for (const mesh of meshes.filter((item) => item.userData.structureId === id)) {
    const position = mesh.geometry.attributes.position;
    const indices = mesh.geometry.index;
    const vertex = new Vector3();
    for (let index = 0; index < indices.count; index += 3) {
      const center = new Vector3();
      for (let corner = 0; corner < 3; corner++) center.add(vertex.fromBufferAttribute(position, indices.getX(index + corner)));
      center.multiplyScalar(1 / 3).applyMatrix4(mesh.matrixWorld).project(camera);
      if (Math.abs(center.x) > 0.92 || Math.abs(center.y) > 0.92) continue;
      const inside = [[0, 0], [0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]].every(([dx, dy]) => {
        ray.setFromCamera(new Vector2(center.x + 2 * dx / width, center.y + 2 * dy / height), camera);
        return ray.intersectObjects(meshes, false)[0]?.object === mesh;
      });
      if (inside) return { x: (center.x + 1) * width / 2, y: (1 - center.y) * height / 2 };
    }
  }
  throw new Error(`No visible anterior heart surface for ${id}`);
}

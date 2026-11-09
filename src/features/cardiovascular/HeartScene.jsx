import { useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { Box3, DoubleSide, MeshPhysicalMaterial, Plane, Vector3 } from 'three';
import { heartStructures } from '../../data/heart';
import { heartAssetPath, isHeartContext } from './heartAsset';

export default function HeartScene({ selected, onSelect, hovered, onHover, cutaway, depth, context, controlsRef, onReady, onViewChange, onContextLost }) {
  const { scene } = useGLTF(`${import.meta.env.BASE_URL}${heartAssetPath}`, false);
  const { camera, gl, size, invalidate } = useThree();
  const orbit = useRef();
  const model = useMemo(() => {
    const object = scene.clone(true);
    const meshes = [];
    const heartBounds = new Box3();
    const allBounds = new Box3();
    object.updateMatrixWorld(true);
    object.traverse((mesh) => {
      if (!mesh.isMesh) return;
      const structure = heartStructures.find((item) => item.id === mesh.userData.structureId);
      if (!structure) throw new Error(`Unmapped heart structure: ${mesh.userData.sourceName}`);
      const coronaryVein = structure.id === 'coronary-vessels' && /vein|sinus/i.test(mesh.userData.sourceName);
      mesh.material = new MeshPhysicalMaterial({ color: coronaryVein ? '#697cac' : structure.color, roughness: 0.47, metalness: 0, clearcoat: 0.22, clearcoatRoughness: 0.55, side: DoubleSide });
      mesh.userData.displayColor = mesh.material.color.clone();
      mesh.userData.isHeart = isHeartContext(mesh.userData);
      allBounds.union(new Box3().setFromObject(mesh));
      if (mesh.userData.isHeart) heartBounds.union(new Box3().setFromObject(mesh));
      meshes.push(mesh);
    });
    const scale = 9 / heartBounds.getSize(new Vector3()).y;
    const offset = heartBounds.getCenter(new Vector3()).multiplyScalar(-scale);
    // The display transform is uniform: original anatomical relationships persist.
    const worldHeart = heartBounds.clone();
    worldHeart.min.multiplyScalar(scale).add(offset);
    worldHeart.max.multiplyScalar(scale).add(offset);
    const worldAll = allBounds.clone();
    worldAll.min.multiplyScalar(scale).add(offset);
    worldAll.max.multiplyScalar(scale).add(offset);
    return { object, meshes, scale, offset, worldHeart, worldAll, plane: new Plane(new Vector3(0, 0, -1), 0) };
  }, [scene]);
  const bounds = context ? model.worldAll : model.worldHeart;
  const center = useMemo(() => bounds.getCenter(new Vector3()), [bounds]);
  const distance = Math.max(bounds.getSize(new Vector3()).y, bounds.getSize(new Vector3()).x / (size.width / size.height)) / (2 * Math.tan(camera.fov * Math.PI / 360)) * 1.23;

  useEffect(() => {
    camera.position.copy(center).add(new Vector3(0, 0, distance));
    orbit.current.target.copy(center);
    orbit.current.update();
    invalidate();
    onReady();
  }, [camera, center, distance, invalidate, onReady]);

  useEffect(() => {
    model.plane.constant = model.worldHeart.max.z - (model.worldHeart.max.z - model.worldHeart.min.z) * depth / 100;
    for (const mesh of model.meshes) {
      const id = mesh.userData.structureId;
      const lung = id === 'lungs';
      mesh.visible = context || mesh.userData.isHeart;
      const active = id === selected;
      mesh.material.color.copy(mesh.userData.displayColor);
      mesh.material.emissive.set(active ? '#0f746d' : id === hovered ? '#78463e' : '#000000');
      mesh.material.emissiveIntensity = active ? 0.5 : 0.16;
      if (active && !lung) mesh.material.color.set('#55b8a4');
      mesh.material.transparent = lung;
      mesh.material.opacity = lung ? active ? 0.3 : 0.13 : 1;
      mesh.material.depthWrite = !lung;
      // Leave valves intact while sectioning the covering chamber/vessel walls.
      mesh.material.clippingPlanes = cutaway && !id.endsWith('-valve') && !lung ? [model.plane] : [];
      mesh.material.needsUpdate = true;
      // Ignore invisible meshes and discarded fragments when picking. This
      // prevents a clipped front wall from stealing clicks from exposed valves.
      const originalRaycast = Object.getPrototypeOf(mesh).raycast;
      mesh.raycast = function (raycaster, intersections) {
        if (!this.visible) return;
        const hits = [];
        originalRaycast.call(this, raycaster, hits);
        for (const hit of hits) {
          if (this.material.clippingPlanes.length && model.plane.distanceToPoint(hit.point) < 0) continue;
          // Transparent lungs provide context without hiding heart hit targets.
          if (lung && selected !== 'lungs') continue;
          intersections.push(hit);
        }
      };
    }
    invalidate();
  }, [model, context, cutaway, depth, selected, hovered, invalidate]);

  useEffect(() => () => model.meshes.forEach((mesh) => mesh.material.dispose()), [model]);
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event) => { event.preventDefault(); onContextLost(); };
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [gl, onContextLost]);

  useImperativeHandle(controlsRef, () => ({
    reset(view = 'front') {
      orbit.current.target.copy(center);
      camera.position.copy(center).add(new Vector3(view === 'side' ? distance : 0, 0, view === 'back' ? -distance : view === 'side' ? 0 : distance));
      orbit.current.update(); invalidate();
    },
    rotate(horizontal, vertical = 0) {
      const offset = camera.position.clone().sub(orbit.current.target);
      const radius = offset.length();
      const theta = Math.atan2(offset.x, offset.z) + horizontal;
      const phi = Math.max(0.12, Math.min(Math.PI - 0.12, Math.acos(offset.y / radius) + vertical));
      camera.position.set(radius * Math.sin(phi) * Math.sin(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.cos(theta)).add(orbit.current.target);
      orbit.current.update(); invalidate();
    },
    zoom(factor) {
      const offset = camera.position.clone().sub(orbit.current.target);
      offset.setLength(Math.max(1.5, Math.min(85, offset.length() * factor)));
      camera.position.copy(orbit.current.target).add(offset);
      orbit.current.update(); invalidate();
    },
    focus() {
      model.object.updateWorldMatrix(true, true);
      const box = new Box3();
      for (const mesh of model.meshes) if (mesh.visible && mesh.userData.structureId === selected) box.union(new Box3().setFromObject(mesh));
      if (box.isEmpty()) return;
      const target = box.getCenter(new Vector3());
      const extent = box.getSize(new Vector3());
      const fit = Math.max(extent.y, extent.x / camera.aspect, extent.z) / (2 * Math.tan(camera.fov * Math.PI / 360)) * 1.5;
      const direction = camera.position.clone().sub(orbit.current.target).normalize();
      orbit.current.target.copy(target);
      camera.position.copy(target).addScaledVector(direction, Math.max(1.5, fit));
      orbit.current.update(); invalidate();
    },
  }), [camera, center, distance, invalidate, model, selected]);

  return <>
    <ambientLight intensity={0.7} />
    <hemisphereLight args={['#fff4eb', '#66596a', 1.2]} />
    <directionalLight position={[4, 6, 9]} intensity={2.6} color="#fff1e6" />
    <directionalLight position={[-5, 1, 3]} intensity={0.9} color="#d4e4ff" />
    <directionalLight position={[1, 3, -6]} intensity={1.6} color="#ffc4bd" />
    <group scale={model.scale} position={model.offset}>
      <primitive object={model.object} dispose={null} onPointerOver={(event) => { event.stopPropagation(); onHover(event.object.userData.structureId); }} onPointerOut={() => onHover(null)} onClick={(event) => { event.stopPropagation(); if (event.delta <= 5) onSelect(event.object.userData.structureId); }} />
    </group>
    <OrbitControls ref={orbit} makeDefault enableDamping={false} minDistance={1.5} maxDistance={85} minPolarAngle={0.12} maxPolarAngle={Math.PI - 0.12} rotateSpeed={0.7} onStart={() => onHover(null)} onChange={() => {
      const angle = Math.atan2(camera.position.x - orbit.current.target.x, camera.position.z - orbit.current.target.z);
      onViewChange(Math.abs(angle) < 0.12 ? 'Anterior view' : Math.abs(angle) > Math.PI - 0.12 ? 'Posterior view' : 'Rotated view');
    }} />
  </>;
}

import { useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { Box3, Plane, PMREMGenerator, Vector3 } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { heartStructures } from '../../data/heart';
import { heartAssetPath, isHeartContext } from './heartAsset';
import { createHeartMaterial } from './heartMaterials';
import { fitHeartDistance } from './heartFraming';

export default function HeartScene({ selected, onSelect, hovered, onHover, cutaway, depth, context, educational, controlsRef, onReady, onViewChange, onContextLost }) {
  const { scene } = useGLTF(`${import.meta.env.BASE_URL}${heartAssetPath}`, false);
  const { camera, gl, scene: renderScene, size, invalidate } = useThree();
  const orbit = useRef();
  const autoFrame = useRef(true);
  const lastRadius = useRef(null);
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
      mesh.material = createHeartMaterial(structure, mesh.userData.sourceName);
      mesh.castShadow = structure.id !== 'lungs';
      mesh.receiveShadow = structure.id !== 'lungs';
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
    const heartPoints = [], allPoints = [];
    for (const mesh of meshes) {
      const position = mesh.geometry.attributes.position;
      for (let i = 0; i < position.count; i++) {
        const point = new Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).multiplyScalar(scale).add(offset);
        allPoints.push(point);
        if (mesh.userData.isHeart) heartPoints.push(point);
      }
    }
    return { object, meshes, scale, offset, worldHeart, worldAll, heartPoints, allPoints, plane: new Plane(new Vector3(0, 0, -1), 0) };
  }, [scene]);
  const bounds = context ? model.worldAll : model.worldHeart;
  const center = useMemo(() => bounds.getCenter(new Vector3()), [bounds]);
  const points = context ? model.allPoints : model.heartPoints;
  const distance = useMemo(() => fitHeartDistance(points, center, size.width / size.height, camera.fov), [points, center, size.width, size.height, camera.fov]);

  useEffect(() => {
    // Broad PBR reflections from Three's local room, with no HDR fetch.
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const environment = generator.fromScene(room, 0.04);
    const previous = renderScene.environment;
    renderScene.environment = environment.texture;
    room.dispose();
    generator.dispose();
    invalidate();
    return () => { renderScene.environment = previous; environment.dispose(); };
  }, [gl, renderScene, invalidate]);

  useEffect(() => {
    autoFrame.current = true;
    lastRadius.current = distance;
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
      mesh.material.color.copy(mesh.material.userData[educational ? 'educationalColor' : 'anatomicalColor']);
      if (active || id === hovered) mesh.material.color.multiplyScalar(active ? 1.12 : 1.06);
      mesh.material.emissive.set('#9a6347');
      mesh.material.emissiveIntensity = active ? 0.025 : id === hovered ? 0.01 : 0;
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
  }, [model, context, cutaway, depth, selected, hovered, educational, invalidate]);

  useEffect(() => () => model.meshes.forEach((mesh) => mesh.material.dispose()), [model]);
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event) => { event.preventDefault(); onContextLost(); };
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [gl, onContextLost]);

  useImperativeHandle(controlsRef, () => ({
    reset(view = 'front') {
      const direction = new Vector3(view === 'side' ? 1 : 0, 0, view === 'back' ? -1 : view === 'side' ? 0 : 1);
      const fit = fitHeartDistance(points, center, camera.aspect, camera.fov, direction);
      autoFrame.current = true;
      lastRadius.current = fit;
      orbit.current.target.copy(center);
      camera.position.copy(center).addScaledVector(direction, fit);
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
      autoFrame.current = false;
      const offset = camera.position.clone().sub(orbit.current.target);
      offset.setLength(Math.max(1.5, Math.min(85, offset.length() * factor)));
      camera.position.copy(orbit.current.target).add(offset);
      orbit.current.update(); invalidate();
    },
    focus() {
      autoFrame.current = false;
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
  }), [camera, center, points, invalidate, model, selected]);

  return <>
    <ambientLight intensity={0.18} />
    <hemisphereLight args={['#f7ede4', '#55454a', 0.3]} />
    <directionalLight position={[-5, 7, 9]} intensity={2.1} color="#fff0e3" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-13} shadow-camera-right={13} shadow-camera-top={13} shadow-camera-bottom={-13} shadow-camera-near={0.5} shadow-camera-far={40} shadow-normalBias={0.025} shadow-bias={-0.0001} shadow-radius={2} />
    <directionalLight position={[6, 0, 5]} intensity={0.45} color="#e5eaff" />
    <directionalLight position={[2, 4, -7]} intensity={1} color="#fff0e4" />
    <group scale={model.scale} position={model.offset}>
      <primitive object={model.object} dispose={null} onPointerOver={(event) => { event.stopPropagation(); onHover(event.object.userData.structureId); }} onPointerOut={() => onHover(null)} onClick={(event) => { event.stopPropagation(); if (event.delta <= 5) onSelect(event.object.userData.structureId); }} />
    </group>
    <OrbitControls ref={orbit} makeDefault enableDamping={false} minDistance={1.5} maxDistance={85} minPolarAngle={0.12} maxPolarAngle={Math.PI - 0.12} rotateSpeed={0.7} onStart={() => onHover(null)} onChange={() => {
      // Keep the fitted model inside the frame while orbiting. An intentional
      // zoom or pan opts out until Reset, preserving close-up study controls.
      if (autoFrame.current) {
        const offset = camera.position.clone().sub(orbit.current.target);
        if ((lastRadius.current !== null && Math.abs(offset.length() - lastRadius.current) > 0.001) || orbit.current.target.distanceTo(center) > 0.001) {
          autoFrame.current = false;
        } else {
          const direction = offset.normalize();
          const fit = fitHeartDistance(points, center, camera.aspect, camera.fov, direction);
          camera.position.copy(center).addScaledVector(direction, fit);
          camera.updateMatrixWorld();
          lastRadius.current = fit;
          invalidate();
        }
      }
      const angle = Math.atan2(camera.position.x - orbit.current.target.x, camera.position.z - orbit.current.target.z);
      onViewChange(Math.abs(angle) < 0.12 ? 'Anterior view' : Math.abs(angle) > Math.PI - 0.12 ? 'Posterior view' : 'Rotated view');
    }} />
  </>;
}

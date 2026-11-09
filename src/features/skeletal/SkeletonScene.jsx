import { useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { Box3, Vector3 } from 'three';
import { describeBone, isSkeletonContext, skeletonAssetPath } from './skeletonAsset';

export default function SkeletonScene({ selected, selectedMesh, onSelectionResolved, hovered, onHover, onPick, controlsRef, onReady, onViewChange, onContextLost }) {
  const orbit = useRef();
  const { camera, size, gl, invalidate } = useThree();
  // Meshopt decoding is bundled locally by Drei; Draco/CDN loading is disabled.
  const { scene } = useGLTF(`${import.meta.env.BASE_URL}${skeletonAssetPath}`, false);
  const model = useMemo(() => {
    const object = scene.clone(true);
    const bones = [];
    const omitted = [];
    const bounds = new Box3();
    const sourceMaterial = scene.getObjectByProperty('isMesh', true).material;
    const materials = {
      normal: sourceMaterial.clone(),
      selected: sourceMaterial.clone(),
      hover: sourceMaterial.clone(),
    };
    materials.selected.color.set('#258e83');
    materials.hover.color.set('#8dbeb2');
    object.updateMatrixWorld(true);
    object.traverse((mesh) => {
      if (!mesh.isMesh) return;
      const bone = describeBone(mesh.userData);
      if (mesh.userData.tissue === 'bone' && !bone) throw new Error(`Unmapped anatomical bone: ${mesh.userData.name}`);
      mesh.visible = Boolean(bone || isSkeletonContext(mesh.userData));
      if (!mesh.visible) { omitted.push(mesh); return; }
      mesh.material = materials.normal;
      mesh.userData = { ...mesh.userData, anatomy: bone };
      bounds.union(new Box3().setFromObject(mesh));
      if (bone) bones.push(mesh);
    });
    // Remove hidden geometry from the instance as well as the rendered view:
    // Three.js raycasting can otherwise hit invisible muscle/eye surfaces.
    for (const mesh of omitted) mesh.removeFromParent();
    // Uniform display framing only; the source mesh geometry remains intact.
    const scale = 10.7 / bounds.getSize(new Vector3()).y;
    const offset = bounds.getCenter(new Vector3()).multiplyScalar(-scale);
    return { object, bones, materials, scale, offset };
  }, [scene]);
  const homeDistance = Math.max(18.5, 6 / (size.width / size.height));
  const pickedMesh = model.bones.find((mesh) => mesh.userData.anatomy.key === selectedMesh && mesh.userData.anatomy.id === selected);

  useEffect(() => {
    camera.position.set(0, 0.1, homeDistance);
    orbit.current.target.set(0, 0.1, 0);
    orbit.current.update();
    invalidate();
    onReady();
  }, [camera, homeDistance, invalidate, onReady]);

  useEffect(() => {
    for (const mesh of model.bones) {
      const bone = mesh.userData.anatomy;
      const active = bone.id === selected && (!pickedMesh || pickedMesh === mesh);
      mesh.material = active ? model.materials.selected : hovered === bone.key ? model.materials.hover : model.materials.normal;
    }
    invalidate();
    onSelectionResolved(pickedMesh?.userData.anatomy || null);
  }, [model, selected, hovered, invalidate, pickedMesh, onSelectionResolved]);

  // Geometry belongs to the useGLTF cache. Only our cloned materials are owned
  // by this mount, so navigating away and back does not dispose cached meshes.
  useEffect(() => () => Object.values(model.materials).forEach((material) => material.dispose()), [model]);

  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (event) => { event.preventDefault(); onContextLost(); };
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [gl, onContextLost]);

  useImperativeHandle(controlsRef, () => ({
    reset(view = 'front') {
      const distance = homeDistance;
      camera.position.set(view === 'side' ? distance : 0, 0.1, view === 'back' ? -distance : view === 'side' ? 0 : distance);
      orbit.current.target.set(0, 0.1, 0);
      orbit.current.update();
      invalidate();
    },
    rotate(horizontal, vertical = 0) {
      const controls = orbit.current;
      const offset = camera.position.clone().sub(controls.target);
      const radius = offset.length();
      const theta = Math.atan2(offset.x, offset.z) + horizontal;
      const phi = Math.max(0.12, Math.min(Math.PI - 0.12, Math.acos(offset.y / radius) + vertical));
      camera.position.set(radius * Math.sin(phi) * Math.sin(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.cos(theta)).add(controls.target);
      controls.update();
      invalidate();
    },
    zoom(factor) {
      const controls = orbit.current;
      const offset = camera.position.clone().sub(controls.target);
      offset.setLength(Math.max(controls.minDistance, Math.min(controls.maxDistance, offset.length() * factor)));
      camera.position.copy(controls.target).add(offset);
      controls.update();
      invalidate();
    },
    focus() {
      const controls = orbit.current;
      model.object.updateWorldMatrix(true, true);
      const bounds = new Box3();
      for (const mesh of model.bones) {
        if (pickedMesh ? mesh === pickedMesh : mesh.userData.anatomy.id === selected) bounds.union(new Box3().setFromObject(mesh));
      }
      if (bounds.isEmpty()) return;
      const center = bounds.getCenter(new Vector3());
      const size = bounds.getSize(new Vector3());
      const fit = Math.max(size.y, size.x / camera.aspect, size.z);
      const distance = Math.max(controls.minDistance, fit / (2 * Math.tan(camera.fov * Math.PI / 360)) * 1.3);
      const direction = camera.position.clone().sub(controls.target).normalize();
      controls.target.copy(center);
      camera.position.copy(center).addScaledVector(direction, distance);
      controls.update();
      invalidate();
    },
  }), [camera, homeDistance, invalidate, model, pickedMesh, selected]);

  return <>
    <ambientLight intensity={0.65} />
    <hemisphereLight args={['#ffffff', '#78867f', 1]} />
    <directionalLight position={[4, 7, 8]} intensity={2} />
    <directionalLight position={[-4, 2, -5]} intensity={1.2} color="#e4e4ff" />
    <group scale={model.scale} position={model.offset}>
      <primitive object={model.object} dispose={null}
        onPointerOver={(event) => {
          const bone = event.object.userData.anatomy;
          if (bone) { event.stopPropagation(); onHover(bone); }
        }}
        onPointerOut={() => onHover(null)}
        onClick={(event) => {
          const bone = event.object.userData.anatomy;
          if (bone) { event.stopPropagation(); if (event.delta <= 5) onPick(bone); }
        }} />
    </group>
    <OrbitControls ref={orbit} makeDefault enableDamping={false}
      minDistance={1.5} maxDistance={32} minPolarAngle={0.12} maxPolarAngle={Math.PI - 0.12}
      rotateSpeed={0.7} zoomSpeed={0.8}
      onStart={() => onHover(null)}
      onChange={() => {
        const angle = Math.atan2(camera.position.x - orbit.current.target.x, camera.position.z - orbit.current.target.z);
        onViewChange(Math.abs(angle) < 0.12 ? 'Anterior view' : Math.abs(angle) > Math.PI - 0.12 ? 'Posterior view' : 'Rotated view');
      }} />
  </>;
}

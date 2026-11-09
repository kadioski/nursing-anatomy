import { useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { CatmullRomCurve3, ExtrudeGeometry, MeshStandardMaterial, Path, Shape, Vector3 } from 'three';
import { skeletonModel } from './skeletonModel';

function Plate({ part, material }) {
  const geometry = useMemo(() => {
    const shape = new Shape(part.outline.map(([x, y]) => ({ x, y })));
    for (const hole of part.holes) shape.holes.push(new Path(hole.map(([x, y]) => ({ x, y }))));
    return new ExtrudeGeometry(shape, { depth: part.depth, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.025, bevelThickness: 0.02 });
  }, [part]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh position={part.position} geometry={geometry} material={material} />;
}

function CurvedBone({ part, material }) {
  const path = useMemo(() => new CatmullRomCurve3(part.points.map((point) => new Vector3(...point))), [part]);
  return <mesh material={material}><tubeGeometry args={[path, part.points.length === 2 ? 1 : 32, part.radius, 8, false]} /></mesh>;
}

function BoneMesh({ bone, selected, hovered, onHover, onPick, material }) {
  return (
    <group name={bone.key}
      onPointerOver={(event) => { event.stopPropagation(); onHover(bone); }}
      onPointerOut={() => onHover(null)}
      onClick={(event) => { event.stopPropagation(); if (event.delta <= 5) onPick(bone); }}
      userData={{ selected: selected === bone.id, hovered: hovered === bone.key }}>
      {bone.parts.map((part, i) => part.type === 'round'
        ? <mesh key={i} material={material} position={part.position} scale={part.scale}><sphereGeometry args={[1, 16, 12]} /></mesh>
        : part.type === 'curve' ? <CurvedBone key={i} part={part} material={material} /> : <Plate key={i} part={part} material={material} />)}
    </group>
  );
}

export default function SkeletonScene({ selected, hovered, onHover, onPick, controlsRef, onReady, onViewChange, onContextLost }) {
  const orbit = useRef();
  const { camera, size, gl, invalidate } = useThree();
  const materials = useMemo(() => ({
    bone: new MeshStandardMaterial({ color: '#e7ddc4', roughness: 0.65 }),
    selected: new MeshStandardMaterial({ color: '#53a99b', roughness: 0.5 }),
    hover: new MeshStandardMaterial({ color: '#b8cfc0', roughness: 0.55 }),
  }), []);
  const homeDistance = Math.max(18.5, 6 / (size.width / size.height));

  useEffect(() => {
    camera.position.set(0, 0.1, homeDistance);
    orbit.current.target.set(0, 0.1, 0);
    orbit.current.update();
    invalidate();
    onReady();
  }, [camera, homeDistance, invalidate, onReady]);

  useEffect(() => () => Object.values(materials).forEach((material) => material.dispose()), [materials]);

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
  }), [camera, homeDistance, invalidate]);

  return <>
    <ambientLight intensity={1.15} />
    <hemisphereLight args={['#ffffff', '#798d82', 1.5]} />
    <directionalLight position={[4, 7, 8]} intensity={2.2} />
    <directionalLight position={[-4, 2, -5]} intensity={1.8} color="#e4e4ff" />
    {skeletonModel.map((bone) => <BoneMesh key={bone.key} bone={bone} selected={selected} hovered={hovered}
      material={hovered === bone.key ? materials.hover : selected === bone.id ? materials.selected : materials.bone}
      onHover={onHover} onPick={onPick} />)}
    <OrbitControls ref={orbit} makeDefault enableDamping={false}
      minDistance={4} maxDistance={32} minPolarAngle={0.12} maxPolarAngle={Math.PI - 0.12}
      rotateSpeed={0.7} zoomSpeed={0.8}
      onStart={() => onHover(null)}
      onChange={() => {
        const angle = Math.atan2(camera.position.x, camera.position.z);
        onViewChange(Math.abs(angle) < 0.12 ? 'Anterior view' : Math.abs(angle) > Math.PI - 0.12 ? 'Posterior view' : 'Rotated view');
      }} />
  </>;
}

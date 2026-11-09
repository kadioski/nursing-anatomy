import { Component, Suspense, lazy, useCallback, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { LoaderCircle, RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import { bones } from '../../data/bones';
import './SkeletonViewer.css';

const SkeletonScene = lazy(() => import('./SkeletonScene'));

class ViewerBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function Unavailable() {
  return <div className="skeleton-unavailable" role="status"><strong>3D view unavailable</strong><p>The anatomical model could not load or your browser could not start the 3D view. You can still explore every bone and its nursing connection using “Find a bone”.</p><button className="button button-secondary" onClick={() => window.location.reload()}>Reload 3D view</button></div>;
}

export default function SkeletonViewer({ selected, selectedMesh, onSelect }) {
  const controls = useRef();
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [picked, setPicked] = useState(null);
  const [view, setView] = useState('Anterior view');
  const handleReady = useCallback(() => setReady(true), []);
  const handleLost = useCallback(() => setLost(true), []);
  const handlePick = useCallback((bone) => {
    setPicked(bone);
    onSelect(bone.id, bone.key);
  }, [onSelect]);
  const selection = picked?.id === selected && picked?.key === selectedMesh ? picked.label : bones.find((bone) => bone.id === selected)?.name;
  const fallback = <Unavailable />;

  function handleKey(event) {
    const actions = {
      ArrowLeft: () => controls.current?.rotate(-Math.PI / 12),
      ArrowRight: () => controls.current?.rotate(Math.PI / 12),
      ArrowUp: () => controls.current?.rotate(0, -Math.PI / 18),
      ArrowDown: () => controls.current?.rotate(0, Math.PI / 18),
      '+': () => controls.current?.zoom(0.8),
      '=': () => controls.current?.zoom(0.8),
      '-': () => controls.current?.zoom(1.25),
      Home: () => controls.current?.reset(),
    };
    if (actions[event.key]) { event.preventDefault(); actions[event.key](); }
  }

  return <div className="skeleton-viewer">
    <div className="diagram-topline"><span>{view.toUpperCase()}</span><span className="diagram-key"><i /> Selected bone</span></div>
    <ViewerBoundary fallback={fallback}>
      {lost ? fallback : <>
        <div className={`skeleton-canvas ${hovered ? 'is-hovering' : ''}`} role="group" aria-label="Rotatable 3D skeleton" aria-describedby="skeleton-controls-help" tabIndex={0} onKeyDown={handleKey}>
          <Canvas camera={{ position: [0, 0.1, 18.5], fov: 36, near: 0.1, far: 100 }} dpr={[1, 1.75]} frameloop="demand" gl={{ antialias: true, alpha: true }} fallback={fallback}>
            <Suspense fallback={null}><SkeletonScene selected={selected} selectedMesh={selectedMesh} onSelectionResolved={setPicked} hovered={hovered?.key} onHover={setHovered} onPick={handlePick} controlsRef={controls} onReady={handleReady} onViewChange={setView} onContextLost={handleLost} /></Suspense>
          </Canvas>
          {!ready && <div className="skeleton-loading" role="status"><LoaderCircle size={20} /> Preparing your 3D skeleton…</div>}
        </div>
        <span className="skeleton-bone-label" aria-live="polite">{hovered?.label || selection}</span>
        <div className="skeleton-toolbar" role="group" aria-label="3D camera controls">
          <button type="button" disabled={!ready} onClick={() => controls.current?.reset('front')}>Front</button>
          <button type="button" disabled={!ready} onClick={() => controls.current?.reset('back')}>Back</button>
          <button type="button" disabled={!ready} onClick={() => controls.current?.reset('side')}>Side</button>
          <button type="button" disabled={!ready} aria-label="Rotate skeleton left" title="Rotate left" onClick={() => controls.current?.rotate(-Math.PI / 6)}><RotateCcw size={16} /></button>
          <button type="button" disabled={!ready} aria-label="Rotate skeleton right" title="Rotate right" onClick={() => controls.current?.rotate(Math.PI / 6)}><RotateCw size={16} /></button>
          <button type="button" disabled={!ready} aria-label="Zoom in" title="Zoom in" onClick={() => controls.current?.zoom(0.8)}><ZoomIn size={16} /></button>
          <button type="button" disabled={!ready} aria-label="Zoom out" title="Zoom out" onClick={() => controls.current?.zoom(1.25)}><ZoomOut size={16} /></button>
          <button type="button" disabled={!ready} onClick={() => controls.current?.focus()}>Focus bone</button>
          <button type="button" disabled={!ready} aria-label="Reset skeleton view" onClick={() => controls.current?.reset()}>Reset</button>
        </div>
      </>}
    </ViewerBoundary>
    <p className="skeleton-help" id="skeleton-controls-help">Drag to rotate · Scroll or pinch to zoom · Tap a bone<br /><span>Right-drag or two fingers to pan. Keyboard: arrows to rotate,<br />+ / − to zoom, Home to reset.</span></p>
    <details className="skeleton-credits"><summary>3D model sources &amp; license</summary><p><a href="https://github.com/Charleeh/ecorche">Écorché</a>, <a href={`${import.meta.env.BASE_URL}models/ecorche/CC-BY-SA-4.0.txt`}>CC BY-SA 4.0</a>. Based on <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/">BodyParts3D</a>, © The Database Center for Life Science, CC BY 4.0, and Z-Anatomy by Gauthier Kervyn, CC BY-SA 4.0. Original GLB; skeleton layers displayed. <a href={`${import.meta.env.BASE_URL}models/ecorche/ATTRIBUTION.md`}>Full upstream attribution and changes</a> · <a href={`${import.meta.env.BASE_URL}models/ecorche/README.md`}>Asset provenance and usage</a>.</p><p>198 named bone meshes from one adult male reference. Some small bones, including the triquetra, are absent from the source; this is not a complete 206-bone atlas. Teeth and cartilage are context, not selectable bones. Fine surface detail is reduced in the source web model.</p></details>
  </div>;
}

import { Component, lazy, Suspense, useCallback, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ACESFilmicToneMapping } from 'three';
import { LoaderCircle, RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import { heartStructures } from '../../data/heart';

const HeartScene = lazy(() => import('./HeartScene'));

class HeartBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function Unavailable() {
  return <div className="heart-unavailable" role="status"><strong>3D heart unavailable</strong><p>The model could not load or this browser could not start the 3D view. You can still select every structure, read its nursing connection, and follow circulation below.</p><button className="button button-secondary" onClick={() => window.location.reload()}>Reload 3D view</button></div>;
}

export default function HeartViewer({ selected, onSelect, cutaway, onCutawayChange, context, onContextChange }) {
  const controls = useRef();
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [view, setView] = useState('Anterior view');
  const [depth, setDepth] = useState(50);
  const [educational, setEducational] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);
  const handleLost = useCallback(() => setLost(true), []);
  const fallback = <Unavailable />;
  const available = ready && !lost;

  function handleKey(event) {
    const actions = {
      ArrowLeft: () => controls.current?.rotate(-Math.PI / 12),
      ArrowRight: () => controls.current?.rotate(Math.PI / 12),
      ArrowUp: () => controls.current?.rotate(0, -Math.PI / 18),
      ArrowDown: () => controls.current?.rotate(0, Math.PI / 18),
      '+': () => controls.current?.zoom(0.8), '=': () => controls.current?.zoom(0.8),
      '-': () => controls.current?.zoom(1.25), Home: () => controls.current?.reset(),
    };
    if (actions[event.key]) { event.preventDefault(); actions[event.key](); }
  }

  return <div className="heart-viewer">
    <div className="heart-view-top"><span>{view.toUpperCase()}</span><span><i /> Selected structure</span></div>
    <div className="heart-layer-controls" role="group" aria-label="Anatomical layers"><button aria-pressed={cutaway} onClick={() => onCutawayChange(!cutaway)}>Cutaway {cutaway ? 'on' : 'off'}</button><button aria-pressed={context} onClick={() => onContextChange(!context)}>Lung context {context ? 'on' : 'off'}</button></div>
    <div className="heart-appearance-controls" role="group" aria-label="Heart colour mode"><button aria-pressed={!educational} onClick={() => setEducational(false)}>Anatomical colours</button><button aria-pressed={educational} onClick={() => setEducational(true)}>Educational colours</button></div>
    <HeartBoundary fallback={fallback}>{lost ? fallback : <>
      <div className={`heart-canvas ${hovered ? 'is-hovering' : ''}`} role="group" aria-label="Rotatable 3D heart" aria-describedby="heart-controls-help" tabIndex={0} onKeyDown={handleKey}>
        <Canvas shadows camera={{ position: [0, 0, 20], fov: 36, near: 0.1, far: 150 }} dpr={[1, 1.75]} frameloop="demand" gl={{ antialias: true, alpha: true, localClippingEnabled: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1 }} fallback={fallback}>
          <Suspense fallback={null}><HeartScene selected={selected} onSelect={onSelect} hovered={hovered} onHover={setHovered} cutaway={cutaway} depth={depth} context={context} educational={educational} controlsRef={controls} onReady={handleReady} onViewChange={setView} onContextLost={handleLost} /></Suspense>
        </Canvas>
        {!ready && <div className="heart-loading" role="status"><LoaderCircle size={20} /> Preparing your anatomical heart…</div>}
        {view === 'Anterior view' && <div className="heart-orientation" aria-hidden="true"><span>R</span><span>L</span></div>}
      </div>
      <span className="heart-selection-label" aria-live="polite">{heartStructures.find((structure) => structure.id === (hovered || selected))?.name}</span>
      {cutaway && <><label className="heart-cut-depth">Section depth<input aria-label="Cutaway depth" type="range" min="15" max="85" value={depth} onChange={(event) => setDepth(Number(event.target.value))} /><span>{depth}%</span></label><p className="heart-cutaway-note">Clipped source surfaces · not a complete anatomical section</p></>}
      <div className="heart-camera-controls" role="group" aria-label="Heart camera controls">
        <button disabled={!available} onClick={() => controls.current?.reset()}>Front</button><button disabled={!available} onClick={() => controls.current?.reset('back')}>Back</button><button disabled={!available} onClick={() => controls.current?.reset('side')}>Side</button>
        <button disabled={!available} aria-label="Rotate heart left" onClick={() => controls.current?.rotate(-Math.PI / 6)}><RotateCcw size={16} /></button><button disabled={!available} aria-label="Rotate heart right" onClick={() => controls.current?.rotate(Math.PI / 6)}><RotateCw size={16} /></button>
        <button disabled={!available} aria-label="Zoom in" onClick={() => controls.current?.zoom(0.8)}><ZoomIn size={16} /></button><button disabled={!available} aria-label="Zoom out" onClick={() => controls.current?.zoom(1.25)}><ZoomOut size={16} /></button>
        <button disabled={!available} onClick={() => controls.current?.focus()}>Focus structure</button><button disabled={!available} aria-label="Reset heart view" onClick={() => controls.current?.reset()}>Reset</button>
      </div>
    </>}</HeartBoundary>
    <p id="heart-controls-help" className="heart-help">Drag to rotate · Scroll or pinch to zoom · Tap a structure<br /><span>Right-drag or two fingers to pan. Keyboard: arrows to rotate, + / − to zoom, Home to reset. R / L indicate the patient’s sides in front view.</span></p>
    <details className="heart-credits"><summary>Model sources &amp; anatomical notes</summary><p><a href="https://github.com/Z-Anatomy/Models-of-human-anatomy">Z-Anatomy</a> by Gauthier Kervyn, derived from BodyParts3D, © The Database Center for Life Science. Adapted by Anatomy Together: heart, vessels and lung subset; display scaling and viewer materials. Model: <a href={`${import.meta.env.BASE_URL}models/heart/CC-BY-SA-4.0.txt`}>CC BY-SA 4.0</a>. Original BodyParts3D credit: CC-BY-SA 2.1 Japan. <a href={`${import.meta.env.BASE_URL}models/heart/README.md`}>Provenance, changes and anatomical limits</a> · <a href={`${import.meta.env.BASE_URL}models/heart/heart.glb`}>Download adapted model</a>.</p><p>Four chambers, great vessels, coronary vessels and lung lobes. The source includes only the posterior mitral leaflet and two tricuspid leaflets. Cutaway clips the original surfaces; it is not a validated wall-thickness section. Select a valve to turn on cutaway, then rotate or adjust section depth to inspect it. Lung surfaces are translucent for context. No microscopic capillaries or conduction system are represented.</p></details>
  </div>;
}

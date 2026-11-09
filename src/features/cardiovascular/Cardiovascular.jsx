import { lazy, Suspense, useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronRight, Heart, MapPin, Search, Stethoscope, Zap } from 'lucide-react';
import { circulationSteps, heartStructures } from '../../data/heart';
import './Heart.css';

const HeartViewer = lazy(() => import('./HeartViewer'));

export default function Cardiovascular() {
  const [params, setParams] = useSearchParams();
  const selected = heartStructures.find((structure) => structure.id === params.get('structure')) || heartStructures[3];
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('All structures');
  const [cutaway, setCutaway] = useState(() => selected.id.endsWith('-valve'));
  const [context, setContext] = useState(() => selected.id === 'lungs');
  const [step, setStep] = useState(null);
  const filtered = heartStructures.filter((structure) => (group === 'All structures' || structure.group === group) && `${structure.name} ${structure.group}`.toLowerCase().includes(query.toLowerCase().trim()));
  const select = useCallback((id) => {
    setParams({ structure: id }, { replace: true, preventScrollReset: true });
    if (id === 'lungs') setContext(true);
    if (id.endsWith('-valve')) setCutaway(true);
    setStep(null);
  }, [setParams]);

  function follow(index) {
    const next = circulationSteps[index];
    select(next.id);
    setStep(index);
    setContext(['lungs', 'pulmonary-arteries', 'pulmonary-veins'].includes(next.id));
    setCutaway(next.id.endsWith('-valve'));
  }

  return <div className="container page-section heart-page">
    <Link to="/explorer" className="back-link"><ArrowLeft size={16} /> All body systems</Link>
    <div className="heart-heading"><div><span className="eyebrow">A REMARKABLE RHYTHM. A VITAL CONNECTION.</span><h1>The cardiovascular system<span>.</span></h1><p>Explore the heart in 3D. Follow the flow. Connect anatomy to care.</p></div><span className="heart-badge"><Heart size={17} /> Real anatomical model</span></div>
    <div className="heart-workspace">
      <aside className="heart-sidebar" aria-label="Heart structure selection">
        <h2>Explore the heart</h2>
        <label className="search-field"><Search size={16} /><span className="sr-only">Search heart structures</span><input type="search" placeholder="Chamber, valve or vessel…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <label className="heart-filter-label" htmlFor="heart-group">Structure group</label>
        <select id="heart-group" value={group} onChange={(event) => setGroup(event.target.value)}>{['All structures', 'Chambers', 'Valves', 'Great vessels', 'Heart & lungs'].map((item) => <option key={item}>{item}</option>)}</select>
        <div className="heart-structure-list">{filtered.map((structure) => <button key={structure.id} className={selected.id === structure.id ? 'active' : ''} aria-pressed={selected.id === structure.id} onClick={() => select(structure.id)}><i style={{ background: structure.color }} /><span>{structure.name}<small>{structure.group}</small></span><ChevronRight size={14} /></button>)}{!filtered.length && <p role="status">No structures match. Try another name or group.</p>}</div>
        <span className="heart-list-count">{filtered.length} of {heartStructures.length} structures</span>
      </aside>
      <section className="heart-diagram" aria-label="Interactive anatomical heart">
        <Suspense fallback={<p role="status">Loading heart explorer…</p>}><HeartViewer selected={selected.id} onSelect={select} cutaway={cutaway} onCutawayChange={setCutaway} context={context} onContextChange={setContext} /></Suspense>
      </section>
      <aside className="heart-detail" aria-label="Selected heart structure details">
        <span className="heart-detail-icon"><Heart size={26} /></span><span className="eyebrow">{selected.group}</span><h2>{selected.name}</h2>
        <div className="heart-detail-section"><h3><MapPin size={17} /> Where you’ll find it</h3><p>{selected.location}</p></div>
        <div className="heart-detail-section"><h3><Zap size={17} /> What it does</h3><p>{selected.function}</p></div>
        <div className="heart-nursing"><h3><Stethoscope size={18} /> Your nursing connection</h3><p>{selected.nursing}</p></div>
        <span className="sr-only" role="status">Selected {selected.name}. Details updated.</span>
      </aside>
    </div>
    <section className="heart-flow" aria-labelledby="heart-flow-title">
      <div className="heart-flow-heading"><div><span className="eyebrow">TWO CIRCUITS. ONE CONTINUOUS JOURNEY.</span><h2 id="heart-flow-title">Follow a drop of blood</h2><p>Select a stop to find its structure in the model.</p></div><button className="button button-secondary" onClick={() => follow(step === null ? 0 : (step + 1) % circulationSteps.length)}>{step === null ? 'Start the journey' : 'Next stop'} <ArrowRight size={17} /></button></div>
      <ol className="heart-flow-steps">{circulationSteps.map((item, index) => <li key={item.id}><button className={`${item.oxygen} ${step === index ? 'active' : ''}`} aria-pressed={step === index} onClick={() => follow(index)}><span>{String(index + 1).padStart(2, '0')}</span>{item.label}</button></li>)}</ol>
      <div className="heart-flow-description" role="status">{step === null ? <p>The right heart sends blood to the lungs. The left heart sends it to the body. Valves support one-way flow along the way.</p> : <p><strong>{circulationSteps[step].label}: </strong>{circulationSteps[step].text}</p>}</div>
      <p className="heart-color-note"><i className="oxygen-lower" /> Lower oxygen <i className="oxygen-higher" /> Higher oxygen <span>Blue is a teaching convention. Blood is always red in life.</span></p>
    </section>
    <div className="lesson-bottom"><span>Ready to connect anatomy to patient care?</span><Link to="/quizzes" className="button button-primary">Practise your knowledge <ArrowRight size={17} /></Link></div>
    <p className="source-note">Foundational physiology informed by <a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy">OpenStax Anatomy and Physiology 2e, Heart Anatomy</a>. <Link to="/about">Our learning approach and sources</Link>.</p>
  </div>;
}

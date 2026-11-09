import { Suspense, lazy, useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bone, ChevronRight, Info, MapPin, Search, Stethoscope, Zap } from 'lucide-react';
import { bones } from '../../data/bones';

const SkeletonViewer = lazy(() => import('./SkeletonViewer'));

export default function Skeletal() {
  const [params, setParams] = useSearchParams();
  const selected = bones.find((bone) => bone.id === params.get('bone')) || bones[0];
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('All bones');
  const filtered = bones.filter((bone) => (region === 'All bones' || bone.region === region) && `${bone.name} ${bone.common}`.toLowerCase().includes(query.toLowerCase().trim()));
  const selectBone = useCallback((id, mesh) => setParams({ bone: id, ...(mesh && { mesh }) }, { replace: true, preventScrollReset: true }), [setParams]);
  const currentIndex = bones.findIndex((bone) => bone.id === selected.id);

  return <div className="container page-section skeletal-page">
    <Link to="/explorer" className="back-link"><ArrowLeft size={16} /> All body systems</Link>
    <div className="skeletal-heading"><div><span className="eyebrow">THE FRAMEWORK THAT SUPPORTS IT ALL</span><h1>The skeletal system<span className="teal-text">.</span></h1><p>Meet your bones. Discover their purpose. Connect them to care.</p></div><span className="pill"><Bone size={16} /> {bones.length} structures to explore</span></div>
    <div className="skeletal-workspace">
      <aside className="bone-sidebar" aria-label="Bone selection">
        <h2>Find a bone</h2>
        <label className="search-field"><Search size={16} /><span className="sr-only">Search bones</span><input type="search" placeholder="Name or common name…" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <label className="region-label" htmlFor="bone-region">Body region</label>
        <select id="bone-region" value={region} onChange={(e) => setRegion(e.target.value)}>{['All bones', 'Head & trunk', 'Upper limbs', 'Lower limbs'].map((item) => <option key={item}>{item}</option>)}</select>
        <div className="bone-list">{filtered.map((bone) => <button className={`bone-list-item ${selected.id === bone.id ? 'active' : ''}`} key={bone.id} onClick={() => selectBone(bone.id)} aria-pressed={selected.id === bone.id}><span>{bone.name}<small>{bone.common}</small></span><ChevronRight size={15} /></button>)}{!filtered.length && <p className="no-bones" role="status">No bones match. Try another name or region.</p>}</div>
        <span className="list-count">{filtered.length} of {bones.length} structures</span>
      </aside>
      <section className="diagram-panel" aria-label="Interactive skeleton">
        <Suspense fallback={<p role="status">Loading 3D explorer…</p>}><SkeletonViewer selected={selected.id} selectedMesh={params.get('mesh')} onSelect={selectBone} /></Suspense>
      </section>
      <aside className="bone-detail" aria-label="Selected bone details">
        <div key={selected.id} className="bone-detail-content">
          <span className="detail-icon"><Bone size={27} /></span><span className="eyebrow">{selected.region}</span><h2>{selected.name}</h2><p className="bone-common">{selected.common}</p>
          <div className="detail-section"><h3><MapPin size={17} /> Where you’ll find it</h3><p>{selected.location}</p></div>
          <div className="detail-section"><h3><Zap size={17} /> What it does</h3><p>{selected.function}</p></div>
          <div className="detail-nursing"><h3><Stethoscope size={19} /> Your nursing connection</h3><p>{selected.nursing}</p></div>
        </div>
        <button className="text-link next-bone" onClick={() => selectBone(bones[(currentIndex + 1) % bones.length].id)}>Meet the next bone <ArrowRight size={17} /></button>
        <span role="status" className="sr-only">Selected {selected.name}. Details updated.</span>
      </aside>
    </div>
    <p className="diagram-disclaimer"><Info size={15} /> Adult male reference skeleton from BodyParts3D / Écorché. Individual bones link to shared nursing learning entries. Teeth and cartilage provide anatomical context.</p>
    <div className="lesson-bottom"><span>Feeling more connected to the skeleton?</span><Link to="/quizzes" className="button button-primary">Put it into practice <ArrowRight size={17} /></Link></div>
  </div>;
}

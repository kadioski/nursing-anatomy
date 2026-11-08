import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, MapPin, Stethoscope } from 'lucide-react';
import { systems } from '../../data/systems';
import SystemIcon from '../../components/SystemIcon';

export default function SystemLesson() {
  const { systemId } = useParams();
  const system = systems.find((item) => item.id === systemId);
  if (!system) return <div className="container empty-page"><h1>Let’s find a body system.</h1><Link to="/explorer" className="button button-primary">Return to the explorer <ArrowRight size={18} /></Link></div>;
  return <article className={`container page-section lesson-page theme-${system.color}`}><Link to="/explorer" className="back-link"><ArrowLeft size={16} /> All body systems</Link><div className="lesson-heading"><span className="system-icon"><SystemIcon system={system.id} size={40} /></span><span className="eyebrow">ANATOMY ESSENTIALS</span><h1>{system.name}</h1><p>{system.tagline}</p></div><div className="lesson-overview"><span className="eyebrow">THE BIG PICTURE</span><h2>A system with a purpose.</h2><p>{system.overview}</p></div><div className="section-heading"><div><span className="eyebrow">GET TO KNOW THE STRUCTURES</span><h2>The key connections</h2></div></div><div className="structure-grid">{system.structures.map((structure, index) => <section key={structure.name} className="structure-card"><span className="structure-number">0{index + 1}</span><h3>{structure.name}</h3><span className="structure-location"><MapPin size={15} /> {structure.location}</span><p>{structure.function}</p></section>)}</div><aside className="nursing-callout"><Stethoscope size={26} /><div><span className="eyebrow">FROM ANATOMY TO PATIENT CARE</span><h3>Your nursing connection</h3><p>{system.nursing}</p></div></aside><div className="lesson-bottom"><span><BookOpen size={19} /> Ready to make it stick?</span><Link to="/quizzes" className="button button-primary">Try the anatomy quiz <ArrowRight size={17} /></Link></div><p className="source-note">Sample foundational content informed by OpenStax Anatomy and Physiology 2e. See <Link to="/about">our learning approach and sources</Link>.</p></article>;
}

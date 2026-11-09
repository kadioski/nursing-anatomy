import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import SystemIcon from './SystemIcon';

export default function SystemCard({ system, index = 0 }) {
  return (
    <Link className={`system-card theme-${system.color}`} style={{ '--card-delay': `${index * 55}ms` }} to={['skeletal', 'cardiovascular'].includes(system.id) ? `/${system.id}` : `/explorer/${system.id}`}>
      <div className="system-card-top"><span className="system-icon"><SystemIcon system={system.id} size={29} /></span><ArrowUpRight className="card-arrow" size={20} /></div>
      <h3>{system.name}</h3><p>{system.description}</p>
      <span className="card-meta">{system.id === 'skeletal' ? 'Interactive bone explorer' : system.id === 'cardiovascular' ? 'Interactive 3D heart explorer' : `${system.structures.length} key structures`}<span>Explore system <span aria-hidden="true">→</span></span></span>
    </Link>
  );
}

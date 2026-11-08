import { useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { systems } from '../../data/systems';
import SystemCard from '../../components/SystemCard';

export default function Explorer() {
  const [query, setQuery] = useState('');
  const filtered = systems.filter((system) => `${system.name} ${system.description}`.toLowerCase().includes(query.toLowerCase().trim()));
  return <div className="container page-section"><div className="page-intro"><span className="eyebrow">FOLLOW YOUR CURIOSITY</span><h1>Your body of knowledge<br />starts here<span className="teal-text">.</span></h1><p>Six connected systems. One extraordinary human body.<br />Choose a system and start making connections.</p></div><div className="explorer-toolbar"><div><h2>Explore body systems <span className="count-badge">6</span></h2><p>Learn the structures. Understand their purpose.</p></div><label className="search-field"><Search size={18} /><span className="sr-only">Search body systems</span><input type="search" placeholder="Find a body system…" value={query} onChange={(e) => setQuery(e.target.value)} /></label></div><div className="systems-grid">{filtered.map((system, index) => <SystemCard key={system.id} system={system} index={index} />)}</div>{filtered.length === 0 && <div className="empty-state" role="status"><Search size={30} /><h3>No systems found</h3><p>Try a term such as “heart”, “bones”, or “nervous”.</p><button className="button button-secondary" onClick={() => setQuery('')}>Show all systems</button></div>}<div className="tip-banner"><Sparkles size={23} /><div><strong>Not sure where to begin?</strong><p>The skeletal system is a great foundation. Try selecting a bone in the interactive explorer, then connect what you learn to patient care.</p></div></div></div>;
}

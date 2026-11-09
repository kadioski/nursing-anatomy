import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Activity, ArrowUpRight, Heart, Menu, X } from 'lucide-react';

const navigation = [
  ['/', 'Home'], ['/explorer', 'Anatomy Explorer'], ['/quizzes', 'Quizzes'], ['/about', 'About us'],
];

export function Brand() {
  return <Link className="brand" to="/" aria-label="Anatomy Together home"><span className="brand-mark"><Activity size={26} strokeWidth={2} /></span><span>anatomy<span className="brand-second">together<span className="brand-dot">.</span></span></span></Link>;
}

export default function Layout({ children }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <header className="site-header">
        <div className="container header-inner">
          <Brand />
          <button className="menu-toggle icon-button" onClick={() => setOpen(!open)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="main-navigation">{open ? <X /> : <Menu />}</button>
          <nav id="main-navigation" className={`main-nav ${open ? 'is-open' : ''}`} aria-label="Main navigation">
            {navigation.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive || (to === '/explorer' && ['/skeletal', '/cardiovascular'].includes(pathname)) ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>{label}</NavLink>)}
            <Link className="button button-primary header-cta" to="/explorer" onClick={() => setOpen(false)}>Let’s learn <ArrowUpRight size={17} /></Link>
          </nav>
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>{children}</main>
      <footer className="site-footer">
        <div className="container footer-top"><div><Brand /><p>Learn the body. Care for the person.</p></div><div className="footer-links"><Link to="/explorer">Explore anatomy</Link><Link to="/quizzes">Test your knowledge</Link><Link to="/about">Our story</Link></div><span className="made-with">Made with <Heart size={15} /> by nursing students</span></div>
        <div className="container footer-bottom"><span>© {new Date().getFullYear()} Anatomy Together</span><span>A study companion. Always follow your course and clinical guidance.</span></div>
      </footer>
    </>
  );
}

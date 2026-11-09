import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, Check, CircleCheck, GraduationCap, Heart, MousePointer2, Sparkles, Stethoscope } from 'lucide-react';
import Skeleton from '../../components/Skeleton';
import SystemCard from '../../components/SystemCard';
import { systems } from '../../data/systems';
import './Home.css';

export default function Home() {
  return (
    <div className="home-page">
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="hero-badge"><span className="tiny-dot" /> Your future in nursing starts with understanding.</span>
            <h1>A little curiosity.<br />A whole body of<br /><span>knowledge.</span><span className="heading-spark" aria-hidden="true">✳</span></h1>
            <p>Get to know the human body, one discovery at a time. Interactive anatomy made clear, meaningful, and a little more human.</p>
            <div className="hero-actions"><Link className="button button-primary button-large" to="/explorer">Start learning <ArrowUpRight size={20} /></Link><Link className="text-link" to="/quizzes">Try a quick quiz <ArrowRight size={17} /></Link></div>
            <div className="student-note"><span className="student-avatars"><span>🩺</span><span>♡</span></span><span>By nursing students. <strong>For nursing students.</strong><span className="student-note-small">Built for the way we actually learn.</span></span></div>
          </div>
          <div className="hero-visual">
            <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
            <span className="visual-spark spark-one" aria-hidden="true">✧</span><span className="visual-spark spark-two" aria-hidden="true">+</span>
            <div className="visual-note"><span className="visual-note-icon"><Heart size={21} /></span><div>Amazing by design.<small>That’s the human body.</small></div></div>
            <div className="hero-skeleton"><Skeleton decorative /></div>
            <Link className="bone-callout callout-skull" to="/skeletal?bone=cranium"><span className="callout-dot" /> Cranium <ArrowUpRight size={12} /></Link>
            <Link className="bone-callout callout-humerus" to="/skeletal?bone=humerus"><span className="callout-dot" /> Humerus <ArrowUpRight size={12} /></Link>
            <Link className="bone-callout callout-femur" to="/skeletal?bone=femur"><span className="callout-dot" /> Femur <ArrowUpRight size={12} /></Link>
            <div className="bone-count"><span className="bone-count-icon"><Sparkles size={21} /></span><div><strong>206 bones.</strong><span>So many aha moments.</span></div></div>
            <div className="visual-caption"><MousePointer2 size={15} /> Go ahead. Follow your curiosity.</div>
          </div>
        </div>
      </section>
      <section className="benefits-strip" aria-label="Learning benefits"><div className="container benefits-inner"><span><MousePointer2 /> Explore interactively</span><span><Stethoscope /> Connect to nursing practice</span><span><CircleCheck /> Build your confidence</span><span><Heart /> Always free to learn</span></div></section>
      <section className="section container" id="body-systems">
        <div className="section-heading"><div><span className="eyebrow">YOUR ANATOMY ADVENTURE</span><h2>One body. Endless connections.</h2><p>Start with a system. See how it all comes together.</p></div><Link className="text-link" to="/explorer">Explore all systems <ArrowRight size={18} /></Link></div>
        <div className="systems-grid">{systems.map((system, index) => <SystemCard key={system.id} system={system} index={index} />)}</div>
      </section>
      <section className="container learning-section"><div className="learning-card"><div className="learning-art" aria-hidden="true"><div className="study-window"><div className="study-window-bar"><span /><span /><span /></div><span className="study-label">A LITTLE PRACTICE GOES A LONG WAY</span><h3>Which bone is the<br />longest in the body?</h3><div className="study-answer"><span>A</span> Humerus</div><div className="study-answer correct"><span>B</span> Femur <Check size={17} /></div><div className="study-answer"><span>C</span> Tibia</div><span className="study-feedback"><CircleCheck size={14} /> A little more confident already.</span></div><span className="art-badge"><GraduationCap size={23} /></span></div><div className="learning-copy"><span className="eyebrow">KNOW IT. CONNECT IT. REMEMBER IT.</span><h2>Turn “I think so”<br />into “I’ve got this.”</h2><p>Put your knowledge into practice with bite-sized quizzes, instant feedback, and explanations that make things click.</p><Link to="/quizzes" className="button button-primary">Test your knowledge <ArrowRight size={18} /></Link><span className="no-pressure"><Check size={15} /> No pressure. Just progress.</span></div></div></section>
      <section className="container community-section"><span className="community-icon"><BookOpen size={24} /></span><div><span className="eyebrow">LEARNING IS BETTER TOGETHER</span><h2>We’re learning this, too.</h2><p>Two practical nursing students. One shared idea: anatomy should feel<br className="desktop-break" /> a little less overwhelming, and a lot more connected.</p></div><Link className="text-link" to="/about">Meet the idea behind it <ArrowUpRight size={18} /></Link></section>
    </div>
  );
}

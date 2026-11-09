import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Layout from './components/Layout';
import Home from './features/home/Home';
import Explorer from './features/explorer/Explorer';
import SystemLesson from './features/explorer/SystemLesson';
import Skeletal from './features/skeletal/Skeletal';
import Cardiovascular from './features/cardiovascular/Cardiovascular';
import Quiz from './features/quiz/Quiz';
import About from './features/about/About';

const titles = {
  '/': 'Learn the body. Care for the person.',
  '/explorer': 'Anatomy Explorer',
  '/skeletal': 'Skeletal System',
  '/cardiovascular': 'Cardiovascular System',
  '/explorer/cardiovascular': 'Cardiovascular System',
  '/quizzes': 'Practice Quizzes',
  '/about': 'Our Story',
};

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.title = `${titles[pathname] || 'Body Systems'} | Anatomy Together`;
    document.querySelector('main')?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explorer" element={<Explorer />} />
        <Route path="/explorer/:systemId" element={<SystemLesson />} />
        <Route path="/skeletal" element={<Skeletal />} />
        <Route path="/cardiovascular" element={<Cardiovascular />} />
        <Route path="/explorer/cardiovascular" element={<Cardiovascular />} />
        <Route path="/quizzes" element={<Quiz />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<section className="container empty-page"><span className="eyebrow">404 · A little off course</span><h1>Let’s find your way back.</h1><p>That page isn’t part of our anatomy yet.</p><Link className="button button-primary" to="/">Back to home <ArrowRight size={18} /></Link></section>} />
      </Routes>
    </Layout>
  );
}

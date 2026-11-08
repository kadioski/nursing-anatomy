import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, CircleCheck, CircleHelp, RotateCcw, Sparkles, Trophy, X } from 'lucide-react';
import { questions } from '../../data/questions';
import { calculateScore, readBestScore, saveBestScore } from './quizUtils';

export default function Quiz() {
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState(readBestScore);
  const headingRef = useRef(null);
  const question = questions[index];
  const selected = answers[index];
  const answered = selected !== undefined;
  const score = calculateScore(answers, questions);

  function focusQuestion() { requestAnimationFrame(() => headingRef.current?.focus()); }
  function next() {
    if (index === questions.length - 1) {
      const percentage = Math.round(score / questions.length * 100);
      saveBestScore(percentage);
      setBest(Math.max(best, percentage));
      setFinished(true);
    } else setIndex(index + 1);
    focusQuestion();
  }
  function restart() { setAnswers([]); setIndex(0); setFinished(false); setStarted(true); focusQuestion(); }

  return <div className="container page-section quiz-page"><div className="page-intro"><span className="eyebrow">A LITTLE PRACTICE. A LOT OF CONFIDENCE.</span><h1>Make your knowledge stick<span className="teal-text">.</span></h1><p>Think it through. Make a connection. Learn something new.</p></div>{!started ? <section className="quiz-intro-card"><span className="quiz-large-icon"><Sparkles size={34} /></span><span className="eyebrow">THE ANATOMY CHECK-IN</span><h2>Ready for a little “aha”?</h2><p>Eight questions across the body systems, with a nursing connection along the way. Get an explanation after every answer.</p><div className="quiz-facts"><span><CircleHelp size={18} /> 8 questions</span><span><BookOpen size={18} /> Instant explanations</span><span><HeartIcon /> No time limit</span></div><button className="button button-primary button-large" onClick={() => { setStarted(true); focusQuestion(); }}>Let’s give it a go <ArrowRight size={18} /></button>{best > 0 && <span className="best-score"><Trophy size={16} /> Your personal best: {best}%</span>}</section> : finished ? <section className="quiz-result"><span className="quiz-large-icon"><Trophy size={36} /></span><span className="eyebrow">THAT’S PROGRESS WORTH CELEBRATING</span><h2 ref={headingRef} tabIndex={-1}>{score === questions.length ? 'Look at you making connections!' : 'A little more confident already.'}</h2><div className="result-score">{score}<span>/ {questions.length}</span></div><p>You answered {score} of {questions.length} questions correctly.<br />Your best completed score is {best}%. Every attempt is a chance to learn.</p><div className="result-actions"><button className="button button-primary" onClick={restart}><RotateCcw size={17} /> Practice again</button><Link to="/explorer" className="button button-secondary">Explore the systems <ArrowRight size={17} /></Link></div><div className="answer-review"><h3>Your learning recap</h3>{questions.map((item, i) => <details key={item.id}><summary><span className={answers[i] === item.answer ? 'review-correct' : 'review-incorrect'}>{answers[i] === item.answer ? <Check size={17} /> : <X size={17} />}</span><span>{item.question}</span></summary><div><p>Your answer: <strong>{item.options[answers[i]]}</strong></p><p>Correct answer: <strong>{item.options[item.answer]}</strong></p><p>{item.explanation}</p></div></details>)}</div></section> : <section className="quiz-card"><div className="quiz-progress-info"><span>Question {index + 1} of {questions.length}</span><span>{score} correct so far</span></div><div className="progress-track" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answers.length}><span style={{ width: `${answers.length / questions.length * 100}%` }} /></div><span className="pill">{question.system}</span><h2 ref={headingRef} tabIndex={-1}>{question.question}</h2><div className="quiz-options" role="group" aria-label="Answer choices">{question.options.map((option, i) => <button key={option} disabled={answered} className={`quiz-option ${answered && i === question.answer ? 'is-correct' : ''} ${answered && i === selected && selected !== question.answer ? 'is-incorrect' : ''}`} onClick={() => setAnswers([...answers, i])}><span className="option-letter">{String.fromCharCode(65 + i)}</span><span>{option}</span>{answered && i === question.answer && <CircleCheck size={21} />}{answered && i === selected && selected !== question.answer && <X size={21} />}</button>)}</div>{answered && <div className={`quiz-feedback ${selected === question.answer ? 'positive' : 'encouraging'}`} role="status"><strong>{selected === question.answer ? 'That’s right. You’ve got this!' : 'A new connection to remember.'}</strong><p>{question.explanation}</p></div>}<div className="quiz-card-bottom"><span>{answered ? 'Take the explanation with you.' : 'Choose the answer that feels right.'}</span><button className="button button-primary" disabled={!answered} onClick={next}>{index === questions.length - 1 ? 'See my results' : 'Next question'} <ArrowRight size={18} /></button></div></section>}<p className="quiz-footnote">Just you, your curiosity, and a little progress. Your best completed score is saved in this browser.</p></div>;
}

function HeartIcon() { return <span aria-hidden="true" className="heart-text">♡</span>; }

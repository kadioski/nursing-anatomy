export function calculateScore(answers, questions) {
  return questions.reduce((score, question, index) => score + (answers[index] === question.answer ? 1 : 0), 0);
}

export function readBestScore() {
  try {
    const value = Number(localStorage.getItem('anatomy-together-best'));
    return Number.isInteger(value) && value >= 0 && value <= 100 ? value : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(percentage) {
  try {
    localStorage.setItem('anatomy-together-best', String(Math.max(percentage, readBestScore())));
  } catch {
    // Practice remains available when browser storage is disabled.
  }
}

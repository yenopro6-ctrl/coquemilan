import { useState } from 'react';
import { api } from '../api.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export default function Quiz({ lessonId, quiz, bestAttempt, onResult, onNeedAccount }) {
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!quiz?.questions?.length) return null;

  const select = (questionIndex, optionIndex) => {
    if (result) return;
    setAnswers((current) => ({ ...current, [questionIndex]: optionIndex }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    const payload = quiz.questions.map((_, index) => answers[index]);
    if (payload.some((value) => value === undefined)) {
      setError('Répondez à toutes les questions avant de valider.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await api.post(`/lessons/${lessonId}/quiz`, { answers: payload });
      setResult(data);
      onResult?.(data);
    } catch (err) {
      if (err.status === 401) {
        onNeedAccount?.();
      } else {
        setError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const restart = () => {
    setAnswers({});
    setResult(null);
    setError('');
  };

  const correctionFor = (index) => result?.corrections?.find((item) => item.index === index);

  return (
    <section className="quiz" aria-labelledby="quiz-title">
      <div className="quiz-head">
        <div>
          <p className="eyebrow">Exercice interactif</p>
          <h2 id="quiz-title">Quiz de validation</h2>
          <p className="quiz-sub">
            {quiz.questions.length} questions · réussissez 70 % pour valider la leçon.
          </p>
        </div>
        {bestAttempt && !result && (
          <span className="badge badge--soft">
            Meilleur score : {bestAttempt.score}/{bestAttempt.total}
          </span>
        )}
      </div>

      {result && (
        <div className={result.passed ? 'quiz-result quiz-result--pass' : 'quiz-result quiz-result--fail'} role="status">
          <strong>
            {result.score}/{result.total} — {result.passed ? 'Leçon validée' : 'Presque !'}
          </strong>
          <span>
            {result.passed
              ? 'Bravo, votre progression est enregistrée. Vous pouvez relire les corrections ci-dessous.'
              : 'Il faut 70 % de bonnes réponses. Relisez les corrections puis réessayez.'}
          </span>
        </div>
      )}

      <form onSubmit={submit}>
        <ol className="quiz-questions">
          {quiz.questions.map((question, questionIndex) => {
            const correction = correctionFor(questionIndex);
            return (
              <li key={questionIndex} className="quiz-question">
                <p className="quiz-prompt">
                  <span className="quiz-number">{questionIndex + 1}</span>
                  {question.prompt}
                </p>
                <div className="quiz-options">
                  {question.options.map((option, optionIndex) => {
                    const selected = answers[questionIndex] === optionIndex;
                    let modifier = '';
                    if (result) {
                      if (optionIndex === correction?.answer) modifier = ' is-correct';
                      else if (selected) modifier = ' is-wrong';
                    } else if (selected) {
                      modifier = ' is-selected';
                    }
                    return (
                      <label key={optionIndex} className={`quiz-option${modifier}`}>
                        <input
                          type="radio"
                          name={`question-${questionIndex}`}
                          value={optionIndex}
                          checked={selected}
                          onChange={() => select(questionIndex, optionIndex)}
                          disabled={Boolean(result)}
                        />
                        <span className="quiz-letter" aria-hidden="true">
                          {LETTERS[optionIndex] || optionIndex + 1}
                        </span>
                        <span className="quiz-option-text">{option}</span>
                      </label>
                    );
                  })}
                </div>
                {result && correction && (
                  <p className={correction.correct ? 'quiz-feedback is-correct' : 'quiz-feedback is-wrong'}>
                    {correction.correct ? 'Correct. ' : 'Réponse incorrecte. '}
                    {correction.explanation}
                  </p>
                )}
              </li>
            );
          })}
        </ol>

        {error && (
          <p className="alert alert--error" role="alert">
            {error}
          </p>
        )}

        <div className="quiz-actions">
          {result ? (
            <button type="button" className="btn btn--ghost" onClick={restart}>
              Recommencer le quiz
            </button>
          ) : (
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? 'Correction…' : 'Valider mes réponses'}
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

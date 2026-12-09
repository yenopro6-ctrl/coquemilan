import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { ProgressBar } from '../components/CourseCard.jsx';

export default function ProgressPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/me/progress')
      .then((payload) => {
        if (active) setData(payload);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page member-page">
      <section className="member-hero member-hero--slim">
        <div className="container member-hero-inner">
          <div>
            <p className="eyebrow">Suivi de progression</p>
            <h1>Ma progression</h1>
            <p className="page-sub">Le détail, cours par cours, de vos leçons validées et de vos scores de quiz.</p>
          </div>
          <Link to="/tableau-de-bord" className="btn btn--ghost">
            Tableau de bord
          </Link>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          {loading && <div className="skeleton-card" />}
          {error && (
            <div className="empty">
              <h2>Impossible de charger la progression</h2>
              <p>{error}</p>
            </div>
          )}

          {data && (
            <>
              <div className="stat-grid stat-grid--3">
                <div className="stat">
                  <strong>{data.totals.lessonsCompleted}</strong>
                  <span>leçons terminées</span>
                </div>
                <div className="stat">
                  <strong>{data.totals.minutesLearned}</strong>
                  <span>minutes d’apprentissage</span>
                </div>
                <div className="stat">
                  <strong>{data.totals.quizAttempts}</strong>
                  <span>quiz réalisés</span>
                </div>
              </div>

              {data.courses.length === 0 ? (
                <div className="empty">
                  <h2>Pas encore de progression enregistrée</h2>
                  <p>Ouvrez une leçon et marquez-la comme terminée : votre avancement apparaîtra ici.</p>
                  <Link to="/cours" className="btn btn--primary">
                    Commencer un cours
                  </Link>
                </div>
              ) : (
                <div className="progress-table">
                  <div className="progress-table-head">
                    <span>Cours</span>
                    <span>Leçons</span>
                    <span>Avancement</span>
                    <span>Quiz</span>
                    <span />
                  </div>
                  {data.courses.map((course) => (
                    <div key={course.slug} className="progress-row">
                      <div className="progress-course">
                        <span className={`monogram monogram--${course.accent} monogram--sm`} aria-hidden="true">
                          {course.monogram}
                        </span>
                        <div>
                          <strong>{course.title}</strong>
                          <span className="muted">{course.category}</span>
                        </div>
                      </div>
                      <span>
                        {course.completedLessons}/{course.lessonsCount}
                      </span>
                      <div className="progress-cell">
                        <ProgressBar value={course.progress} label={`Progression sur ${course.title}`} />
                        <span className="muted">{course.progress} %</span>
                      </div>
                      <span>{course.quizBest === null ? '—' : `${course.quizBest} %`}</span>
                      <Link to={`/cours/${course.slug}`} className="link-arrow">
                        Ouvrir <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

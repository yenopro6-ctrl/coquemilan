import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { ProgressBar } from '../components/CourseCard.jsx';

export default function MyCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/courses')
      .then((data) => {
        if (active) setCourses(data.courses.filter((course) => course.enrolled || course.progress > 0));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const inProgress = courses.filter((course) => course.progress < 100);
  const finished = courses.filter((course) => course.progress === 100);

  return (
    <div className="page member-page">
      <section className="member-hero member-hero--slim">
        <div className="container member-hero-inner">
          <div>
            <p className="eyebrow">Espace membre</p>
            <h1>Mes cours</h1>
            <p className="page-sub">Tous les parcours que vous avez rejoints, avec votre avancement réel.</p>
          </div>
          <Link to="/cours" className="btn btn--ghost">
            Ajouter un cours
          </Link>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          {loading ? (
            <div className="grid grid--2">
              {Array.from({ length: 2 }).map((_, index) => (
                <div key={index} className="skeleton-card" />
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div className="empty">
              <h2>Votre liste est encore vide</h2>
              <p>
                Rejoignez un cours gratuit pour commencer, ou testez Premium pour ouvrir les parcours Jeux, Design
                et 3D.
              </p>
              <div className="empty-actions">
                <Link to="/cours" className="btn btn--primary">
                  Explorer le catalogue
                </Link>
                <Link to="/premium" className="btn btn--ghost">
                  Voir Premium
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="section-head section-head--tight">
                <h2 className="section-title section-title--sm">En cours</h2>
                <span className="muted">{inProgress.length} cours</span>
              </div>
              {inProgress.length === 0 ? (
                <p className="muted">Aucun cours en cours — tout est terminé. Beau travail.</p>
              ) : (
                <div className="mycourse-grid">
                  {inProgress.map((course) => (
                    <article key={course.slug} className="mycourse-card">
                      <div className="mycourse-head">
                        <span className={`monogram monogram--${course.accent}`} aria-hidden="true">
                          {course.monogram}
                        </span>
                        <div>
                          <p className="course-card-kicker">
                            {course.category} · {course.level}
                          </p>
                          <h3>
                            <Link to={`/cours/${course.slug}`}>{course.title}</Link>
                          </h3>
                        </div>
                        <span className={course.isPremium ? 'badge badge--premium' : 'badge badge--free'}>
                          {course.isPremium ? 'Premium' : 'Gratuit'}
                        </span>
                      </div>
                      <div className="mycourse-progress">
                        <div className="mycourse-progress-head">
                          <span>
                            {course.completedLessons}/{course.lessonsCount} leçons terminées
                          </span>
                          <strong>{course.progress} %</strong>
                        </div>
                        <ProgressBar value={course.progress} label={`Progression sur ${course.title}`} />
                      </div>
                      <div className="mycourse-foot">
                        <span className="muted">{Math.round(course.duration / 60)} h de contenu</span>
                        <Link to={`/cours/${course.slug}`} className="btn btn--primary btn--sm">
                          Continuer
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {finished.length > 0 && (
                <>
                  <div className="section-head section-head--tight">
                    <h2 className="section-title section-title--sm">Terminés</h2>
                    <span className="muted">{finished.length} cours</span>
                  </div>
                  <div className="mycourse-grid">
                    {finished.map((course) => (
                      <article key={course.slug} className="mycourse-card mycourse-card--done">
                        <div className="mycourse-head">
                          <span className={`monogram monogram--${course.accent}`} aria-hidden="true">
                            {course.monogram}
                          </span>
                          <div>
                            <p className="course-card-kicker">{course.category}</p>
                            <h3>
                              <Link to={`/cours/${course.slug}`}>{course.title}</Link>
                            </h3>
                          </div>
                          <span className="badge badge--success">Terminé</span>
                        </div>
                        <div className="mycourse-progress">
                          <div className="mycourse-progress-head">
                            <span>
                              {course.completedLessons}/{course.lessonsCount} leçons terminées
                            </span>
                            <strong>100 %</strong>
                          </div>
                          <ProgressBar value={100} tone="success" />
                        </div>
                        <div className="mycourse-foot">
                          <span className="muted">Cours validé</span>
                          <Link to={`/cours/${course.slug}`} className="btn btn--ghost btn--sm">
                            Revoir le programme
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

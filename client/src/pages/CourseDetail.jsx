import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { ProgressBar } from '../components/CourseCard.jsx';

export default function CourseDetail() {
  const { slug } = useParams();
  const { user, premium } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/courses/${slug}`)
      .then((data) => {
        if (active) setCourse(data.course);
      })
      .catch((err) => {
        if (active) setError(err.status === 404 ? 'Ce cours n’existe pas.' : err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="page-loading" role="status">
        <span className="spinner" aria-hidden="true" />
        Chargement du cours…
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="container section">
        <div className="empty">
          <h1>Cours introuvable</h1>
          <p>{error || 'Le cours demandé n’existe pas.'}</p>
          <Link to="/cours" className="btn btn--primary">
            Retour au catalogue
          </Link>
        </div>
      </div>
    );
  }

  const locked = course.isPremium && !course.accessible;
  const nextLesson = course.lessons.find((lesson) => !lesson.locked && !lesson.completed) || course.lessons[0];
  const startLabel = locked
    ? 'Débloquer avec Premium'
    : course.progress > 0
      ? 'Continuer le cours'
      : 'Commencer le cours';

  const start = () => {
    if (locked) {
      navigate('/premium');
      return;
    }
    if (!user) {
      navigate('/connexion', { state: { from: `/cours/${course.slug}` } });
      return;
    }
    if (nextLesson) navigate(`/cours/${course.slug}/${nextLesson.slug}`);
  };

  const enroll = async () => {
    if (!user) {
      navigate('/connexion', { state: { from: `/cours/${course.slug}` } });
      return;
    }
    setEnrolling(true);
    try {
      const data = await api.post(`/courses/${course.slug}/enroll`);
      setCourse((current) => ({ ...current, ...data.course, enrolled: true }));
    } catch (err) {
      if (err.data?.premiumRequired) navigate('/premium');
      else setError(err.message);
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div className="page">
      <section className="course-hero">
        <div className="container course-hero-grid">
          <div>
            <nav className="breadcrumb" aria-label="Fil d’Ariane">
              <Link to="/cours">Cours</Link>
              <span aria-hidden="true">/</span>
              <span>{course.category}</span>
            </nav>
            <div className="course-hero-tags">
              <span className={course.isPremium ? 'badge badge--premium' : 'badge badge--free'}>
                {course.isPremium ? 'Premium' : 'Gratuit'}
              </span>
              <span className="badge badge--muted">{course.level}</span>
              {course.enrolled && <span className="badge badge--soft">Inscrit</span>}
            </div>
            <h1 className="course-title">
              <span className={`monogram monogram--${course.accent} monogram--lg`} aria-hidden="true">
                {course.monogram}
              </span>
              {course.title}
            </h1>
            <p className="course-summary">{course.summary}</p>
            <ul className="course-meta-list">
              <li>
                <strong>{course.lessonsCount}</strong> leçons
              </li>
              <li>
                <strong>{Math.round(course.duration / 60)} h</strong> de contenu
              </li>
              <li>
                <strong>{course.lessons.filter((lesson) => lesson.hasQuiz).length}</strong> quiz corrigés
              </li>
              <li>
                <strong>{course.level}</strong>
              </li>
            </ul>
            <div className="course-hero-actions">
              <button type="button" className="btn btn--primary" onClick={start}>
                {startLabel}
              </button>
              {!course.enrolled && !locked && (
                <button type="button" className="btn btn--ghost" onClick={enroll} disabled={enrolling}>
                  {enrolling ? 'Inscription…' : 'S’inscrire au cours'}
                </button>
              )}
              {course.enrolled && (
                <Link to="/mes-cours" className="btn btn--ghost">
                  Voir mes cours
                </Link>
              )}
            </div>
            {course.progress > 0 && (
              <div className="course-hero-progress">
                <div className="course-hero-progress-head">
                  <span>Votre progression</span>
                  <strong>{course.progress} %</strong>
                </div>
                <ProgressBar value={course.progress} />
              </div>
            )}
          </div>

          <aside className="course-side-card">
            <h2>Ce que vous saurez faire</h2>
            <ul className="check-list">
              {course.outcomes.map((outcome) => (
                <li key={outcome}>{outcome}</li>
              ))}
            </ul>
            {locked && (
              <div className="course-lock-note">
                <strong>Parcours Premium</strong>
                <p>
                  Débloquez ce cours et tout le catalogue Jeux, Design et 3D. Essai gratuit de 7 jours, sans
                  engagement.
                </p>
                <Link to="/premium" className="btn btn--accent btn--block">
                  Voir les formules
                </Link>
              </div>
            )}
            {!user && !locked && (
              <p className="course-side-note">
                <Link to="/inscription">Créez un compte gratuit</Link> pour enregistrer votre progression.
              </p>
            )}
          </aside>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container course-body-grid">
          <div>
            <h2 className="section-title section-title--sm">À propos de ce cours</h2>
            <p className="course-description">{course.description}</p>

            <div className="lesson-plan-head">
              <h2 className="section-title section-title--sm">Programme</h2>
              <span className="muted">
                {course.completedLessons}/{course.lessonsCount} leçons terminées
              </span>
            </div>
            <ol className="lesson-plan">
              {course.lessons.map((lesson, index) => {
                const accessible = !lesson.locked;
                const content = (
                  <>
                    <span className="lesson-plan-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="lesson-plan-main">
                      <span className="lesson-plan-title">
                        {lesson.title}
                        {lesson.isPreview && <span className="tag-preview">Aperçu gratuit</span>}
                        {lesson.hasQuiz && <span className="tag-quiz">Quiz</span>}
                      </span>
                      <span className="lesson-plan-meta">{lesson.duration} min</span>
                    </span>
                    <span className="lesson-plan-state" aria-hidden="true">
                      {lesson.completed ? '✓' : accessible ? '→' : '🔒'}
                    </span>
                  </>
                );
                return (
                  <li key={lesson.slug} className={lesson.locked ? 'is-locked' : ''}>
                    {accessible ? (
                      <Link to={`/cours/${course.slug}/${lesson.slug}`} className="lesson-plan-row">
                        {content}
                      </Link>
                    ) : (
                      <Link to="/premium" className="lesson-plan-row">
                        {content}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          <aside className="course-info-card">
            <h2>Informations</h2>
            <dl className="info-list">
              <div>
                <dt>Catégorie</dt>
                <dd>{course.category}</dd>
              </div>
              <div>
                <dt>Niveau</dt>
                <dd>{course.level}</dd>
              </div>
              <div>
                <dt>Durée totale</dt>
                <dd>{Math.round(course.duration / 60)} heures</dd>
              </div>
              <div>
                <dt>Accès</dt>
                <dd>{course.isPremium ? 'Premium' : 'Gratuit'}</dd>
              </div>
              <div>
                <dt>Appareils</dt>
                <dd>Ordinateur et mobile</dd>
              </div>
            </dl>
            {premium && course.isPremium && (
              <p className="course-info-premium">Votre abonnement Premium débloque ce parcours.</p>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}

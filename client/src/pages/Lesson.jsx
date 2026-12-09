import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import LessonBlocks from '../components/LessonBlocks.jsx';
import Quiz from '../components/Quiz.jsx';
import { ProgressBar } from '../components/CourseCard.jsx';

export default function Lesson() {
  const { slug, lessonSlug } = useParams();
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setData(null);
    api
      .get(`/courses/${slug}/lessons/${lessonSlug}`)
      .then((payload) => {
        if (active) setData(payload);
      })
      .catch((err) => {
        if (active) setError(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, lessonSlug]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  if (loading) {
    return (
      <div className="page-loading" role="status">
        <span className="spinner" aria-hidden="true" />
        Chargement de la leçon…
      </div>
    );
  }

  if (error?.status === 402) {
    return (
      <div className="container section">
        <div className="gate-card">
          <span className="badge badge--premium">Premium</span>
          <h1>Cette leçon est réservée aux membres Premium</h1>
          <p>
            {error.data?.course?.title ? `Le cours « ${error.data.course.title} »` : 'Ce parcours'} fait partie du
            programme Premium : jeux, design et 3D, avec tous les quiz avancés.
          </p>
          <div className="gate-actions">
            <Link to="/premium" className="btn btn--primary">
              Découvrir Premium
            </Link>
            <Link to={`/cours/${slug}`} className="btn btn--ghost">
              Retour au cours
            </Link>
          </div>
          <p className="muted">Essai gratuit de 7 jours disponible pour les nouveaux membres.</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container section">
        <div className="empty">
          <h1>Leçon introuvable</h1>
          <p>{error?.message || 'Cette leçon n’existe pas.'}</p>
          <Link to={`/cours/${slug}`} className="btn btn--primary">
            Retour au cours
          </Link>
        </div>
      </div>
    );
  }

  const { course, lesson, navigation, lessons } = data;

  const markComplete = async (completed) => {
    if (!user) {
      navigate('/connexion', { state: { from: `/cours/${slug}/${lessonSlug}` } });
      return;
    }
    setSaving(true);
    try {
      const result = await api.post(`/lessons/${lesson.id}/progress`, { completed });
      setData((current) => ({
        ...current,
        lesson: { ...current.lesson, completed },
        course: { ...current.course, progress: result.course.progress },
        lessons: current.lessons.map((item) =>
          item.id === lesson.id ? { ...item, completed } : item,
        ),
      }));
      setToast(completed ? 'Leçon marquée comme terminée.' : 'Leçon marquée comme à revoir.');
      refresh();
    } catch (err) {
      setToast(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onQuizResult = (result) => {
    if (!result.passed) return;
    setData((current) => ({
      ...current,
      lesson: { ...current.lesson, completed: true, bestAttempt: { score: result.score, total: result.total } },
      course: { ...current.course, progress: result.course?.progress ?? current.course.progress },
      lessons: current.lessons.map((item) =>
        item.id === lesson.id ? { ...item, completed: true } : item,
      ),
    }));
    setToast('Quiz réussi : leçon validée et progression enregistrée.');
    refresh();
  };

  return (
    <div className="lesson-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Fil d’Ariane">
          <Link to="/cours">Cours</Link>
          <span aria-hidden="true">/</span>
          <Link to={`/cours/${course.slug}`}>{course.title}</Link>
          <span aria-hidden="true">/</span>
          <span>{lesson.title}</span>
        </nav>

        <div className="lesson-progress-strip">
          <div>
            <span className="muted">Progression du cours</span>
            <strong>{course.progress} %</strong>
          </div>
          <ProgressBar value={course.progress} />
        </div>

        <div className="lesson-layout">
          <article className="lesson-main">
            <header className="lesson-header">
              <div className="lesson-tags">
                {course.isPremium && <span className="badge badge--premium">Premium</span>}
                {lesson.isPreview && <span className="badge badge--free">Aperçu gratuit</span>}
                <span className="badge badge--muted">{lesson.duration} min</span>
                {lesson.completed && <span className="badge badge--success">Terminée</span>}
              </div>
              <h1>{lesson.title}</h1>
            </header>

            <LessonBlocks blocks={lesson.blocks} />

            {lesson.quiz && (
              <Quiz
                lessonId={lesson.id}
                quiz={lesson.quiz}
                bestAttempt={lesson.bestAttempt}
                onResult={onQuizResult}
                onNeedAccount={() => navigate('/connexion', { state: { from: `/cours/${slug}/${lessonSlug}` } })}
              />
            )}

            <div className="lesson-complete">
              <div>
                <strong>{lesson.completed ? 'Leçon terminée' : 'Vous avez terminé cette leçon ?'}</strong>
                <p>
                  {lesson.completed
                    ? 'Votre progression est enregistrée. Passez à la suite quand vous êtes prêt.'
                    : user
                      ? 'Marquez-la comme terminée pour suivre votre avancement.'
                      : 'Connectez-vous pour enregistrer votre progression.'}
                </p>
              </div>
              {lesson.completed ? (
                <button type="button" className="btn btn--ghost" onClick={() => markComplete(false)} disabled={saving}>
                  Marquer à revoir
                </button>
              ) : (
                <button type="button" className="btn btn--primary" onClick={() => markComplete(true)} disabled={saving}>
                  {saving ? 'Enregistrement…' : 'Marquer comme terminée'}
                </button>
              )}
            </div>

            <nav className="lesson-nav" aria-label="Navigation entre leçons">
              {navigation.previous ? (
                <Link to={`/cours/${course.slug}/${navigation.previous.slug}`} className="lesson-nav-link">
                  <span className="lesson-nav-label">← Précédent</span>
                  <span>{navigation.previous.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {navigation.next ? (
                <Link
                  to={`/cours/${course.slug}/${navigation.next.slug}`}
                  className="lesson-nav-link lesson-nav-link--next"
                >
                  <span className="lesson-nav-label">Suivant →</span>
                  <span>{navigation.next.title}</span>
                </Link>
              ) : (
                <Link to={`/cours/${course.slug}`} className="lesson-nav-link lesson-nav-link--next">
                  <span className="lesson-nav-label">Fin du cours</span>
                  <span>Retour au programme</span>
                </Link>
              )}
            </nav>
          </article>

          <aside className="lesson-side">
            <div className="lesson-side-head">
              <h2>Programme</h2>
              <span className="muted">
                {course.completedLessons ?? lessons.filter((item) => item.completed).length}/{lessons.length}
              </span>
            </div>
            <ol className="lesson-side-list">
              {lessons.map((item, index) => {
                const isCurrent = item.slug === lesson.slug;
                return (
                  <li key={item.slug} className={isCurrent ? 'is-current' : ''}>
                    <Link
                      to={item.locked ? '/premium' : `/cours/${course.slug}/${item.slug}`}
                      aria-current={isCurrent ? 'page' : undefined}
                    >
                      <span className={`lesson-side-state${item.completed ? ' is-done' : ''}`} aria-hidden="true">
                        {item.completed ? '✓' : item.locked ? '🔒' : index + 1}
                      </span>
                      <span className="lesson-side-body">
                        <span className="lesson-side-title">{item.title}</span>
                        <span className="lesson-side-meta">
                          {item.duration} min{item.hasQuiz ? ' · quiz' : ''}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
            <Link to={`/cours/${course.slug}`} className="lesson-side-footer">
              Vue d’ensemble du cours
            </Link>
          </aside>
        </div>
      </div>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

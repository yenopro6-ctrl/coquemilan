import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { ProgressBar } from '../components/CourseCard.jsx';

const STAT_ICONS = {
  courses: '▦',
  lessons: '✓',
  minutes: '◷',
  quiz: '◎',
};

export default function Dashboard() {
  const { user, premium, subscription } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/me/dashboard')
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

  if (loading) {
    return (
      <div className="page-loading" role="status">
        <span className="spinner" aria-hidden="true" />
        Chargement de votre tableau de bord…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container section">
        <div className="empty">
          <h1>Tableau de bord indisponible</h1>
          <p>{error || 'Réessayez dans un instant.'}</p>
        </div>
      </div>
    );
  }

  const { stats, continueLearning, completedCourses, recommended } = data;
  const firstName = user?.name?.split(' ')[0] || 'vous';
  const activeSub = subscription?.active;

  return (
    <div className="page member-page">
      <section className="member-hero">
        <div className="container member-hero-inner">
          <div>
            <p className="eyebrow">Espace membre</p>
            <h1>Bonjour, {firstName}.</h1>
            <p className="page-sub">
              {continueLearning.length
                ? 'Reprenez là où vous vous êtes arrêté, ou explorez un nouveau parcours.'
                : 'Votre espace est prêt. Choisissez un premier cours pour démarrer votre progression.'}
            </p>
          </div>
          <div className="member-hero-actions">
            <Link to="/cours" className="btn btn--primary">
              Explorer les cours
            </Link>
            {!premium && (
              <Link to="/premium" className="btn btn--ghost">
                Passer Premium
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="stat-grid">
            <div className="stat">
              <span className="stat-icon" aria-hidden="true">
                {STAT_ICONS.courses}
              </span>
              <strong>{stats.coursesStarted}</strong>
              <span>cours commencés</span>
            </div>
            <div className="stat">
              <span className="stat-icon" aria-hidden="true">
                {STAT_ICONS.lessons}
              </span>
              <strong>{stats.lessonsCompleted}</strong>
              <span>leçons terminées</span>
            </div>
            <div className="stat">
              <span className="stat-icon" aria-hidden="true">
                {STAT_ICONS.minutes}
              </span>
              <strong>{stats.minutesLearned}</strong>
              <span>minutes d’apprentissage</span>
            </div>
            <div className="stat">
              <span className="stat-icon" aria-hidden="true">
                {STAT_ICONS.quiz}
              </span>
              <strong>{stats.quizAccuracy === null ? '—' : `${stats.quizAccuracy} %`}</strong>
              <span>précision aux quiz</span>
            </div>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-main">
              <div className="panel">
                <div className="panel-head">
                  <h2>Continuer l’apprentissage</h2>
                  <Link to="/mes-cours" className="link-arrow">
                    Mes cours <span aria-hidden="true">→</span>
                  </Link>
                </div>
                {continueLearning.length ? (
                  <ul className="continue-list">
                    {continueLearning.map((course) => (
                      <li key={course.slug}>
                        <span className={`monogram monogram--${course.accent}`} aria-hidden="true">
                          {course.monogram}
                        </span>
                        <div className="continue-body">
                          <div className="continue-head">
                            <Link to={`/cours/${course.slug}`} className="continue-title">
                              {course.title}
                            </Link>
                            <span className="muted">{course.progress} %</span>
                          </div>
                          <ProgressBar value={course.progress} label={`Progression sur ${course.title}`} />
                          <div className="continue-foot">
                            <span className="muted">
                              Prochaine leçon : {course.nextLesson?.title || 'programme complet'}
                              {course.nextLesson ? ` · ${course.nextLesson.duration} min` : ''}
                            </span>
                            {course.nextLesson && (
                              <Link
                                to={`/cours/${course.slug}/${course.nextLesson.slug}`}
                                className="btn btn--ghost btn--xs"
                              >
                                Reprendre
                              </Link>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="panel-empty">
                    <p>Vous n’avez pas encore commencé de cours.</p>
                    <Link to="/cours" className="btn btn--primary btn--sm">
                      Choisir mon premier cours
                    </Link>
                  </div>
                )}
              </div>

              <div className="panel">
                <div className="panel-head">
                  <h2>Recommandé pour vous</h2>
                  <Link to="/cours" className="link-arrow">
                    Catalogue <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <div className="recommend-grid">
                  {recommended.map((course) => (
                    <Link key={course.slug} to={`/cours/${course.slug}`} className="recommend-card">
                      <span className={`monogram monogram--${course.accent} monogram--sm`} aria-hidden="true">
                        {course.monogram}
                      </span>
                      <div>
                        <p className="course-card-kicker">{course.category}</p>
                        <strong>{course.title}</strong>
                        <span className="muted">
                          {course.lessonsCount} leçons · {Math.round(course.duration / 60)} h
                        </span>
                      </div>
                      <span className={course.isPremium ? 'badge badge--premium' : 'badge badge--free'}>
                        {course.isPremium ? 'Premium' : 'Gratuit'}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              {completedCourses.length > 0 && (
                <div className="panel">
                  <div className="panel-head">
                    <h2>Cours terminés</h2>
                    <span className="badge badge--success">{completedCourses.length}</span>
                  </div>
                  <ul className="completed-list">
                    {completedCourses.map((course) => (
                      <li key={course.slug}>
                        <span className={`monogram monogram--${course.accent} monogram--sm`} aria-hidden="true">
                          {course.monogram}
                        </span>
                        <Link to={`/cours/${course.slug}`}>{course.title}</Link>
                        <span className="badge badge--success">100 %</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <aside className="dashboard-side">
              <div className={premium ? 'plan-status plan-status--active' : 'plan-status'}>
                <span className={premium ? 'badge badge--premium' : 'badge badge--muted'}>
                  {premium ? 'Premium actif' : 'Compte gratuit'}
                </span>
                <h3>{premium ? 'Tous les parcours sont ouverts.' : 'Passez à Premium'}</h3>
                <p>
                  {premium
                    ? activeSub?.endsAt
                      ? `Votre accès se termine le ${new Date(activeSub.endsAt).toLocaleDateString('fr-FR')}.`
                      : 'Profitez des cours Jeux, Design et 3D sans limite.'
                    : 'Débloquez Roblox, Unreal Engine, le design graphique et la 3D, avec un essai de 7 jours.'}
                </p>
                <Link to="/premium" className={premium ? 'btn btn--ghost btn--block' : 'btn btn--primary btn--block'}>
                  {premium ? 'Gérer mon abonnement' : 'Découvrir Premium'}
                </Link>
              </div>

              <div className="panel panel--compact">
                <h3 className="panel-title-sm">Votre profil</h3>
                <div className="mini-profile">
                  <span className={`avatar avatar--${user?.avatarColor || 'indigo'} avatar--lg`} aria-hidden="true">
                    {(user?.name || 'N').slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <strong>{user?.name}</strong>
                    <span className="muted">{user?.email}</span>
                  </div>
                </div>
                {user?.goal && <p className="mini-profile-goal">Objectif : {user.goal}</p>}
                <Link to="/profil" className="btn btn--ghost btn--block btn--sm">
                  Modifier mon profil
                </Link>
              </div>

              <div className="panel panel--compact">
                <h3 className="panel-title-sm">Accès rapide</h3>
                <ul className="quick-links">
                  <li>
                    <Link to="/mes-cours">Mes cours</Link>
                  </li>
                  <li>
                    <Link to="/progression">Ma progression détaillée</Link>
                  </li>
                  <li>
                    <Link to="/cours">Catalogue complet</Link>
                  </li>
                  <li>
                    <Link to="/premium">Abonnement Premium</Link>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}

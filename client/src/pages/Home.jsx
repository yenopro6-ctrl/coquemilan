import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import CourseCard from '../components/CourseCard.jsx';

const TRACKS = [
  { label: 'Python', accent: 'indigo' },
  { label: 'HTML', accent: 'amber' },
  { label: 'CSS', accent: 'blue' },
  { label: 'JavaScript', accent: 'amber' },
  { label: 'Roblox', accent: 'rose' },
  { label: 'Unreal Engine', accent: 'violet' },
  { label: 'Design graphique', accent: 'teal' },
  { label: '3D', accent: 'blue' },
];

const STEPS = [
  {
    number: '01',
    title: 'Choisissez votre parcours',
    text: 'Huit programmes structurés, du premier « bonjour » en Python à la création d’un niveau complet sur Unreal Engine.',
  },
  {
    number: '02',
    title: 'Pratiquez à chaque leçon',
    text: 'Chaque notion est suivie d’un exemple concret et d’un quiz corrigé. Vous validez avant d’avancer.',
  },
  {
    number: '03',
    title: 'Suivez votre progression',
    text: 'Leçons terminées, temps d’apprentissage et scores de quiz : votre tableau de bord garde la trace de tout.',
  },
];

export default function Home() {
  const { user, premium } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/courses')
      .then((data) => {
        if (active) setCourses(data.courses);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const freeCount = courses.filter((course) => !course.isPremium).length;
  const lessonsTotal = courses.reduce((sum, course) => sum + (course.lessonsCount || 0), 0);

  return (
    <div className="home">
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              Programmation · Jeux · Design · 3D
            </p>
            <h1 className="hero-title">
              Apprenez à créer,
              <br />
              <em>vraiment.</em>
            </h1>
            <p className="hero-lead">
              NOX ACADEMY réunit des cours clairs, des exercices interactifs et un suivi de progression réel pour
              vous mener du premier script à vos propres projets — sur ordinateur comme sur téléphone.
            </p>
            <div className="hero-actions">
              {user ? (
                <>
                  <Link to="/tableau-de-bord" className="btn btn--primary">
                    Reprendre mon parcours
                  </Link>
                  <Link to="/cours" className="btn btn--ghost">
                    Explorer les cours
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/inscription" className="btn btn--primary">
                    Commencer gratuitement
                  </Link>
                  <Link to="/cours" className="btn btn--ghost">
                    Voir les cours
                  </Link>
                </>
              )}
            </div>
            <ul className="hero-points">
              <li>Aucune carte bancaire requise</li>
              <li>{freeCount || 3} cours gratuits complets</li>
              <li>Progression enregistrée</li>
            </ul>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="preview-card">
              <div className="preview-head">
                <div>
                  <p className="preview-kicker">Votre tableau de bord</p>
                  <p className="preview-title">Bonjour, {user ? user.name.split(' ')[0] : 'Alex'} 👋</p>
                </div>
                <span className="preview-avatar">{(user?.name || 'Alex').slice(0, 1)}</span>
              </div>
              <div className="preview-stats">
                <div>
                  <strong>{lessonsTotal || 40}</strong>
                  <span>leçons</span>
                </div>
                <div>
                  <strong>{freeCount || 3}</strong>
                  <span>cours gratuits</span>
                </div>
                <div>
                  <strong>{premium ? 'Premium' : 'Gratuit'}</strong>
                  <span>formule</span>
                </div>
              </div>
              <div className="preview-list">
                {(courses.slice(0, 3).length
                  ? courses.slice(0, 3)
                  : [
                      { title: 'Python : les fondamentaux', monogram: 'Py', accent: 'indigo', progress: 64 },
                      { title: 'HTML & CSS : créer un site', monogram: 'Ht', accent: 'amber', progress: 32 },
                      { title: 'JavaScript : l’interactivité', monogram: 'Js', accent: 'amber', progress: 12 },
                    ]
                ).map((course) => (
                  <div className="preview-row" key={course.title}>
                    <span className={`monogram monogram--${course.accent || 'indigo'} monogram--sm`}>
                      {course.monogram}
                    </span>
                    <div className="preview-row-body">
                      <span className="preview-row-title">{course.title}</span>
                      <span className="preview-bar">
                        <span style={{ width: `${course.progress || 18}%` }} />
                      </span>
                    </div>
                    <span className="preview-percent">{course.progress || 18} %</span>
                  </div>
                ))}
              </div>
              <div className="preview-footer">
                <span className="preview-badge">Prochaine leçon</span>
                <span>Les fonctions en pratique</span>
              </div>
            </div>
            <div className="preview-float preview-float--top">
              <span className="preview-check">✓</span> Leçon validée
            </div>
            <div className="preview-float preview-float--bottom">
              <span className="preview-score">8/10</span> Quiz réussi
            </div>
          </div>
        </div>

        <div className="container track-strip">
          <span className="track-strip-label">Vous apprendrez</span>
          <ul>
            {TRACKS.map((track) => (
              <li key={track.label}>
                <span className={`track-dot track-dot--${track.accent}`} aria-hidden="true" />
                {track.label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Le catalogue</p>
              <h2 className="section-title">Huit parcours, une même exigence</h2>
              <p className="section-sub">
                Des fondamentaux du code aux moteurs de jeu et à la 3D, chaque cours est construit comme un projet
                réel, étape par étape.
              </p>
            </div>
            <Link to="/cours" className="link-arrow">
              Tous les cours <span aria-hidden="true">→</span>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid--4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="skeleton-card" />
              ))}
            </div>
          ) : (
            <div className="grid grid--4">
              {courses.map((course) => (
                <CourseCard key={course.slug} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section--soft">
        <div className="container">
          <div className="section-head section-head--center">
            <div>
              <p className="eyebrow">La méthode NOX</p>
              <h2 className="section-title">Comprendre, pratiquer, mesurer</h2>
              <p className="section-sub">
                Pas de vidéos interminables : des leçons courtes, du code à lire, des quiz pour vérifier — et une
                progression qui reste visible.
              </p>
            </div>
          </div>
          <div className="grid grid--3 steps-grid">
            {STEPS.map((step) => (
              <article key={step.number} className="step-card">
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split-card">
            <div className="split-copy">
              <p className="eyebrow">Gratuit ou Premium</p>
              <h2 className="section-title">Commencez librement. Allez plus loin quand vous voulez.</h2>
              <p className="section-sub">
                Les cours de programmation et de web sont accessibles gratuitement. Le Premium ouvre les parcours
                Jeux, Design et 3D, avec les quiz avancés et le suivi complet.
              </p>
              <ul className="check-list">
                <li>Python, HTML, CSS et JavaScript en accès libre</li>
                <li>Un essai Premium de 7 jours pour tout tester</li>
                <li>Sans engagement, résiliable à tout moment</li>
              </ul>
              <div className="split-actions">
                <Link to="/premium" className="btn btn--primary">
                  Découvrir Premium
                </Link>
                <Link to="/inscription" className="btn btn--ghost">
                  Créer mon compte
                </Link>
              </div>
            </div>
            <div className="split-panel">
              <div className="split-panel-row">
                <span>Programmation & Web</span>
                <span className="badge badge--free">Inclus</span>
              </div>
              <div className="split-panel-row">
                <span>Jeux (Roblox, Unreal)</span>
                <span className="badge badge--premium">Premium</span>
              </div>
              <div className="split-panel-row">
                <span>Design graphique</span>
                <span className="badge badge--premium">Premium</span>
              </div>
              <div className="split-panel-row">
                <span>Modélisation 3D</span>
                <span className="badge badge--premium">Premium</span>
              </div>
              <div className="split-panel-row">
                <span>Quiz & suivi de progression</span>
                <span className="badge badge--soft">Tous les comptes</span>
              </div>
              <div className="split-panel-foot">
                <strong>9,90 € / mois</strong>
                <span>ou 79 € / an — deux mois offerts</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band-inner">
          <div>
            <h2>Votre premier projet commence aujourd’hui.</h2>
            <p>Créez votre compte en trente secondes et terminez votre première leçon dès maintenant.</p>
          </div>
          <div className="cta-band-actions">
            <Link to={user ? '/cours' : '/inscription'} className="btn btn--light">
              {user ? 'Choisir un cours' : 'Créer mon compte'}
            </Link>
            <Link to="/premium" className="btn btn--outline-light">
              Voir Premium
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

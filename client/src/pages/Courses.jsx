import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import CourseCard from '../components/CourseCard.jsx';

const ACCESS_FILTERS = [
  { id: 'all', label: 'Tous' },
  { id: 'free', label: 'Gratuits' },
  { id: 'premium', label: 'Premium' },
];

export default function Courses() {
  const [params, setParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(params.get('q') || '');
  const [access, setAccess] = useState(params.get('acces') || 'all');
  const category = params.get('categorie') || 'Tous';

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/courses')
      .then((data) => {
        if (!active) return;
        setCourses(data.courses);
        setCategories(data.categories);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return courses.filter((course) => {
      if (category !== 'Tous' && course.category !== category) return false;
      if (access === 'free' && course.isPremium) return false;
      if (access === 'premium' && !course.isPremium) return false;
      if (!needle) return true;
      return (
        course.title.toLowerCase().includes(needle) ||
        course.summary.toLowerCase().includes(needle) ||
        course.category.toLowerCase().includes(needle)
      );
    });
  }, [courses, category, access, query]);

  const setCategory = (value) => {
    const next = new URLSearchParams(params);
    if (value === 'Tous') next.delete('categorie');
    else next.set('categorie', value);
    setParams(next, { replace: true });
  };

  const premiumCount = courses.filter((course) => course.isPremium).length;

  return (
    <div className="page">
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Catalogue</p>
          <h1 className="page-title">Tous les parcours NOX ACADEMY</h1>
          <p className="page-sub">
            {courses.length || 8} cours · {courses.length - premiumCount || 3} gratuits · {premiumCount || 5} Premium.
            Choisissez une compétence et avancez leçon par leçon.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="catalog-toolbar">
            <div className="search-field">
              <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                placeholder="Rechercher un cours, une compétence…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Rechercher un cours"
              />
            </div>
            <div className="segmented" role="group" aria-label="Filtrer par accès">
              {ACCESS_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  className={access === filter.id ? 'segmented-btn is-active' : 'segmented-btn'}
                  onClick={() => setAccess(filter.id)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div className="chips" role="group" aria-label="Filtrer par catégorie">
            <button
              type="button"
              className={category === 'Tous' ? 'chip is-active' : 'chip'}
              onClick={() => setCategory('Tous')}
            >
              Toutes les catégories
            </button>
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={category === item ? 'chip is-active' : 'chip'}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid--3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="skeleton-card" />
              ))}
            </div>
          ) : visible.length ? (
            <>
              <p className="results-count">
                {visible.length} cours {visible.length > 1 ? 'correspondent' : 'correspond'} à votre recherche
              </p>
              <div className="grid grid--3">
                {visible.map((course) => (
                  <CourseCard key={course.slug} course={course} />
                ))}
              </div>
            </>
          ) : (
            <div className="empty">
              <h2>Aucun cours trouvé</h2>
              <p>Essayez un autre mot-clé ou retirez les filtres pour voir tout le catalogue.</p>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  setQuery('');
                  setAccess('all');
                  setCategory('Tous');
                }}
              >
                Réinitialiser les filtres
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

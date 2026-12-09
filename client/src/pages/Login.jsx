import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Login() {
  const { user, login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to={location.state?.from || '/tableau-de-bord'} replace />;
  }

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form);
      navigate(location.state?.from || '/tableau-de-bord', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="container auth-grid">
        <div className="auth-card">
          <p className="eyebrow">Espace membre</p>
          <h1>Se connecter</h1>
          <p className="auth-sub">Retrouvez vos cours, votre progression et vos quiz.</p>

          <form onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="email">Adresse e-mail</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={update}
                placeholder="vous@exemple.com"
              />
            </div>
            <div className="field">
              <label htmlFor="password">Mot de passe</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={form.password}
                onChange={update}
                placeholder="Votre mot de passe"
              />
            </div>

            {error && (
              <p className="alert alert--error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
              {submitting ? 'Connexion…' : 'Se connecter'}
            </button>
          </form>

          <p className="auth-switch">
            Pas encore de compte ? <Link to="/inscription">Créer un compte gratuit</Link>
          </p>
        </div>

        <aside className="auth-aside">
          <p className="eyebrow">NOX ACADEMY</p>
          <h2>Votre progression vous attend.</h2>
          <ul className="check-list">
            <li>Reprenez exactement où vous vous êtes arrêté</li>
            <li>Vos scores de quiz et leçons validées sont conservés</li>
            <li>Le même espace sur ordinateur et sur téléphone</li>
          </ul>
          <div className="auth-quote">
            <p>« Une leçon par jour, et dans trois mois vous aurez un vrai projet à montrer. »</p>
            <span>La méthode NOX</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Register() {
  const { user, register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [fields, setFields] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/tableau-de-bord" replace />;

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const passwordHint = (() => {
    if (!form.password) return null;
    if (form.password.length < 8) return { tone: 'warn', text: 'Encore quelques caractères (8 minimum).' };
    if (!/[a-zA-Z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      return { tone: 'warn', text: 'Ajoutez au moins une lettre et un chiffre.' };
    }
    return { tone: 'ok', text: 'Mot de passe solide.' };
  })();

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setFields({});

    if (form.password !== form.confirm) {
      setFields({ confirm: 'Les deux mots de passe ne correspondent pas.' });
      return;
    }

    setSubmitting(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate('/tableau-de-bord', { replace: true });
    } catch (err) {
      setError(err.message);
      setFields(err.data?.fields || {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="container auth-grid">
        <div className="auth-card">
          <p className="eyebrow">Commencer gratuitement</p>
          <h1>Créer mon compte</h1>
          <p className="auth-sub">Aucune carte bancaire. Accès immédiat aux cours gratuits et aux quiz.</p>

          <form onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="name">Nom complet</label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={form.name}
                onChange={update}
                placeholder="Alex Martin"
                aria-invalid={Boolean(fields.name)}
              />
              {fields.name && <span className="field-error">{fields.name}</span>}
            </div>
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
                aria-invalid={Boolean(fields.email)}
              />
              {fields.email && <span className="field-error">{fields.email}</span>}
            </div>
            <div className="field">
              <label htmlFor="password">Mot de passe</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                value={form.password}
                onChange={update}
                placeholder="8 caractères minimum"
                aria-invalid={Boolean(fields.password)}
              />
              {fields.password ? (
                <span className="field-error">{fields.password}</span>
              ) : (
                passwordHint && <span className={`field-hint field-hint--${passwordHint.tone}`}>{passwordHint.text}</span>
              )}
            </div>
            <div className="field">
              <label htmlFor="confirm">Confirmer le mot de passe</label>
              <input
                id="confirm"
                name="confirm"
                type="password"
                autoComplete="new-password"
                required
                value={form.confirm}
                onChange={update}
                placeholder="Retapez votre mot de passe"
                aria-invalid={Boolean(fields.confirm)}
              />
              {fields.confirm && <span className="field-error">{fields.confirm}</span>}
            </div>

            {error && (
              <p className="alert alert--error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
              {submitting ? 'Création du compte…' : 'Créer mon compte'}
            </button>
            <p className="auth-terms">
              En créant un compte, vous acceptez une utilisation personnelle et respectueuse du contenu pédagogique.
            </p>
          </form>

          <p className="auth-switch">
            Déjà membre ? <Link to="/connexion">Se connecter</Link>
          </p>
        </div>

        <aside className="auth-aside">
          <p className="eyebrow">Ce qui vous attend</p>
          <h2>Un parcours clair, du premier script au projet fini.</h2>
          <ul className="check-list">
            <li>Python, HTML, CSS et JavaScript en accès gratuit</li>
            <li>Roblox, Unreal Engine, design graphique et 3D en Premium</li>
            <li>Quiz corrigés et progression enregistrée automatiquement</li>
          </ul>
          <div className="auth-stats">
            <div>
              <strong>8</strong>
              <span>parcours</span>
            </div>
            <div>
              <strong>40+</strong>
              <span>leçons</span>
            </div>
            <div>
              <strong>15</strong>
              <span>quiz</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

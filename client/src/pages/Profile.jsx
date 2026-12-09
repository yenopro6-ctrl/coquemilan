import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

const GOALS = [
  'Apprendre à coder',
  'Créer des jeux',
  'Devenir développeur web',
  'Progresser en design',
  'Se reconvertir',
];

const COLORS = [
  { id: 'indigo', label: 'Indigo' },
  { id: 'ink', label: 'Encre' },
  { id: 'emerald', label: 'Émeraude' },
  { id: 'amber', label: 'Ambre' },
];

export default function Profile() {
  const { user, refresh, logout } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    goal: user?.goal || '',
    avatarColor: user?.avatarColor || 'indigo',
    bio: user?.bio || '',
  });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [saving, setSaving] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState({ type: '', message: '' });

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const saveProfile = async (event) => {
    event.preventDefault();
    setStatus({ type: '', message: '' });
    setSaving(true);
    try {
      await api.patch('/me/profile', form);
      await refresh();
      setStatus({ type: 'success', message: 'Profil mis à jour.' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setPasswordStatus({ type: '', message: '' });
    try {
      await api.post('/me/password', passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '' });
      setPasswordStatus({ type: 'success', message: 'Mot de passe modifié.' });
    } catch (err) {
      setPasswordStatus({ type: 'error', message: err.message });
    }
  };

  if (!user) return null;

  return (
    <div className="page member-page">
      <section className="member-hero member-hero--slim">
        <div className="container member-hero-inner">
          <div>
            <p className="eyebrow">Compte</p>
            <h1>Mon profil</h1>
            <p className="page-sub">Vos informations, votre objectif d’apprentissage et la sécurité du compte.</p>
          </div>
          <Link to="/tableau-de-bord" className="btn btn--ghost">
            Tableau de bord
          </Link>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container profile-grid">
          <div className="panel">
            <div className="profile-header">
              <span className={`avatar avatar--${form.avatarColor} avatar--xl`} aria-hidden="true">
                {(form.name || 'N').slice(0, 1).toUpperCase()}
              </span>
              <div>
                <h2>{user.name}</h2>
                <p className="muted">{user.email}</p>
                <span className="badge badge--muted">
                  Membre depuis {new Date(user.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                </span>
              </div>
            </div>

            <form onSubmit={saveProfile}>
              <div className="field">
                <label htmlFor="name">Nom complet</label>
                <input id="name" name="name" value={form.name} onChange={update} required minLength={2} />
              </div>
              <div className="field">
                <label htmlFor="goal">Objectif principal</label>
                <select id="goal" name="goal" value={form.goal} onChange={update}>
                  <option value="">Choisir un objectif</option>
                  {GOALS.map((goal) => (
                    <option key={goal} value={goal}>
                      {goal}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="bio">Présentation (optionnel)</label>
                <textarea
                  id="bio"
                  name="bio"
                  rows={3}
                  maxLength={280}
                  value={form.bio}
                  onChange={update}
                  placeholder="Quelques mots sur votre parcours et vos projets."
                />
                <span className="field-hint">{form.bio.length}/280</span>
              </div>
              <div className="field">
                <span className="field-label">Couleur de l’avatar</span>
                <div className="color-picker" role="radiogroup" aria-label="Couleur de l’avatar">
                  {COLORS.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      role="radio"
                      aria-checked={form.avatarColor === color.id}
                      aria-label={color.label}
                      className={`color-dot color-dot--${color.id} ${
                        form.avatarColor === color.id ? 'is-selected' : ''
                      }`}
                      onClick={() => setForm((current) => ({ ...current, avatarColor: color.id }))}
                    />
                  ))}
                </div>
              </div>

              {status.message && (
                <p className={`alert alert--${status.type === 'error' ? 'error' : 'success'}`} role="status">
                  {status.message}
                </p>
              )}

              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? 'Enregistrement…' : 'Enregistrer les modifications'}
              </button>
            </form>
          </div>

          <div className="profile-side">
            <div className="panel">
              <h2 className="panel-title-sm">Sécurité</h2>
              <p className="muted small">
                Votre mot de passe est stocké sous forme hachée (scrypt) et n’est jamais affiché.
              </p>
              <form onSubmit={changePassword}>
                <div className="field">
                  <label htmlFor="currentPassword">Mot de passe actuel</label>
                  <input
                    id="currentPassword"
                    name="currentPassword"
                    type="password"
                    autoComplete="current-password"
                    value={passwordForm.currentPassword}
                    onChange={(event) =>
                      setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))
                    }
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="newPassword">Nouveau mot de passe</label>
                  <input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    autoComplete="new-password"
                    value={passwordForm.newPassword}
                    onChange={(event) => setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))}
                    required
                    minLength={8}
                  />
                  <span className="field-hint">8 caractères minimum, avec lettres et chiffres.</span>
                </div>
                {passwordStatus.message && (
                  <p className={`alert alert--${passwordStatus.type === 'error' ? 'error' : 'success'}`} role="status">
                    {passwordStatus.message}
                  </p>
                )}
                <button type="submit" className="btn btn--ghost btn--block">
                  Modifier le mot de passe
                </button>
              </form>
            </div>

            <div className="panel panel--compact">
              <h2 className="panel-title-sm">Session</h2>
              <p className="muted small">
                Les sessions sont stockées en base et le cookie est protégé (httpOnly, SameSite strict).
              </p>
              <button type="button" className="btn btn--ghost btn--block" onClick={logout}>
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

const FAQ = [
  {
    q: 'Que contient exactement l’offre Premium ?',
    a: 'Tous les cours, y compris les parcours Jeux (Roblox, Unreal Engine), Design graphique et 3D, ainsi que les quiz, exercices et le suivi détaillé de progression.',
  },
  {
    q: 'Puis-je essayer avant de payer ?',
    a: 'Oui. L’essai ouvre l’intégralité du catalogue pendant 7 jours, une seule fois par compte. Aucun moyen de paiement n’est demandé pour l’essai.',
  },
  {
    q: 'Comment se passe le paiement ?',
    a: 'Le paiement en ligne sécurisé est en cours de finalisation. Vous pouvez dès maintenant réserver votre formule : votre demande est enregistrée et vous serez contacté par e-mail dès l’ouverture.',
  },
  {
    q: 'Les cours gratuits restent-ils accessibles ?',
    a: 'Toujours. Python, HTML, CSS et JavaScript restent gratuits, avec ou sans abonnement Premium.',
  },
];

export default function Premium() {
  const { user, premium, subscription, refresh } = useAuth();
  const [plans, setPlans] = useState([]);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [busy, setBusy] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    api
      .get('/premium/plans')
      .then((data) => setPlans(data.plans))
      .catch(() => {});
  }, []);

  const startTrial = async () => {
    setStatus({ type: '', message: '' });
    setBusy('trial');
    try {
      const result = await api.post('/premium/trial');
      await refresh();
      setStatus({ type: 'success', message: result.message });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setBusy('');
    }
  };

  const requestPlan = async (planId) => {
    setStatus({ type: '', message: '' });
    setBusy(planId);
    try {
      const result = await api.post('/premium/request', { plan: planId });
      await refresh();
      setStatus({ type: 'success', message: result.message });
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setBusy('');
    }
  };

  const active = subscription?.active;
  const pending = subscription?.request;

  return (
    <div className="page">
      <section className="premium-hero">
        <div className="container premium-hero-inner">
          <span className="badge badge--premium">NOX Premium</span>
          <h1>Le catalogue complet, sans limite.</h1>
          <p>
            Débloquez Roblox, Unreal Engine, le design graphique et la 3D, avec les quiz, les exercices et le suivi
            détaillé de votre progression.
          </p>
          <div className="premium-hero-actions">
            {user ? (
              premium ? (
                <Link to="/tableau-de-bord" className="btn btn--primary">
                  Accéder à mes cours
                </Link>
              ) : (
                <button type="button" className="btn btn--primary" onClick={startTrial} disabled={busy === 'trial'}>
                  {busy === 'trial' ? 'Activation…' : 'Essayer 7 jours gratuitement'}
                </button>
              )
            ) : (
              <Link to="/inscription" className="btn btn--primary">
                Créer un compte gratuit
              </Link>
            )}
            <a href="#formules" className="btn btn--ghost">
              Voir les formules
            </a>
          </div>
          <p className="premium-note">
            {premium
              ? active?.endsAt
                ? `Premium actif jusqu’au ${new Date(active.endsAt).toLocaleDateString('fr-FR')}.`
                : 'Premium actif sur votre compte.'
              : 'Sans engagement · Résiliable à tout moment · Cours gratuits toujours inclus'}
          </p>
        </div>
      </section>

      <section className="section" id="formules">
        <div className="container">
          {status.message && (
            <p className={`alert alert--${status.type === 'error' ? 'error' : 'success'}`} role="status">
              {status.message}
            </p>
          )}
          {pending && (
            <p className="alert alert--info">
              Votre demande pour la formule « {pending.plan} » est enregistrée. Le paiement sécurisé ouvre très
              bientôt : vous serez prévenu par e-mail.
            </p>
          )}

          <div className="section-head">
            <div>
              <p className="eyebrow">Formules</p>
              <h2 className="section-title">Choisissez votre rythme</h2>
            </div>
            <p className="section-lead">Deux formules, le même accès complet. Changez ou arrêtez quand vous voulez.</p>
          </div>

          <div className="pricing-grid">
            {plans.map((plan) => (
              <article key={plan.id} className={`price-card ${plan.highlight ? 'price-card--featured' : ''}`}>
                {plan.highlight && <span className="price-ribbon">Le plus choisi</span>}
                <h3>{plan.name}</h3>
                <p className="price">
                  <strong>{plan.price.toFixed(2).replace('.', ',')} €</strong>
                  <span>/ {plan.cycle}</span>
                </p>
                {plan.id === 'annuel' && <p className="price-sub">soit 6,58 € par mois</p>}
                {plan.id === 'mensuel' && <p className="price-sub">facturé chaque mois</p>}
                <ul className="check-list">
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={plan.highlight ? 'btn btn--primary btn--block' : 'btn btn--ghost btn--block'}
                  onClick={() => (user ? requestPlan(plan.id) : null)}
                  disabled={!user || Boolean(premium) || Boolean(pending) || busy === plan.id}
                >
                  {!user
                    ? 'Créez un compte pour réserver'
                    : premium
                      ? 'Premium déjà actif'
                      : pending
                        ? 'Demande enregistrée'
                        : busy === plan.id
                          ? 'Enregistrement…'
                          : 'Réserver cette formule'}
                </button>
              </article>
            ))}

            <article className="price-card price-card--free">
              <h3>Gratuit</h3>
              <p className="price">
                <strong>0 €</strong>
                <span>/ toujours</span>
              </p>
              <p className="price-sub">Pour découvrir la programmation</p>
              <ul className="check-list">
                <li>Python, HTML, CSS et JavaScript</li>
                <li>Leçons complètes et quiz</li>
                <li>Suivi de progression</li>
                <li>Espace membre personnel</li>
              </ul>
              <Link to={user ? '/cours' : '/inscription'} className="btn btn--ghost btn--block">
                {user ? 'Accéder aux cours gratuits' : 'Commencer gratuitement'}
              </Link>
            </article>
          </div>

          <div className="compare-wrap">
            <table className="compare">
              <caption>Comparaison des accès</caption>
              <thead>
                <tr>
                  <th scope="col">Contenu</th>
                  <th scope="col">Gratuit</th>
                  <th scope="col">Premium</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Python, HTML, CSS, JavaScript</th>
                  <td className="yes">Inclus</td>
                  <td className="yes">Inclus</td>
                </tr>
                <tr>
                  <th scope="row">Roblox et Unreal Engine</th>
                  <td className="no">—</td>
                  <td className="yes">Inclus</td>
                </tr>
                <tr>
                  <th scope="row">Design graphique et 3D</th>
                  <td className="no">—</td>
                  <td className="yes">Inclus</td>
                </tr>
                <tr>
                  <th scope="row">Quiz et exercices corrigés</th>
                  <td className="yes">Inclus</td>
                  <td className="yes">Inclus</td>
                </tr>
                <tr>
                  <th scope="row">Suivi de progression détaillé</th>
                  <td className="yes">Inclus</td>
                  <td className="yes">Inclus</td>
                </tr>
                <tr>
                  <th scope="row">Nouveaux parcours en priorité</th>
                  <td className="no">—</td>
                  <td className="yes">Inclus</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section section--muted">
        <div className="container narrow">
          <p className="eyebrow">Questions fréquentes</p>
          <h2 className="section-title">Tout ce qu’il faut savoir</h2>
          <div className="faq">
            {FAQ.map((item, index) => (
              <div key={item.q} className={`faq-item ${openFaq === index ? 'is-open' : ''}`}>
                <button type="button" className="faq-question" onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>
                  <span>{item.q}</span>
                  <span aria-hidden="true">{openFaq === index ? '−' : '+'}</span>
                </button>
                {openFaq === index && <p className="faq-answer">{item.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

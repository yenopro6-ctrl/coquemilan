import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page notfound">
      <div className="container narrow">
        <p className="eyebrow">Erreur 404</p>
        <h1>Cette page n’existe pas.</h1>
        <p className="page-sub">
          Le lien est peut-être incomplet ou la page a été déplacée. Reprenez depuis l’accueil ou le catalogue.
        </p>
        <div className="notfound-actions">
          <Link to="/" className="btn btn--primary">
            Retour à l’accueil
          </Link>
          <Link to="/cours" className="btn btn--ghost">
            Voir les cours
          </Link>
        </div>
      </div>
    </div>
  );
}

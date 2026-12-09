import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

function Logo() {
  return (
    <Link to="/" className="brand" aria-label="NOX ACADEMY — accueil">
      <span className="brand-mark" aria-hidden="true">
        N
      </span>
      <span className="brand-text">
        NOX<span className="brand-text-light">ACADEMY</span>
      </span>
    </Link>
  );
}

export default function Layout() {
  const { user, premium, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    setUserMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setUserMenu(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const links = (
    <>
      <NavLink to="/cours" className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}>
        Cours
      </NavLink>
      <NavLink to="/premium" className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}>
        Premium
      </NavLink>
      {user && (
        <>
          <NavLink
            to="/tableau-de-bord"
            className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}
          >
            Tableau de bord
          </NavLink>
          <NavLink to="/mes-cours" className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}>
            Mes cours
          </NavLink>
          <NavLink to="/progression" className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}>
            Progression
          </NavLink>
        </>
      )}
    </>
  );

  return (
    <div className="site">
      <header className="site-header">
        <div className="container header-inner">
          <Logo />
          <nav className="nav-links" aria-label="Navigation principale">
            {links}
          </nav>
          <div className="header-actions">
            {user ? (
              <div className="user-menu" ref={menuRef}>
                <button
                  type="button"
                  className="user-trigger"
                  aria-haspopup="menu"
                  aria-expanded={userMenu}
                  onClick={() => setUserMenu((open) => !open)}
                >
                  <span className={`avatar avatar--${user.avatarColor || 'indigo'}`} aria-hidden="true">
                    {initials(user.name)}
                  </span>
                  <span className="user-trigger-name">{user.name.split(' ')[0]}</span>
                  <svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true" className="chevron">
                    <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  </svg>
                </button>
                {userMenu && (
                  <div className="user-dropdown" role="menu">
                    <div className="user-dropdown-head">
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                      <span className={premium ? 'badge badge--premium' : 'badge badge--muted'}>
                        {premium ? 'Premium actif' : 'Compte gratuit'}
                      </span>
                    </div>
                    <Link to="/tableau-de-bord" className="user-dropdown-link" role="menuitem">
                      Tableau de bord
                    </Link>
                    <Link to="/mes-cours" className="user-dropdown-link" role="menuitem">
                      Mes cours
                    </Link>
                    <Link to="/progression" className="user-dropdown-link" role="menuitem">
                      Ma progression
                    </Link>
                    <Link to="/profil" className="user-dropdown-link" role="menuitem">
                      Mon profil
                    </Link>
                    <Link to="/premium" className="user-dropdown-link" role="menuitem">
                      Abonnement Premium
                    </Link>
                    <button
                      type="button"
                      className="user-dropdown-link user-dropdown-link--danger"
                      role="menuitem"
                      onClick={logout}
                    >
                      Se déconnecter
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/connexion" className="btn btn--ghost btn--sm">
                  Connexion
                </Link>
                <Link to="/inscription" className="btn btn--primary btn--sm">
                  Commencer
                </Link>
              </>
            )}
          </div>
          <button
            type="button"
            className="burger"
            aria-label="Ouvrir le menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
        {menuOpen && (
          <div className="mobile-panel">
            <nav aria-label="Navigation mobile" className="mobile-nav">
              {links}
            </nav>
            <div className="mobile-panel-actions">
              {user ? (
                <>
                  <Link to="/profil" className="btn btn--ghost btn--block">
                    Mon profil
                  </Link>
                  <button type="button" className="btn btn--primary btn--block" onClick={logout}>
                    Se déconnecter
                  </button>
                </>
              ) : (
                <>
                  <Link to="/connexion" className="btn btn--ghost btn--block">
                    Connexion
                  </Link>
                  <Link to="/inscription" className="btn btn--primary btn--block">
                    Créer un compte
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Logo />
            <p>
              La plateforme pour apprendre à coder, créer des jeux et maîtriser le design — avec des cours clairs,
              des exercices corrigés et un suivi réel de votre progression.
            </p>
          </div>
          <div className="footer-col">
            <h4>Apprendre</h4>
            <Link to="/cours?categorie=Programmation">Programmation</Link>
            <Link to="/cours?categorie=Web">Développement web</Link>
            <Link to="/cours?categorie=Jeux">Création de jeux</Link>
            <Link to="/cours?categorie=Design">Design graphique</Link>
            <Link to="/cours?categorie=3D">Modélisation 3D</Link>
          </div>
          <div className="footer-col">
            <h4>Mon espace</h4>
            <Link to="/tableau-de-bord">Tableau de bord</Link>
            <Link to="/mes-cours">Mes cours</Link>
            <Link to="/progression">Progression</Link>
            <Link to="/profil">Profil</Link>
          </div>
          <div className="footer-col">
            <h4>NOX ACADEMY</h4>
            <Link to="/premium">Abonnement Premium</Link>
            <Link to="/inscription">Créer un compte</Link>
            <Link to="/connexion">Se connecter</Link>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} NOX ACADEMY. Tous droits réservés.</span>
          <span>Apprendre en construisant.</span>
        </div>
      </footer>
    </div>
  );
}

/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import type { ReactNode } from 'react'
import { Symbols } from './Symbols'
type FrameProps = {
  /** Page du menu à mettre en avant ; aucune sur la page 404. */
  active?:
    | 'Accueil'
    | 'Societe'
    | 'Catalogue'
    | 'Particuliers'
    | 'Professionnels'
    | 'Recettes'
    | 'Contact'
  className: string
  banner?: ReactNode
  children: ReactNode
}
export function Frame({ active, className, banner, children }: FrameProps) {
  return (
    <div className={`lbv2 ${className}`}>
      <Symbols />
      <a className="skip" href="#contenu">
        Aller au contenu
      </a>
      <div className="mast" id="accueil">
        <div className="header-slot">
          <Header active={active} />
        </div>
        {banner}
      </div>
      {children}
      <Footer active={active} />
    </div>
  )
}
function Header({ active }: Pick<FrameProps, 'active'>) {
  return (
    <header>
      <div className="wrap header-row">
        <a
          href="/labaya-v2.preview#accueil"
          className="brand"
          aria-label="LaBaya Distribution, accueil"
        >
          <img
            src="/labaya-v2/assets/labaya-blanc.svg"
            width="319"
            height="133"
            alt="LaBaya Distribution"
          />
        </a>
        <nav id="navigation" aria-label="Navigation principale">
          <a
            className="home-link"
            aria-current={active === 'Accueil' ? 'page' : undefined}
            href="/labaya-v2.preview#accueil"
          >
            Accueil
          </a>
          <a
            aria-current={active === 'Societe' ? 'page' : undefined}
            href="/labaya-v2.preview/societe"
          >
            La société
          </a>
          <div className="submenu">
            <a
              className="range-link"
              aria-current={active === 'Catalogue' ? 'page' : undefined}
              href="/labaya-v2.preview/produits"
            >
              Nos produits
            </a>
            <button
              type="button"
              className="nav-products"
              aria-label="Afficher les gammes"
              aria-controls="subnav"
              aria-expanded="false"
            >
              <svg className="ico">
                <use href="#chevron" />
              </svg>
            </button>
            <div className="subnav" id="subnav" hidden>
              <a href="/labaya-v2.preview/produits">Tous les produits</a>
              <a href="/labaya-v2.preview/produits#frites">Frites surgelées</a>
              <a href="/labaya-v2.preview/produits#legumes">Légumes surgelés</a>
              <a href="/labaya-v2.preview/produits#fruits">Fruits surgelés</a>
              <a
                aria-current={active === 'Recettes' ? 'page' : undefined}
                href="/labaya-v2.preview/recettes"
              >
                Nos recettes
              </a>
            </div>
          </div>
          <a
            aria-current={active === 'Professionnels' ? 'page' : undefined}
            href="/labaya-v2.preview/professionnels"
          >
            Professionnels
          </a>
          <a
            aria-current={active === 'Particuliers' ? 'page' : undefined}
            href="/labaya-v2.preview/particuliers"
          >
            Particuliers
          </a>
          <a
            aria-current={active === 'Contact' ? 'page' : undefined}
            href="/labaya-v2.preview/contact"
          >
            Contact
          </a>
          <div className="nav-foot">
            <div className="nav-foot-row">
              <span className="nav-foot-label">Suivez-nous</span>
              <Networks />
            </div>
          </div>
        </nav>
        <div className="utilities">
          <div className="languages" role="group" aria-label="Langue du menu">
            <button
              lang="fr"
              aria-label="Français"
              aria-pressed="true"
              type="button"
            >
              FR
            </button>
            <button
              lang="ar"
              aria-label="العربية (bientôt disponible)"
              aria-disabled="true"
              title="Version arabe bientôt disponible"
              aria-pressed="false"
              type="button"
            >
              AR
            </button>
          </div>
          {/* Maquette : le lien arabe et les réseaux ne mènent encore nulle part */}
          <a
            className="lang-link"
            href="#"
            lang="ar"
            hrefLang="ar"
            aria-disabled="true"
            title="Version arabe bientôt disponible"
          >
            العربية
          </a>
          <div className="nav-social" role="group" aria-label="Réseaux sociaux">
            {RESEAUX.map((r) => (
              <a key={r.nom} href="#" aria-label={r.nom} aria-disabled="true">
                {r.icone}
              </a>
            ))}
          </div>
        </div>
        <button
          className="menu-toggle"
          aria-controls="navigation"
          aria-expanded="false"
          aria-label="Ouvrir le menu"
          type="button"
        >
          <span />
          <span />
          <b className="menu-label" aria-hidden="true">
            Menu
          </b>
        </button>
      </div>
    </header>
  )
}
const RESEAUX = [
  {
    nom: 'Facebook',
    icone: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14 22V13h3.1l.48-3.6H14V7.1c0-1.1.3-1.8 1.82-1.8h1.95V2.12A24 24 0 0 0 14.94 2c-3.05 0-5.12 1.86-5.12 5.25V9.4H6.5V13h3.32v9Z" />
      </svg>
    ),
  },
  {
    nom: 'Instagram',
    icone: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5.4" />
          <circle cx="12" cy="12" r="4.35" />
        </g>
        <circle cx="17.65" cy="6.4" r="1.25" />
      </svg>
    ),
  },
  {
    nom: 'TikTok',
    icone: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M13 2h3.5A5.55 5.55 0 0 0 22 7.5V11a9 9 0 0 1-5.5-1.86v6.25a6.65 6.65 0 1 1-7.7-6.56v3.63a3.12 3.12 0 1 0 4.2 2.93Z" />
      </svg>
    ),
  },
]
function Networks() {
  return (
    <div className="networks">
      <a aria-label="Facebook" aria-disabled="true">
        <svg viewBox="0 0 24 24">
          <path d="M14 22V13h3.1l.48-3.6H14V7.1c0-1.1.3-1.8 1.82-1.8h1.95V2.12A24 24 0 0 0 14.94 2c-3.05 0-5.12 1.86-5.12 5.25V9.4H6.5V13h3.32v9Z" />
        </svg>
      </a>
      <a aria-label="Instagram" aria-disabled="true">
        <svg viewBox="0 0 24 24">
          <g fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5.4" />
            <circle cx="12" cy="12" r="4.35" />
          </g>
          <circle cx="17.65" cy="6.4" r="1.25" />
        </svg>
      </a>
      <a aria-label="TikTok" aria-disabled="true">
        <svg viewBox="0 0 24 24">
          <path d="M13 2h3.5A5.55 5.55 0 0 0 22 7.5V11a9 9 0 0 1-5.5-1.86v6.25a6.65 6.65 0 1 1-7.7-6.56v3.63a3.12 3.12 0 1 0 4.2 2.93Z" />
        </svg>
      </a>
    </div>
  )
}
function Footer({ active }: Pick<FrameProps, 'active'>) {
  return (
    <footer>
      <div className="wrap">
        <a href="/labaya-v2.preview#accueil" className="brand">
          <img
            src="/labaya-v2/assets/labaya.svg"
            width="319"
            height="133"
            alt="LaBaya Distribution, retour à l’accueil"
          />
        </a>
        <span>© LaBaya Distribution 2026</span>
        <a
          aria-current={active === 'Catalogue' ? 'page' : undefined}
          href="/labaya-v2.preview/produits"
        >
          Nos produits
        </a>
        <a
          aria-current={active === 'Recettes' ? 'page' : undefined}
          href="/labaya-v2.preview/recettes"
        >
          Recettes
        </a>
        <a href="/labaya-v2.preview#faq">FAQ</a>
        <a
          aria-current={active === 'Contact' ? 'page' : undefined}
          href="/labaya-v2.preview/contact"
        >
          Contact
        </a>
        <Networks />
      </div>
    </footer>
  )
}

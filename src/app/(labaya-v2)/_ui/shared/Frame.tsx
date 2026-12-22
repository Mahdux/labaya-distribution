/* eslint-disable @next/next/no-html-link-for-pages -- liens classiques voulus : chaque page recharge ses interactions */
import type { ReactNode } from 'react'
import { getReglages } from '@/v2/lire'
import { Reseaux } from './Reseaux'
import type { Reglages } from '@/v2/catalogue'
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
export async function Frame({ active, className, banner, children }: FrameProps) {
  const reglages = await getReglages()
  return (
    <div className={`lbv2 ${className}`}>
      <Symbols />
      <a className="skip" href="#contenu">
        Aller au contenu
      </a>
      <div className="mast" id="accueil">
        <div className="header-slot">
          <Header active={active} reglages={reglages} />
        </div>
        {banner}
      </div>
      {children}
      <Footer active={active} reglages={reglages} />
    </div>
  )
}
type BarreProps = Pick<FrameProps, 'active'> & { reglages: Reglages }
function Header({ active, reglages }: BarreProps) {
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
              <div className="networks">
<Reseaux reglages={reglages} />
</div>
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
          {/* La version arabe de la V2 n'existe pas encore : le lien ne mène nulle part. */}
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
            <Reseaux reglages={reglages} />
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
function Footer({ active, reglages }: BarreProps) {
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
        <span>© LaBaya Distribution {new Date().getFullYear()}</span>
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
        <div className="networks">
<Reseaux reglages={reglages} />
</div>
      </div>
    </footer>
  )
}

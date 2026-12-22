import type { ReactNode } from 'react'
import { lienSite } from '@/v2/adresses'
import { autreLangue, type Langue } from '@/v2/langue'
import { getReglages } from '@/v2/lire'
import { contexte } from './langue'
import { Reseaux } from './Reseaux'
import type { Reglages } from '@/v2/catalogue'
import { Symbols } from './Symbols'

/** Chaque langue porte son propre nom, quelle que soit celle de la page. */
const NOM_LANGUE: Record<Langue, string> = { fr: 'Français', ar: 'العربية' }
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
  /** Adresse de la page sur le site (« /produits »), pour la proposer dans l'autre langue. */
  chemin?: string
  className: string
  banner?: ReactNode
  children: ReactNode
}
export async function Frame({ active, chemin = '/', className, banner, children }: FrameProps) {
  const { langue, ui } = await contexte()
  const reglages = await getReglages(langue)
  return (
    <div className={`lbv2 ${className}`}>
      <Symbols />
      <a className="skip" href="#contenu">
        {ui.nav.contenu}
      </a>
      <div className="mast" id="accueil">
        <div className="header-slot">
          <Header active={active} chemin={chemin} reglages={reglages} />
        </div>
        {banner}
      </div>
      {children}
      <Footer active={active} reglages={reglages} />
    </div>
  )
}
type BarreProps = Pick<FrameProps, 'active'> & { reglages: Reglages }
async function Header({ active, chemin, reglages }: BarreProps & { chemin: string }) {
  const { langue, ui, lien } = await contexte()
  const autre = autreLangue(langue)
  return (
    <header>
      <div className="wrap header-row">
        <a
          href={lien('/#accueil')}
          className="brand"
          aria-label={ui.nav.logo}
        >
          <img
            src="/labaya-v2/assets/labaya-blanc.svg"
            width="319"
            height="133"
            alt="LaBaya Distribution"
          />
        </a>
        <nav id="navigation" aria-label={ui.nav.principale}>
          <a
            className="home-link"
            aria-current={active === 'Accueil' ? 'page' : undefined}
            href={lien('/#accueil')}
          >
            {ui.nav.accueil}
          </a>
          <a
            aria-current={active === 'Societe' ? 'page' : undefined}
            href={lien('/societe')}
          >
            {ui.nav.societe}
          </a>
          <div className="submenu">
            <a
              className="range-link"
              aria-current={active === 'Catalogue' ? 'page' : undefined}
              href={lien('/produits')}
            >
              {ui.nav.produits}
            </a>
            <button
              type="button"
              className="nav-products"
              aria-label={ui.nav.gammes}
              aria-controls="subnav"
              aria-expanded="false"
            >
              <svg className="ico">
                <use href="#chevron" />
              </svg>
            </button>
            <div className="subnav" id="subnav" hidden>
              <a href={lien('/produits')}>{ui.nav.tous}</a>
              <a href={lien('/produits#frites')}>{ui.famillesSurgelees.frites}</a>
              <a href={lien('/produits#legumes')}>{ui.famillesSurgelees.legumes}</a>
              <a href={lien('/produits#fruits')}>{ui.famillesSurgelees.fruits}</a>
              <a
                aria-current={active === 'Recettes' ? 'page' : undefined}
                href={lien('/recettes')}
              >
                {ui.nav.recettes}
              </a>
            </div>
          </div>
          <a
            aria-current={active === 'Professionnels' ? 'page' : undefined}
            href={lien('/professionnels')}
          >
            {ui.nav.professionnels}
          </a>
          <a
            aria-current={active === 'Particuliers' ? 'page' : undefined}
            href={lien('/particuliers')}
          >
            {ui.nav.particuliers}
          </a>
          <a
            aria-current={active === 'Contact' ? 'page' : undefined}
            href={lien('/contact')}
          >
            {ui.nav.contact}
          </a>
          <div className="nav-foot">
            <div className="nav-foot-row">
              <span className="nav-foot-label">{ui.nav.suivez}</span>
              <div className="networks">
                <Reseaux reglages={reglages} />
              </div>
            </div>
          </div>
        </nav>
        <div className="utilities">
          {/* La même page, dans l'autre langue. */}
          <a className="lang-link" href={lienSite(chemin, autre)} lang={autre} hrefLang={autre} data-langue={autre}>
            {NOM_LANGUE[autre]}
          </a>
          <div className="nav-social" role="group" aria-label={ui.nav.reseaux}>
            <Reseaux reglages={reglages} />
          </div>
        </div>
        <button
          className="menu-toggle"
          aria-controls="navigation"
          aria-expanded="false"
          aria-label={ui.nav.ouvrir}
          type="button"
        >
          <span />
          <span />
          <b className="menu-label" aria-hidden="true">
            {ui.nav.menu}
          </b>
        </button>
      </div>
    </header>
  )
}
async function Footer({ active, reglages }: BarreProps) {
  const { ui, lien } = await contexte()
  return (
    <footer>
      <div className="wrap">
        <a href={lien('/#accueil')} className="brand">
          <img
            src="/labaya-v2/assets/labaya.svg"
            width="319"
            height="133"
            alt={ui.nav.retour}
          />
        </a>
        <span>
          <bdi dir="ltr">© LaBaya Distribution {new Date().getFullYear()}</bdi>
        </span>
        <a
          aria-current={active === 'Catalogue' ? 'page' : undefined}
          href={lien('/produits')}
        >
          {ui.nav.produits}
        </a>
        <a
          aria-current={active === 'Recettes' ? 'page' : undefined}
          href={lien('/recettes')}
        >
          {ui.nav.recettesCourt}
        </a>
        <a href={lien('/#faq')}>{ui.nav.faq}</a>
        <a
          aria-current={active === 'Contact' ? 'page' : undefined}
          href={lien('/contact')}
        >
          {ui.nav.contact}
        </a>
        <div className="networks">
                <Reseaux reglages={reglages} />
              </div>
      </div>
    </footer>
  )
}

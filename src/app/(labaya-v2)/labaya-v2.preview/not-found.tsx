/* eslint-disable @next/next/no-html-link-for-pages -- navigation par rechargement complet, voulue dans toute la V2 */
import { Frame } from '../_ui/shared/Frame'
export default function NotFound() {
  return (
    <Frame className="page-introuvable">
      <title>Page introuvable · LaBaya</title>
      <main id="contenu" className="introuvable wrap space">
        <div className="label">Erreur 404</div>
        <h1>
          Page <em>introuvable</em>
        </h1>
        <p>Cette page n’existe pas ou a changé d’adresse.</p>
        <div className="introuvable-actions">
          <a className="btn primary" href="/labaya-v2.preview/produits">
            Voir nos produits
          </a>
          <a href="/labaya-v2.preview">Retour à l’accueil</a>
        </div>
      </main>
    </Frame>
  )
}

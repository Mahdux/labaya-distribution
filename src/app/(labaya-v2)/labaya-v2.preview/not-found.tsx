/* eslint-disable @next/next/no-html-link-for-pages -- navigation par rechargement complet, voulue dans toute la V2 */
import { getPage } from '@/v2/lire'
import { Frame } from '../_ui/shared/Frame'
import { sansMarques, Titre } from '../_ui/shared/Texte'

export default async function NotFound() {
  const { message: t } = await getPage('introuvable')
  return (
    <Frame className="page-introuvable">
      <title>{`${sansMarques(t.titre)} · LaBaya`}</title>
      <main id="contenu" className="introuvable wrap space">
        <div className="label">{t.label}</div>
        <h1>
          <Titre texte={t.titre} />
        </h1>
        <p>{t.texte}</p>
        <div className="introuvable-actions">
          <a className="btn primary" href="/labaya-v2.preview/produits">
            {t.bouton}
          </a>
          <a href="/labaya-v2.preview">{t.lien}</a>
        </div>
      </main>
    </Frame>
  )
}

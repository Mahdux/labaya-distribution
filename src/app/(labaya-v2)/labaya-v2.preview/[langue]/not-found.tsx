import { remplacer } from '@/v2/langue'
import { getPage } from '@/v2/lire'
import { sansMarques } from '@/v2/texte'
import { Frame } from '../../_ui/shared/Frame'
import { contexte } from '../../_ui/shared/langue'
import { Titre } from '../../_ui/shared/Texte'

export default async function NotFound() {
  const { langue, ui, lien } = await contexte()
  const { message: t } = await getPage('introuvable', langue)
  return (
    <Frame className="page-introuvable">
      <title>{remplacer(ui.seo.introuvable, { titre: sansMarques(t.titre) })}</title>
      <main id="contenu" className="introuvable wrap space">
        <div className="label">{t.label}</div>
        <h1>
          <Titre texte={t.titre} />
        </h1>
        <p>{t.texte}</p>
        <div className="introuvable-actions">
          <a className="btn primary" href={lien('/produits')}>
            {t.bouton}
          </a>
          <a href={lien('/')}>{t.lien}</a>
        </div>
      </main>
    </Frame>
  )
}

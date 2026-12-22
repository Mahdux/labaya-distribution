import { productHref } from '@/v2/adresses'
import type { Fiche } from '@/v2/catalogue'
import { remplacer } from '@/v2/langue'
import { motsArabes } from '@/v2/recherche'
import { Icone } from '../shared/Icone'
import { taillesRecadrees } from '../shared/Image'
import { contexte } from '../shared/langue'
import { norm } from '../shared/norm'

export async function ProductCard({
  fiche: { slug, name, brand, format, family, photo },
  alias = '',
  eager = false,
}: {
  fiche: Fiche
  /** Autre nom qui trouve ce produit dans la recherche. */
  alias?: string
  /** Visible dès l'arrivée sur la page : image chargée tout de suite. */
  eager?: boolean
}) {
  const { langue, ui } = await contexte()
  const mini = photo.mini ?? photo
  const sizes = taillesRecadrees(
    photo,
    [
      ['max-width: 599px', 43, 'vw'],
      ['max-width: 1650px', 14, 'vw'],
      ['', 222, 'px'],
    ],
    // La carte montre un cadre en hauteur (2 sur 3).
    1.08,
  )
  return (
    <article className={'reference ' + family} data-id={slug} data-name={norm(`${name} ${brand} ${ui.motsRecherche[family]} ${alias} ${langue === 'ar' ? motsArabes(`${alias} ${brand}`) : ''}`)}>
      <div className="packshot">
        <img
          className="pack-img"
          src={mini.src}
          {...(photo.srcSet && { srcSet: photo.srcSet, sizes })}
          width={mini.width}
          height={mini.height}
          alt={photo.alt}
          decoding="async"
          loading={eager ? undefined : 'lazy'}
        />
      </div>
      <button type="button" className="save-ref" aria-pressed="false" aria-label={remplacer(ui.catalogue.selectionner, { nom: name })}>
        <Icone id="favori" />
      </button>
      <div className="legend">
        <p className="maker">
          {brand}
          <Icone id="go" />
        </p>
        <h3>
          <a className="open-ref" href={productHref(slug, langue)}>
            <span>{name}</span>
          </a>
        </h3>
        <p className="format">{format}</p>
      </div>
    </article>
  )
}

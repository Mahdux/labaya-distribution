import { productHref } from '@/v2/adresses'
import type { Fiche } from '@/v2/catalogue'
import { Icone } from '../shared/Icone'
import { taillesRecadrees } from '../shared/Image'
import { norm } from '../shared/norm'

// Mots en plus du nom et de la marque : on trouve aussi un produit par sa gamme.
const GAMME = {
  legumes: 'légumes surgelés surgelées',
  fruits: 'fruits surgelés surgelées',
  frites: 'frites surgelés surgelées pommes de terre patates',
}

export function ProductCard({
  fiche: { slug, name, brand, format, family, photo },
  eager = false,
}: {
  fiche: Fiche
  /** Visible dès l'arrivée sur la page : image chargée tout de suite. */
  eager?: boolean
}) {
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
    <article className={'reference ' + family} data-id={slug} data-name={norm(`${name} ${brand} ${GAMME[family]}`)}>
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
      <button type="button" className="save-ref" aria-pressed="false" aria-label={'Sélectionner ' + name}>
        <Icone id="favori" />
      </button>
      <div className="legend">
        <p className="maker">
          {brand}
          <Icone id="go" />
        </p>
        <h3>
          <a className="open-ref" href={productHref(slug)}>
            <span>{name}</span>
          </a>
        </h3>
        <p className="format">{format}</p>
      </div>
    </article>
  )
}

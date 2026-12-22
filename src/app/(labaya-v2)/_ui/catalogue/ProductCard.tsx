import { norm } from '../shared/norm'
import { productHref } from '../produit/adresses'
import type { ProductSample } from './products'

// Mots en plus du nom et de la marque : on trouve aussi un produit par sa gamme.
const GAMME = {
  legumes: 'légumes surgelés surgelées',
  fruits: 'fruits surgelés surgelées',
  frites: 'frites surgelés surgelées pommes de terre patates',
}

export function ProductCard({
  product,
  family,
  eager = false,
}: {
  product: ProductSample
  family: 'legumes' | 'fruits' | 'frites'
  /** Visible dès l'arrivée sur la page : image chargée tout de suite. */
  eager?: boolean
}) {
  const { src, srcSet, sizes, width, height, alt, name, brand, format } =
    product
  return (
    <article className={'reference ' + family} data-id={product.id} data-name={norm(`${name} ${brand} ${GAMME[family]}`)}>
      <div className="packshot">
        <img
          className="pack-img"
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          width={width}
          height={height}
          alt={alt}
          decoding="async"
          loading={eager ? undefined : 'lazy'}
        />
      </div>
      <button
        type="button"
        className="save-ref"
        aria-pressed="false"
        aria-label={'Sélectionner ' + name}
      >
        <svg className="ico" aria-hidden="true">
          <use href="#favori" />
        </svg>
      </button>
      <div className="legend">
        <p className="maker">
          {brand}
          <svg className="ico" aria-hidden="true">
            <use href="#go" />
          </svg>
        </p>
        <h3>
          <a className="open-ref" href={productHref(product.id)}>
            <span>{name}</span>
          </a>
        </h3>
        <p className="format">{format}</p>
      </div>
    </article>
  )
}

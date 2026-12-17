import type { ProductSample } from './products'
export function ProductCard({
  product,
  family,
}: {
  product: ProductSample
  family: 'legumes' | 'fruits' | 'frites'
}) {
  const { src, srcSet, sizes, width, height, alt, name, brand, format } =
    product
  return (
    <article className={'reference ' + family} data-name={(name + ' ' + brand).toLowerCase()}>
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
          <a
            className="open-ref"
            href={
              product.id === 'brocolis'
                ? '/labaya-v2.preview/produits/brocolis'
                : '#contact'
            }
            data-contact={product.id === 'brocolis' ? undefined : name}
          >
            <span>{name}</span>
          </a>
        </h3>
        <p className="format">{format}</p>
      </div>
    </article>
  )
}

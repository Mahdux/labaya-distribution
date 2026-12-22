export const Icone = ({ id }: { id: string }) => (
  <svg className="ico" aria-hidden="true">
    <use href={'#' + id} />
  </svg>
)

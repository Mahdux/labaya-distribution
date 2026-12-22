/** Champ piège : invisible pour un visiteur, rempli par les robots (voir lib/forms/handler.ts). */
export const Piege = () => (
  <input type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="newsletter-hp" />
)

/* eslint-disable @next/next/no-img-element -- le back-office Payload n'utilise pas next/image */

/** Logo de la page de connexion : version couleur en mode clair, blanche en mode sombre. */
export function Logo() {
  const style = { width: 220, height: 'auto', margin: '0 auto' } as const
  return (
    <>
      <img src="/brand/labaya-logo.svg" alt="Labaya Distribution" width={324} height={138} className="labaya-logo--light" style={style} />
      <img src="/brand/labaya-logo-blanc.svg" alt="" aria-hidden="true" width={324} height={138} className="labaya-logo--dark" style={style} />
    </>
  )
}

import s from './proto.module.css'

export type Point = { id: 'since' | 'ready' | 'cold'; title: React.ReactNode; text: string }
export type WhyCopy = { title: string; intro: string; points: Point[] }

const ICON = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** Pictogrammes au trait 1,75 px, comme ceux du parcours de l'accueil. */
export function PointIcon({ id, className }: { id: Point['id']; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...ICON}>
      {id === 'since' ? (
        <path d="M5.5 5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4" />
      ) : id === 'ready' ? (
        <path d="M6.5 3h11l-1 4h-9l-1-4ZM7.5 7 6.5 21h11l-1-14M10 12h4" />
      ) : (
        <path d="M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10" />
      )}
    </svg>
  )
}

/** Liste : le modèle du client. Titre et introduction à gauche, trois points séparés par des filets à droite. */
export function Liste({ copy }: { copy: WhyCopy }) {
  return (
    <section className="page-section" aria-labelledby="why-title">
      <div className={`page-container ${s.liste}`}>
        <div className={s.lead}>
          <h2 id="why-title" className="type-h2 text-brand">
            {copy.title}
          </h2>
          <p className={`type-body ${s.intro}`}>{copy.intro}</p>
        </div>
        <ul className={s.rows}>
          {copy.points.map((p) => (
            <li key={p.id} className={s.row}>
              <PointIcon id={p.id} className={s.rowIcon} />
              <div>
                <h3 className="type-h3 text-brand">{p.title}</h3>
                <p className={`type-body ${s.rowText}`}>{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Chiffres : les trois faits en grand, côte à côte, sous le titre ; la typographie porte la preuve. */
export function Chiffres({ copy }: { copy: WhyCopy }) {
  return (
    <section className="page-section" aria-labelledby="why-title">
      <div className="page-container">
        <div className={s.head}>
          <h2 id="why-title" className="type-h2 text-brand">
            {copy.title}
          </h2>
          <p className={`type-body ${s.intro}`}>{copy.intro}</p>
        </div>
        <ul className={s.facts}>
          {copy.points.map((p) => (
            <li key={p.id} className={s.fact}>
              <h3 className={s.factValue}>{p.title}</h3>
              <p className={`type-body ${s.rowText}`}>{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Bande : prolonge le héros vert ; trois points en ligne, titre de section réservé aux lecteurs d'écran. */
export function Bande({ copy }: { copy: WhyCopy }) {
  return (
    <section className={`bg-brand text-white ${s.band}`} aria-labelledby="why-title">
      <div className="page-container">
        <h2 id="why-title" className="sr-only">
          {copy.title}
        </h2>
        <ul className={s.bandList}>
          {copy.points.map((p) => (
            <li key={p.id} className={s.bandItem}>
              <PointIcon id={p.id} className={s.bandIcon} />
              <div>
                <h3 className={s.bandTitle}>{p.title}</h3>
                <p className={`type-small ${s.bandText}`}>{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

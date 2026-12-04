import { nf } from '../format'

export type Row = { label: string; value: number }

export function Tile({ value, label, note }: { value: number | string; label: string; note: string }) {
  return (
    <div className="labaya-stats__tile">
      <span className="labaya-stats__tile-value">{value}</span>
      <span className="labaya-stats__tile-label">{label}</span>
      <span className="labaya-stats__tile-note">{note}</span>
    </div>
  )
}

export type ColumnPoint = { label: string; long: string; value: number }

/** Colonnes verticales : valeur au survol, la plus haute et la dernière étiquetées. */
export function ColumnChart({
  data,
  ariaLabel,
  unit,
  firstColumn = 'Mois',
  labelEvery = 1,
}: {
  data: ColumnPoint[]
  ariaLabel: string
  unit: string
  firstColumn?: string
  labelEvery?: number
}) {
  const max = Math.max(1, ...data.map((d) => d.value))
  const maxIndex = data.findIndex((d) => d.value === max)
  const step = max <= 4 ? 1 : Math.ceil(max / 4)
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step)
  const top = ticks[ticks.length - 1] < max ? ticks[ticks.length - 1] + step : ticks[ticks.length - 1]
  if (ticks[ticks.length - 1] < top) ticks.push(top)

  return (
    <figure className="labaya-chart" style={{ ['--axis' as string]: `${nf(top).length + 1}ch` }}>
      <div className="labaya-chart__plot" role="img" aria-label={ariaLabel}>
        <div className="labaya-chart__grid" aria-hidden="true">
          {ticks
            .slice()
            .reverse()
            .map((t) => (
              <span key={t} style={{ bottom: `${(t / top) * 100}%` }}>
                <em>{nf(t)}</em>
              </span>
            ))}
        </div>
        <div className="labaya-chart__cols" style={{ gridTemplateColumns: `repeat(${data.length}, 1fr)` }}>
          {data.map((d, i) => (
            <div key={d.long} className={`labaya-chart__col${i >= data.length / 2 ? ' labaya-chart__col--end' : ''}`} data-tip={`${d.long} : ${nf(d.value)} ${unit}`} tabIndex={0}>
              <div className="labaya-chart__bar" style={{ height: `${(d.value / top) * 100}%` }}>
                {(i === maxIndex || i === data.length - 1) && d.value > 0 ? (
                  <span className="labaya-chart__value">{nf(d.value)}</span>
                ) : null}
              </div>
              {i % labelEvery === 0 || i === data.length - 1 ? <span className={`labaya-chart__label${i % (labelEvery * 3) === 0 || i === data.length - 1 ? '' : ' labaya-chart__label--minor'}`}>{d.label}</span> : null}
            </div>
          ))}
        </div>
      </div>
      <details className="labaya-chart__table">
        <summary>Voir les chiffres</summary>
        <table>
          <thead>
            <tr>
              <th>{firstColumn}</th>
              <th className="labaya-chart__unit">{unit}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.long}>
                <td>{d.long}</td>
                <td>{nf(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}

/** Barres horizontales avec libellé et valeur (lisibles sans couleur). */
export function Bars({ rows, empty }: { rows: Row[]; empty: string }) {
  if (rows.every((r) => r.value === 0)) return <p className="labaya-stats__empty">{empty}</p>
  const max = Math.max(...rows.map((r) => r.value))
  return (
    <ul className="labaya-bars">
      {rows.map((r) => (
        <li key={r.label}>
          <span className="labaya-bars__label">
            <bdi>{r.label}</bdi>
          </span>
          <span className="labaya-bars__track">
            {r.value > 0 ? <span className="labaya-bars__fill" style={{ width: `${(r.value / max) * 100}%` }} /> : null}
          </span>
          <span className="labaya-bars__value">{nf(r.value)}</span>
        </li>
      ))}
    </ul>
  )
}

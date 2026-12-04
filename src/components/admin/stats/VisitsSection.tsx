'use client'

import { useState } from 'react'

import { nf, plural } from '../format'
import { Bars, ColumnChart, Tile, type ColumnPoint, type Row } from './parts'

/**
 * Section « Visites du site » de la page Statistiques.
 *
 * MAQUETTE : chiffres d'exemple, fictifs. À la mise en ligne, ces données viendront
 * de l'API Umami (stats, pageviews, metrics) ; seule la source des données changera.
 */

type Period = '7j' | '30j' | '12m'

const PERIODS: { id: Period; label: string }[] = [
  { id: '7j', label: '7 jours' },
  { id: '30j', label: '30 jours' },
  { id: '12m', label: '12 mois' },
]

// Générateur pseudo-aléatoire fixe : la maquette affiche toujours les mêmes chiffres.
function seeded(seed: number) {
  let x = seed
  return () => {
    x = (x * 16807) % 2147483647
    return x / 2147483647
  }
}

const dayFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const dayLong = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
const monthFmt = new Intl.DateTimeFormat('fr-FR', { month: 'short' })
const monthLong = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })

function sampleSeries(period: Period): ColumnPoint[] {
  const rand = seeded(42)
  const today = new Date()
  if (period === '12m') {
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(today.getFullYear(), today.getMonth() - 11 + i, 1)
      const label = monthFmt.format(d).replace('.', '')
      return {
        label: label.charAt(0).toUpperCase() + label.slice(1),
        long: monthLong.format(d),
        value: Math.round(2400 + i * 230 + rand() * 600),
      }
    })
  }
  const days = period === '7j' ? 7 : 30
  const all = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - 29 + i)
    const weekend = d.getDay() === 0 || d.getDay() === 6
    return {
      label: dayFmt.format(d).replace('.', ''),
      long: dayLong.format(d),
      value: Math.round((weekend ? 70 : 120) + i * 2 + rand() * 60),
    }
  })
  return all.slice(30 - days)
}

const SCALE: Record<Period, number> = { '7j': 0.23, '30j': 1, '12m': 11.5 }

const scale = (rows: Row[], k: number): Row[] => rows.map((r) => ({ ...r, value: Math.max(1, Math.round(r.value * k)) }))

const PAGES: Row[] = [
  { label: 'Accueil', value: 1840 },
  { label: 'Catalogue des produits', value: 1210 },
  { label: 'Petits pois extra-fins', value: 640 },
  { label: 'Recette : tajine aux petits pois', value: 520 },
  { label: 'Fraises entières', value: 470 },
  { label: 'Espace pro : demande de devis', value: 310 },
]
const COUNTRIES: Row[] = [
  { label: 'Tunisie', value: 2930 },
  { label: 'France', value: 610 },
  { label: 'Libye', value: 240 },
  { label: 'Algérie', value: 180 },
  { label: 'Italie', value: 90 },
]
const DEVICES: Row[] = [
  { label: 'Téléphone', value: 2760 },
  { label: 'Ordinateur', value: 1100 },
  { label: 'Tablette', value: 190 },
]
const SOURCES: Row[] = [
  { label: 'Google', value: 1650 },
  { label: 'Accès direct', value: 980 },
  { label: 'Facebook', value: 720 },
  { label: 'Instagram', value: 510 },
  { label: 'WhatsApp', value: 190 },
]
const LANGUAGES: Row[] = [
  { label: 'Français', value: 2640 },
  { label: 'العربية', value: 1410 },
]

export function VisitsSection() {
  const [period, setPeriod] = useState<Period>('30j')
  const series = sampleSeries(period)
  const k = SCALE[period]
  const visitors = series.reduce((sum, d) => sum + d.value, 0)
  const pageviews = Math.round(visitors * 2.7)
  const quotes = Math.max(1, Math.round(visitors * 0.018))

  return (
    <section className="labaya-visits" aria-labelledby="visites-titre">
      <div className="labaya-visits__head">
        <div>
          <h2 id="visites-titre" className="labaya-stats__section">
            Visites du site
          </h2>
          <p className="labaya-visits__mock">Maquette : chiffres d&apos;exemple, fictifs</p>
        </div>
        <div className="labaya-visits__periods" role="group" aria-label="Période">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={p.id === period ? 'is-active' : undefined}
              aria-pressed={p.id === period}
              onClick={() => setPeriod(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="labaya-stats__tiles">
        <Tile value={visitors.toLocaleString('fr-FR')} label="Visiteurs" note="+12 % par rapport à la période précédente" />
        <Tile value={pageviews.toLocaleString('fr-FR')} label="Pages vues" note="2,7 pages par visite" />
        <Tile value="2 min 14 s" label="Temps moyen sur le site" note="+8 s par rapport à la période précédente" />
        <Tile
          value="1,8 %"
          label="Visiteurs qui demandent un devis"
          note={`${plural(quotes, 'demande', 'demandes')} pour ${nf(visitors)} visiteurs`}
        />
      </div>

      <section className="labaya-stats__card labaya-stats__card--wide">
        <h2>{period === '12m' ? 'Visiteurs par mois' : 'Visiteurs par jour'}</h2>
        <ColumnChart
          data={series}
          ariaLabel={period === '12m' ? 'Visiteurs par mois' : 'Visiteurs par jour'}
          unit="visiteurs"
          firstColumn={period === '12m' ? 'Mois' : 'Jour'}
          labelEvery={period === '30j' ? 5 : 1}
        />
      </section>

      <div className="labaya-stats__grid">
        <section className="labaya-stats__card">
          <h2>Pages les plus vues</h2>
          <Bars rows={scale(PAGES, k)} empty="Aucune visite." />
        </section>
        <section className="labaya-stats__card">
          <h2>D&apos;où viennent les visiteurs</h2>
          <Bars rows={scale(SOURCES, k)} empty="Aucune visite." />
        </section>
        <section className="labaya-stats__card">
          <h2>Pays</h2>
          <Bars rows={scale(COUNTRIES, k)} empty="Aucune visite." />
        </section>
        <section className="labaya-stats__card">
          <h2>Appareils</h2>
          <Bars rows={scale(DEVICES, k)} empty="Aucune visite." />
        </section>
        <section className="labaya-stats__card">
          <h2>Langue du site</h2>
          <Bars rows={scale(LANGUAGES, k)} empty="Aucune visite." />
        </section>
      </div>
    </section>
  )
}

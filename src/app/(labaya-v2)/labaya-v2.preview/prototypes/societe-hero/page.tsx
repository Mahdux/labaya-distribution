// PROTOTYPE — à supprimer une fois le Hero de la page Société choisi.
import { Societe } from '../../../_ui/societe/Societe'
import { Harness } from './Harness'
import './proto.css'
export const metadata = { title: 'LaBaya V2 · Prototype Hero Société', robots: { index: false } }
export default function Page() {
  return (
    <>
      <Societe />
      <Harness />
    </>
  )
}

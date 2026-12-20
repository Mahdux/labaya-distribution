// PROTOTYPE — à supprimer une fois le fond choisi.
import { Professionnels } from '../../../_ui/professionnels/Professionnels'
import { Harness } from './Harness'
import './proto.css'
export const metadata = { title: 'LaBaya V2 · Prototype fond Professionnels', robots: { index: false } }
export default function Page() {
  return (
    <>
      <Professionnels />
      <Harness />
    </>
  )
}

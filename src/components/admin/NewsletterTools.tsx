import type { Payload } from 'payload'

/** En tête de la liste « Newsletter » : chiffres, export CSV et mode d'emploi pour l'envoi. */
export async function NewsletterTools({ payload }: { payload: Payload }) {
  const count = async (status: string) =>
    (await payload.count({ collection: 'newsletter-subscribers', where: { status: { equals: status } } })).totalDocs
  const [active, gone] = await Promise.all([count('subscribed'), count('unsubscribed')])

  return (
    <div
      style={{
        display: 'grid',
        gap: '0.75rem',
        marginBlockEnd: '1.5rem',
        padding: '1.25rem 1.5rem',
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: 'var(--style-radius-m)',
        background: 'var(--theme-elevation-50)',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem 2rem' }}>
        <p style={{ margin: 0 }}>
          <strong style={{ fontSize: '1.5rem' }}>{active}</strong> inscrit{active > 1 ? 's' : ''} actif{active > 1 ? 's' : ''}
          {gone ? <span style={{ opacity: 0.7 }}> · {gone} désinscrit{gone > 1 ? 's' : ''}</span> : null}
        </p>
        <a
          href="/api/newsletter-subscribers/export"
          download
          className="btn btn--style-primary btn--size-medium"
          style={{ margin: 0 }}
        >
          Exporter les inscrits (CSV)
        </a>
      </div>
      <details>
        <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Comment envoyer une newsletter ?</summary>
        <ol style={{ margin: '0.75rem 0 0', paddingInlineStart: '1.25rem', lineHeight: 1.6 }}>
          <li>Cliquez sur « Exporter les inscrits (CSV) » : seules les adresses au statut « Inscrit » sont exportées.</li>
          <li>
            Importez ce fichier dans un outil d&apos;e-mailing (par exemple Brevo ou Mailchimp, gratuits pour démarrer)
            et rédigez votre e-mail dans cet outil. La colonne « langue » permet d&apos;envoyer la version arabe aux
            inscrits arabophones.
          </li>
          <li>
            Ajoutez dans chaque e-mail le lien de la colonne « lien_desinscription » : un clic désinscrit la personne ici,
            automatiquement.
          </li>
          <li>
            Si une personne se désinscrit dans l&apos;outil d&apos;e-mailing, passez aussi son statut à « Désinscrit » ici avant
            le prochain export.
          </li>
        </ol>
      </details>
    </div>
  )
}

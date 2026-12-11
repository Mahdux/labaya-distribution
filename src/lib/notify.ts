import type { Payload } from 'payload'

type Locale = 'fr' | 'ar'

const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const row = (label: string, value: unknown) =>
  value
    ? `<tr><td style="padding:4px 12px 4px 0;color:#555;vertical-align:top"><strong>${escapeHtml(label)}</strong></td><td style="padding:4px 0">${escapeHtml(value).replace(/\n/g, '<br>')}</td></tr>`
    : ''

type LeadEmail = {
  kind: 'quote' | 'partnership' | 'contact'
  id: number | string
  locale: Locale
  contactName: string
  email: string
  rows: Array<[label: string, value: unknown]>
}

const TEXT = {
  fr: {
    subject: {
      quote: 'Votre demande de devis a bien été reçue',
      partnership: 'Votre demande de partenariat a bien été reçue',
      contact: 'Votre message a bien été reçu',
    },
    body: (name: string) =>
      `Bonjour ${name},<br><br>Merci pour votre demande. Notre équipe l'étudie et vous répond dans les meilleurs délais.<br><br>Cordialement,<br>Labaya Distribution`,
    dir: 'ltr',
  },
  ar: {
    subject: {
      quote: 'تم استلام طلب عرض السعر الخاص بكم',
      partnership: 'تم استلام طلب الشراكة الخاص بكم',
      contact: 'تم استلام رسالتكم',
    },
    body: (name: string) =>
      `مرحباً ${name}،<br><br>شكراً لطلبكم. يقوم فريقنا بدراسته وسيتواصل معكم في أقرب الآجال.<br><br>مع أطيب التحيات،<br>لبايا للتوزيع`,
    dir: 'rtl',
  },
} as const

/**
 * Envoie l'alerte à l'équipe et l'accusé de réception au client.
 * Ne lève jamais d'erreur : une demande déjà enregistrée ne doit pas être perdue
 * parce que l'envoi d'email échoue.
 */
export async function notifyLead(payload: Payload, lead: LeadEmail): Promise<void> {
  const teamAddress = process.env.NOTIFY_EMAIL
  const title = {
    quote: 'Nouvelle demande de devis',
    partnership: 'Nouvelle demande de partenariat',
    contact: 'Nouveau message de contact',
  }[lead.kind]
  const collection = { quote: 'quote-requests', partnership: 'partnership-requests', contact: 'contact-messages' }[lead.kind]
  const adminUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/admin/collections/${collection}/${lead.id}`

  if (teamAddress) {
    try {
      await payload.sendEmail({
        to: teamAddress,
        replyTo: lead.email,
        subject: `${title} — ${lead.contactName.replace(/[\r\n]+/g, ' ')}`,
        html: `<h2>${escapeHtml(title)}</h2>
<table>${lead.rows.map(([l, v]) => row(l, v)).join('')}</table>
<p><a href="${escapeHtml(adminUrl)}">Ouvrir dans le back-office</a></p>`,
      })
    } catch (error) {
      payload.logger.error({ err: error, msg: 'Échec de la notification email à l’équipe' })
    }
  }

  try {
    const t = TEXT[lead.locale] ?? TEXT.fr
    await payload.sendEmail({
      to: lead.email,
      subject: t.subject[lead.kind],
      html: `<div dir="${t.dir}" style="font-family:Arial,sans-serif">${t.body(escapeHtml(lead.contactName))}</div>`,
    })
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Échec de l’accusé de réception email' })
  }
}

import { getPayload } from 'payload'
import type { ZodType } from 'zod'

import config from '@payload-config'

import { clientIp, rateLimit } from './rateLimit'
import { verifyTurnstile } from './turnstile'

type Result = { ok: true } | { ok: false; code: string; fields?: Record<string, string[]> }

const json = (body: Result, status = 200) => Response.json(body, { status })

const MAX_BODY_BYTES = 20_000

/**
 * Pipeline commun aux formulaires : taille → limitation de débit → validation →
 * honeypot → Turnstile → enregistrement (API locale, accès contourné volontairement
 * car la création publique est interdite sur les collections).
 */
export async function handleLeadForm<T extends { hp?: string; turnstileToken?: string }>(
  request: Request,
  opts: {
    schema: ZodType<T>
    rateKey: string
    save: (data: T, payload: Awaited<ReturnType<typeof getPayload>>) => Promise<void>
  },
): Promise<Response> {
  const ip = clientIp(request.headers)

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    return json({ ok: false, code: 'too_large' }, 413)
  }
  if (!rateLimit(`${opts.rateKey}:${ip}`, 5, 10 * 60 * 1000)) {
    return json({ ok: false, code: 'rate_limited' }, 429)
  }

  let raw: unknown
  try {
    const text = await request.text()
    if (text.length > MAX_BODY_BYTES) return json({ ok: false, code: 'too_large' }, 413)
    raw = JSON.parse(text)
  } catch {
    return json({ ok: false, code: 'invalid_json' }, 400)
  }

  // Honeypot : si le robot remplit `hp`, on fait semblant de réussir sans rien enregistrer.
  if (typeof raw === 'object' && raw !== null && (raw as { hp?: unknown }).hp) {
    return json({ ok: true })
  }

  const parsed = opts.schema.safeParse(raw)
  if (!parsed.success) {
    const fields: Record<string, string[]> = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path.join('.') || '_'
      ;(fields[key] ??= []).push(issue.code)
    }
    return json({ ok: false, code: 'invalid', fields }, 422)
  }

  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return json({ ok: false, code: 'captcha_failed' }, 403)
  }

  try {
    const payload = await getPayload({ config })
    await opts.save(parsed.data, payload)
    return json({ ok: true })
  } catch (error) {
    console.error('[forms] enregistrement impossible', error)
    return json({ ok: false, code: 'server_error' }, 500)
  }
}

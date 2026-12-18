'use client'
import { useEffect } from 'react'

/*
 * Interactions de la maquette V2.
 * Un seul écouteur délégué par type d'événement : les composants restent des
 * composants serveur, ce script ne touche qu'aux classes et attributs.
 */
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function Behaviors() {
  useEffect(() => {
    const cleanups: Array<() => void> = []
    const on = <K extends keyof DocumentEventMap>(
      type: K,
      fn: (e: DocumentEventMap[K]) => void,
    ) => {
      document.addEventListener(type, fn)
      cleanups.push(() => document.removeEventListener(type, fn))
    }

    /* ---------- Hero : onglets, rotation automatique, bulles ---------- */
    const showcase = document.querySelector<HTMLElement>('.showcase')
    let plate = Number(showcase?.dataset.plateCurrent ?? 0)
    let autoplay: number | undefined
    const plates = () =>
      Array.from(document.querySelectorAll<HTMLElement>('.photos .plate'))

    const closeSpots = () =>
      document.querySelectorAll('.spot.open').forEach((spot) => {
        spot.classList.remove('open')
        spot.querySelector('.spot-btn')?.setAttribute('aria-expanded', 'false')
        spot.querySelector('.tooltip')?.setAttribute('tabindex', '-1')
      })

    const showPlate = (next: number, fromUser = false) => {
      const all = plates()
      if (!all.length || next === plate) return
      const from = all[plate]
      const to = all[next]
      closeSpots()
      const startOpacity = getComputedStyle(from).opacity
      for (const p of all) {
        p.getAnimations().forEach((a) => a.cancel())
        p.classList.remove('moving')
      }
      const done = (p: HTMLElement) => () => p.classList.remove('moving')
      if (!reduce()) {
        from.classList.add('moving')
        to.classList.add('moving')
        from
          .animate(
            [
              { opacity: startOpacity, transform: 'none' },
              { opacity: 0, transform: 'rotate(-3deg) scale(.97)' },
            ],
            { duration: 250, easing: 'cubic-bezier(.23,1,.32,1)' },
          )
          .finished.then(done(from), () => {})
        to.animate(
          [
            { opacity: 0, transform: 'rotate(4deg) scale(.97)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 500, easing: 'cubic-bezier(.23,1,.32,1)' },
        ).finished.then(done(to), () => {})
      } else {
        to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease' })
          .finished.catch(() => {})
        from.animate([{ opacity: startOpacity }, { opacity: 0 }], { duration: 200, easing: 'ease' })
          .finished.catch(() => {})
      }
      all.forEach((p, i) => {
        p.classList.toggle('current', i === next)
        p.setAttribute('aria-hidden', String(i !== next))
      })
      document
        .querySelectorAll<HTMLElement>('.spot-group')
        .forEach((g) => (g.hidden = Number(g.dataset.plate) !== next))
      document
        .querySelectorAll<HTMLElement>('.tabs [data-plate]')
        .forEach((b) =>
          b.setAttribute('aria-pressed', String(Number(b.dataset.plate) === next)),
        )
      const status = document.getElementById('selection')
      const tab = document.querySelector(`.tabs [data-plate="${next}"]`)
      if (status && fromUser) status.textContent = (tab?.textContent ?? '').trim()
      plate = next
    }
    const heroBtn = document.querySelector<HTMLElement>('.hero-play')
    const setHeroBtn = (playing: boolean) => {
      heroBtn?.classList.toggle('stopped', !playing)
      heroBtn?.setAttribute(
        'aria-label',
        playing ? 'Suspendre la rotation des photos' : 'Relancer la rotation des photos',
      )
    }
    const stopAutoplay = () => {
      window.clearInterval(autoplay)
      autoplay = undefined
      setHeroBtn(false)
    }
    const startAutoplay = () => {
      window.clearInterval(autoplay)
      autoplay = window.setInterval(() => {
        if (
          document.hidden ||
          document.querySelector(
            '.showcase:hover, .showcase:focus-within, .tabs:hover, .tabs:focus-within, .spot.open',
          )
        )
          return
        showPlate((plate + 1) % plates().length)
      }, 5000)
      setHeroBtn(true)
    }
    if (showcase) {
      // Rotation lente : avec « réduire les animations », le changement se fait en fondu.
      startAutoplay()
      // En quittant le hero, on repart pour 5 s pleines (sans relancer une pause choisie).
      const resume = () => {
        if (autoplay) startAutoplay()
      }
      showcase.addEventListener('pointerleave', resume)
      showcase.addEventListener('focusout', resume)
      cleanups.push(() => {
        window.clearInterval(autoplay)
        showcase.removeEventListener('pointerleave', resume)
        showcase.removeEventListener('focusout', resume)
      })
    }

    /* ---------- Carrousel The Nile ---------- */
    const shelf = document.querySelector<HTMLElement>('.collection .shelf')
    const meter = document.querySelector<HTMLElement>('.collection .meter span')
    let shelfTimer: number | undefined
    const step = () => (shelf ? shelf.clientWidth * 0.8 : 0)
    const shelfMove = (dir: 1 | -1) => {
      if (!shelf) return
      const end = shelf.scrollLeft + shelf.clientWidth >= shelf.scrollWidth - 4
      if (dir === 1 && end) shelf.scrollTo({ left: 0, behavior: 'smooth' })
      else shelf.scrollBy({ left: dir * step(), behavior: 'smooth' })
    }
    const updateMeter = () => {
      if (!shelf || !meter) return
      const max = shelf.scrollWidth - shelf.clientWidth
      const ratio = shelf.clientWidth / shelf.scrollWidth
      meter.style.width = ratio * 100 + '%'
      meter.style.transform = `translateX(${max ? (shelf.scrollLeft / max) * ((1 - ratio) / ratio) * 100 : 0}%)`
    }
    const playBtn = document.querySelector<HTMLElement>('.shelf-play')
    const startShelf = () => {
      stopShelf()
      shelfTimer = window.setInterval(() => {
        if (!document.hidden && !shelf?.matches(':hover, :focus-within'))
          shelfMove(1)
      }, 5000)
      playBtn?.classList.remove('stopped')
      playBtn?.setAttribute('aria-label', 'Suspendre le défilement des sachets')
    }
    function stopShelf() {
      window.clearInterval(shelfTimer)
      shelfTimer = undefined
      playBtn?.classList.add('stopped')
      playBtn?.setAttribute('aria-label', 'Relancer le défilement des sachets')
    }
    if (shelf) {
      shelf.addEventListener('scroll', updateMeter, { passive: true })
      shelf.addEventListener('pointerdown', stopShelf, { passive: true })
      shelf.addEventListener('wheel', stopShelf, { passive: true })
      window.addEventListener('resize', updateMeter)
      updateMeter()
      if (reduce()) stopShelf()
      else startShelf()
      cleanups.push(() => {
        stopShelf()
        shelf.removeEventListener('scroll', updateMeter)
        shelf.removeEventListener('pointerdown', stopShelf)
        shelf.removeEventListener('wheel', stopShelf)
        window.removeEventListener('resize', updateMeter)
      })
    }

    /* ---------- Galerie produit ---------- */
    const thumbs = () =>
      Array.from(document.querySelectorAll<HTMLElement>('.thumbs [data-src]'))
    let photo = 0
    const showPhoto = (i: number) => {
      const list = thumbs()
      if (!list.length) return
      photo = (i + list.length) % list.length
      const t = list[photo]
      const main = document.getElementById('photo-main') as HTMLImageElement
      const zoomed = document.getElementById('zoomed') as HTMLImageElement | null
      for (const img of [main, zoomed]) {
        if (!img) continue
        img.src = t.dataset.src!
        img.alt = t.dataset.alt ?? ''
      }
      main?.removeAttribute('srcset')
      list.forEach((b, j) => b.setAttribute('aria-pressed', String(j === photo)))
      const label = t.getAttribute('aria-label') ?? ''
      const title = document.getElementById('viewer-title')
      if (title) title.textContent = label
      const status = document.getElementById('photo-status')
      if (status) status.textContent = `Photo ${photo + 1} sur ${list.length} : ${label}`
    }

    /* ---------- Recettes ---------- */
    const filterRecipes = (cat: string) => {
      let shown = 0
      document.querySelectorAll<HTMLElement>('.dish-card').forEach((card) => {
        const hide = cat !== 'Toutes' && card.dataset.cat !== cat
        card.hidden = hide
        if (!hide) shown++
      })
      document
        .querySelectorAll('[data-filter]')
        .forEach((b) =>
          b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === cat)),
        )
      const status = document.querySelector('.dish-status')
      if (status)
        status.textContent =
          cat === 'Toutes' ? '' : `${shown} recette${shown > 1 ? 's' : ''} : ${cat.toLowerCase()}`
    }
    // Fenêtres : focus sur « Fermer » à l'ouverture, sortie animée (plus courte que l'entrée).
    const openDialog = (dialog: HTMLDialogElement | null) => {
      if (!dialog || dialog.open) return
      dialog.showModal()
      dialog.querySelector<HTMLElement>('[data-close]')?.focus({ preventScroll: true })
    }
    const closeDialog = (dialog: HTMLDialogElement | null) => {
      if (!dialog?.open || dialog.dataset.closing) return
      const sheet = dialog.classList.contains('recipe-window') && matchMedia('(max-width: 800px)').matches
      const out = reduce()
        ? [{ opacity: 1 }, { opacity: 0 }]
        : sheet
          ? [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }]
          : [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.97)' }]
      const timing = { duration: sheet && !reduce() ? 220 : 150, easing: 'cubic-bezier(0.4, 0, 1, 1)' }
      dialog.dataset.closing = '1'
      dialog.getAnimations().forEach((a) => a.cancel())
      const done = () => {
        delete dialog.dataset.closing
        dialog.close()
      }
      try {
        dialog.animate([{ opacity: 1 }, { opacity: 0 }], { ...timing, pseudoElement: '::backdrop' })
      } catch {}
      dialog.animate(out, { ...timing, fill: 'forwards' }).finished.then(
        () => {
          done()
          dialog.getAnimations().forEach((a) => a.cancel())
        },
        done,
      )
    }
    const pending = document.querySelector<HTMLElement>('[data-open-on-load]')
    if (pending)
      openDialog(document.getElementById(pending.dataset.openOnLoad!) as HTMLDialogElement)

    /* ---------- Catalogue : recherche et sélection ---------- */
    const search = document.getElementById('recherche') as HTMLInputElement | null
    const runSearch = () => {
      if (!search) return
      const q = search.value.trim().toLowerCase()
      const onlySaved = document.body.classList.contains('only-saved')
      let total = 0
      document.querySelectorAll<HTMLElement>('#resultats .family').forEach((family) => {
        let count = 0
        family.querySelectorAll<HTMLElement>('.reference').forEach((ref) => {
          const hit =
            (!q || (ref.dataset.name ?? '').includes(q)) &&
            (!onlySaved || !!ref.querySelector('.save-ref[aria-pressed="true"]'))
          ref.hidden = !hit
          if (hit) count++
        })
        family.hidden = count === 0
        total += count
      })
      const meta = document.querySelector<HTMLElement>('.result-meta')
      const nothing = document.querySelector<HTMLElement>('.nothing')
      const totalEl = document.getElementById('total')
      const clear = document.getElementById('effacer')
      if (meta) meta.hidden = (!q && !onlySaved) || total === 0
      if (nothing) nothing.hidden = total > 0
      if (clear) clear.hidden = !q
      if (totalEl)
        totalEl.textContent =
          total === 0
            ? `Aucun produit pour « ${search.value.trim()} »`
            : q || onlySaved
              ? `${total} produit${total > 1 ? 's' : ''}${onlySaved ? ' dans votre sélection' : ''}${q ? ` pour « ${search.value.trim()} »` : ''}`
              : 'Tous les produits'
    }
    if (search) {
      search.addEventListener('input', runSearch)
      cleanups.push(() => search.removeEventListener('input', runSearch))
    }

    /* ---------- Formulaires : préparer l'e-mail ---------- */
    const prepareMail = (form: HTMLFormElement) => {
      if (!form.reportValidity()) return
      const data = new FormData(form)
      const lines: string[] = []
      data.forEach((value, key) => {
        if (String(value).trim()) lines.push(`${key} : ${value}`)
      })
      const subject = String(data.get('sujet') ?? data.get('Secteur') ?? 'Demande')
      const body = lines.join('\n')
      const copy = form.querySelector<HTMLTextAreaElement>('#copy-field, #pro-copy textarea')
      if (copy) copy.value = body
      const draft = form.querySelector<HTMLElement>('#draft, #pro-copy')
      if (draft) draft.hidden = false
      window.location.href = `mailto:contact@labaya.tn?subject=${encodeURIComponent('LaBaya · ' + subject)}&body=${encodeURIComponent(body)}`
    }

    /* ---------- Délégation des clics ---------- */
    on('click', (e) => {
      const t = e.target as HTMLElement
      const el = (sel: string) => t.closest<HTMLElement>(sel)

      // Menu mobile
      const toggle = el('.menu-toggle')
      if (toggle) {
        const open = toggle.getAttribute('aria-expanded') !== 'true'
        toggle.setAttribute('aria-expanded', String(open))
        toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu')
        document.getElementById('navigation')?.classList.toggle('open', open)
        return
      }
      const navEl = document.getElementById('navigation')
      if (navEl?.classList.contains('open') && (!el('#navigation') || el('#navigation a'))) {
        navEl.classList.remove('open')
        const mt = document.querySelector('.menu-toggle')
        mt?.setAttribute('aria-expanded', 'false')
        mt?.setAttribute('aria-label', 'Ouvrir le menu')
      }
      if (el('#navigation a')) {
        document.getElementById('navigation')?.classList.remove('open')
        document.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false')
      }
      // Sous-menu Nos produits
      const sub = el('.nav-products')
      if (sub) {
        const open = sub.getAttribute('aria-expanded') !== 'true'
        sub.setAttribute('aria-expanded', String(open))
        const panel = document.getElementById('subnav')
        if (panel) panel.hidden = !open
        return
      }
      if (!el('.submenu')) {
        const panel = document.getElementById('subnav')
        if (panel && !panel.hidden) {
          panel.hidden = true
          document.querySelector('.nav-products')?.setAttribute('aria-expanded', 'false')
        }
      }
      // AR désactivé
      if (el('[aria-disabled="true"]')) {
        e.preventDefault()
        return
      }

      // Bouton « Demander un devis » : choisit l’objet du formulaire
      const subject = el('[data-subject]')
      if (subject) {
        const select = document.querySelector<HTMLSelectElement>('#request select[name="sujet"]')
        if (select) select.value = subject.dataset.subject!
      }

      // Certificats (page société)
      const cert = el('a.certificate')
      if (cert) {
        const view = document.getElementById('certificate-view') as HTMLDialogElement | null
        if (view) {
          e.preventDefault()
          const img = view.querySelector('img')!
          img.src = cert.getAttribute('href')!
          img.alt = cert.querySelector('strong')?.textContent ?? ''
          const title = view.querySelector('.doc-bar strong')
          if (title) title.textContent = cert.querySelector('strong')?.textContent ?? ''
          view.querySelector('.doc-bar a')?.setAttribute('href', cert.getAttribute('href')!)
          return openDialog(view)
        }
      }

      // Hero
      if (el('.hero-play')) return autoplay ? stopAutoplay() : startAutoplay()
      const tab = el('.tabs [data-plate]')
      if (tab) {
        stopAutoplay()
        showPlate(Number(tab.dataset.plate), true)
        return
      }
      const spotBtn = el('.spot-btn')
      if (spotBtn) {
        stopAutoplay()
        const spot = spotBtn.parentElement!
        const willOpen = !spot.classList.contains('open')
        closeSpots()
        if (willOpen) {
          spot.classList.add('open')
          spotBtn.setAttribute('aria-expanded', 'true')
          const tip = spot.querySelector<HTMLElement>('.tooltip')
          tip?.removeAttribute('tabindex')
          tip?.focus({ preventScroll: true })
        }
        return
      }
      if (!el('.spot')) closeSpots()

      // Carrousel
      if (el('.collection .prev')) return stopShelf(), shelfMove(-1)
      if (el('.collection .next')) return stopShelf(), shelfMove(1)
      if (el('.shelf-play')) return shelfTimer ? stopShelf() : startShelf()

      // Logos partenaires
      const logos = el('.trust-heading button')
      if (logos) {
        const trust = logos.closest('.trust')
        const paused = trust?.classList.toggle('paused')
        logos.setAttribute(
          'aria-label',
          paused ? 'Relancer le défilement des logos' : 'Suspendre le défilement des logos',
        )
        return
      }

      // Galerie
      const thumb = el('.thumbs [data-src]')
      if (thumb) return showPhoto(thumbs().indexOf(thumb))
      if (el('.back-photo')) return showPhoto(photo - 1)
      if (el('.next-photo')) return showPhoto(photo + 1)
      if (el('.gallery .photo')) return openDialog(document.getElementById('viewer') as HTMLDialogElement)

      // Recettes
      const filter = el('[data-filter]')
      if (filter) return filterRecipes(filter.dataset.filter!)
      const recipe = el('[data-recipe]')
      if (recipe)
        return openDialog(document.getElementById(recipe.dataset.recipe!) as HTMLDialogElement)

      // Catalogue
      const save = el('.save-ref')
      if (save) {
        const on = save.getAttribute('aria-pressed') !== 'true'
        save.setAttribute('aria-pressed', String(on))
        save.closest('.reference')?.classList.toggle('saved', on)
        const count = document.querySelectorAll('.save-ref[aria-pressed="true"]').length
        const badge = document.querySelector('#voir-selection b')
        if (badge) badge.textContent = String(count)
        const totalEl = document.getElementById('total')
        if (totalEl) totalEl.textContent = `${count} produit${count > 1 ? 's' : ''} sélectionné${count > 1 ? 's' : ''}`
        return
      }
      const selBtn = el('#voir-selection')
      if (selBtn) {
        const any = document.querySelector('.save-ref[aria-pressed="true"]')
        const totalEl = document.getElementById('total')
        if (!any) {
          if (totalEl) totalEl.textContent = 'Aucun produit sélectionné'
          return
        }
        const onlySaved = document.body.classList.toggle('only-saved')
        selBtn.setAttribute('aria-pressed', String(onlySaved))
        return runSearch()
      }
      if (el('#effacer') || el('.unfilter')) {
        if (search) search.value = ''
        document.body.classList.remove('only-saved')
        document.getElementById('voir-selection')?.setAttribute('aria-pressed', 'false')
        runSearch()
        search?.focus()
        return
      }
      const contactRef = el('[data-contact]')
      if (contactRef || el('#contact-open')) {
        e.preventDefault()
        const dialog = document.getElementById('contact-dialog') as HTMLDialogElement | null
        const message = dialog?.querySelector<HTMLTextAreaElement>('textarea[name="message"]')
        if (contactRef && message && (!message.value || message.value === message.dataset.auto))
          message.value = message.dataset.auto = `Bonjour, je souhaite des informations sur : ${contactRef.dataset.contact}.`
        return openDialog(dialog)
      }

      // Fermer une fenêtre
      const closer = el('[data-close]')
      if (closer) return closeDialog(closer.closest('dialog'))
      if (t instanceof HTMLDialogElement && t.open && !t.classList.contains('lbh-is-sheet')) {
        const r = t.getBoundingClientRect()
        const { clientX: x, clientY: y } = e as MouseEvent
        if (t.id === 'viewer' || x < r.left || x > r.right || y < r.top || y > r.bottom) closeDialog(t)
      }

      // Formulaires
      const mailBtn = el('form .btn')
      if (mailBtn) {
        e.preventDefault()
        return prepareMail(mailBtn.closest('form')!)
      }
      const copyBtn = el('.copy')
      if (copyBtn) {
        const field = copyBtn.closest('form')?.querySelector<HTMLTextAreaElement>('#copy-field')
        const status = copyBtn.closest('#draft')?.querySelector('[role="status"]')
        if (!field) return
        const fail = () => {
          field.hidden = false
          field.select()
        }
        if (!navigator.clipboard) return fail()
        navigator.clipboard.writeText(field.value).then(() => {
          if (status) status.textContent = 'Demande copiée. Collez-la dans un e-mail à contact@labaya.tn.'
        }, fail)
      }
    })

    // Échap : même sortie animée que le bouton Fermer (la fiche du Hero gère la sienne)
    const onCancel = (e: Event) => {
      const d = e.target
      if (!(d instanceof HTMLDialogElement) || d.classList.contains('lbh-is-sheet')) return
      e.preventDefault()
      closeDialog(d)
    }
    document.addEventListener('cancel', onCancel, true)
    cleanups.push(() => document.removeEventListener('cancel', onCancel, true))

    // Visionneuse : balayer à gauche ou à droite pour changer de photo
    let swipeX: number | null = null
    let swipeY = 0
    on('pointerdown', (e) => {
      if ((e.target as Element).id !== 'zoomed' || e.pointerType === 'mouse') return
      swipeX = e.clientX
      swipeY = e.clientY
    })
    on('pointerup', (e) => {
      if (swipeX === null) return
      const dx = e.clientX - swipeX
      const dy = e.clientY - swipeY
      swipeX = null
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) showPhoto(photo + (dx < 0 ? 1 : -1))
    })
    on('pointercancel', () => {
      swipeX = null
    })

    on('keydown', (e) => {
      const viewer = document.getElementById('viewer') as HTMLDialogElement | null
      if (viewer?.open && (e.key === 'ArrowLeft' || e.key === 'ArrowRight'))
        return showPhoto(photo + (e.key === 'ArrowRight' ? 1 : -1))
      if (e.key !== 'Escape') return
      const openSpot = document.querySelector<HTMLElement>('.spot.open .spot-btn')
      closeSpots()
      openSpot?.focus()
      const nav = document.getElementById('navigation')
      if (nav?.classList.contains('open')) {
        nav.classList.remove('open')
        const toggle = document.querySelector<HTMLElement>('.menu-toggle')
        toggle?.setAttribute('aria-expanded', 'false')
        toggle?.focus()
      }
      const panel = document.getElementById('subnav')
      if (panel && !panel.hidden) {
        const inside = panel.contains(document.activeElement)
        panel.hidden = true
        const np = document.querySelector<HTMLElement>('.nav-products')
        np?.setAttribute('aria-expanded', 'false')
        if (inside) np?.focus()
      }
    })

    on('submit', (e) => {
      e.preventDefault()
      prepareMail(e.target as HTMLFormElement)
    })

    // Formulaire catalogue : afficher ville et quantités pour un devis
    on('change', (e) => {
      const t = e.target as HTMLSelectElement
      if (t.name !== 'sujet') return
      const loc = t.form?.querySelector<HTMLElement>('.locality')
      if (loc) loc.hidden = !/Devis|Point de vente/.test(t.value)
    })

    return () => cleanups.forEach((fn) => fn())
  }, [])
  return null
}

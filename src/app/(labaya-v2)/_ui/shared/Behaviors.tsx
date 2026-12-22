'use client'
import { useEffect } from 'react'
import { contient, mots } from './norm'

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
      // Gardé dans l'adresse : le filtre est encore là au retour d'une recette.
      history.replaceState(
        history.state,
        '',
        location.pathname + (cat === 'Toutes' ? '' : `?categorie=${encodeURIComponent(cat)}`),
      )
    }
    const wanted = new URLSearchParams(location.search).get('categorie')
    if (
      wanted &&
      Array.from(document.querySelectorAll<HTMLElement>('[data-filter]')).some(
        (b) => b.dataset.filter === wanted,
      )
    )
      filterRecipes(wanted)
    /* ---------- Fenêtres : même comportement que la fiche du Hero ---------- */
    // Montée en ressort (CSS .is-presented), descente à la fermeture, fond flouté,
    // poignée et tirer vers le bas sur mobile, retour du focus sur l'élément d'origine.
    const openers = new WeakMap<HTMLDialogElement, HTMLElement | null>()
    const panelOf = (d: HTMLDialogElement) => d.querySelector<HTMLElement>('.lb-sheet-panel')
    const openDialog = (dialog: HTMLDialogElement | null) => {
      if (!dialog || dialog.open) return
      openers.set(dialog, document.activeElement as HTMLElement | null)
      dialog.showModal()
      const scroll = dialog.querySelector<HTMLElement>('.lb-sheet-scroll')
      if (scroll) scroll.scrollTop = 0
      panelOf(dialog)?.getBoundingClientRect()
      dialog.classList.add('is-presented')
      dialog.querySelector<HTMLElement>('[data-close]')?.focus({ preventScroll: true })
    }
    const resetPull = (dialog: HTMLDialogElement) => {
      dialog.classList.remove('is-pulling')
      panelOf(dialog)?.style.removeProperty('--pull')
      dialog.querySelector<HTMLElement>('.lb-sheet-shade')?.style.removeProperty('--dim')
    }
    const closeDialog = (dialog: HTMLDialogElement | null, fling = false) => {
      if (!dialog?.open || dialog.dataset.closing) return
      dialog.dataset.closing = '1'
      const finish = () => {
        if (!dialog.dataset.closing) return
        delete dialog.dataset.closing
        dialog.close()
        dialog.classList.remove('is-releasing')
        const origin = openers.get(dialog)
        if (origin?.isConnected && origin.getClientRects().length) origin.focus({ preventScroll: true })
      }
      dialog.classList.toggle('is-releasing', fling)
      dialog.classList.remove('is-presented')
      resetPull(dialog)
      // Le dialogue garde le focus et bloque le fond pendant toute la descente.
      const panel = panelOf(dialog)
      panel?.getBoundingClientRect()
      const motion = panel?.getAnimations().find((x) => x instanceof CSSTransition)
      if (motion) motion.finished.then(finish, finish)
      else finish()
      window.setTimeout(finish, 700)
    }

    // Tirer vers le bas depuis la poignée ou le haut du contenu. Le défilement reste natif.
    type Pull = { x: number; y: number; t: number; dy: number; speed: number; height: number; offset: number }
    for (const dialog of Array.from(document.querySelectorAll<HTMLDialogElement>('dialog.lb-sheet'))) {
      const panel = panelOf(dialog)!
      const shade = dialog.querySelector<HTMLElement>('.lb-sheet-shade')!
      const grip = dialog.querySelector<HTMLElement>('.lb-sheet-grip')!
      const scroll = dialog.querySelector<HTMLElement>('.lb-sheet-scroll')!
      const sheetMode = () => matchMedia('(max-width: 760px)').matches
      let drag: Pull | null = null
      const begin = (x: number, y: number, t: number) => {
        if (dialog.dataset.closing || !sheetMode()) return
        drag = { x, y, t, dy: 0, speed: 0, height: panel.offsetHeight, offset: 0 }
      }
      const move = (x: number, y: number, t: number, e: Event) => {
        if (!drag) return
        const dy = Math.max(0, y - drag.y)
        if (!dialog.classList.contains('is-pulling')) {
          if (Math.max(Math.abs(y - drag.y), Math.abs(x - drag.x)) < 5) return
          if (dy < Math.abs(x - drag.x) || dy === 0 || (!e.cancelable && e.type === 'touchmove')) {
            drag = null
            return
          }
          // En cas d'interruption, repartir de la position visible sous le doigt.
          const transform = getComputedStyle(panel).transform
          if (transform !== 'none') drag.offset = Math.max(0, new DOMMatrixReadOnly(transform).m42)
          dialog.classList.add('is-pulling')
        }
        if (e.cancelable) e.preventDefault()
        drag.speed = (dy - drag.dy) / Math.max(8, t - drag.t)
        drag.t = t
        drag.dy = dy
        const pull = Math.min(dy + drag.offset, drag.height)
        panel.style.setProperty('--pull', pull + 'px')
        shade.style.setProperty('--dim', String(Math.max(0.08, 1 - pull / drag.height)))
      }
      const end = (t: number, cancelled = false) => {
        if (!drag) return
        const d = drag
        drag = null
        const fast = t - d.t < 90 && d.speed > 0.68 && d.dy > 28
        if (!cancelled && (fast || d.dy > Math.min(132, d.height * 0.22))) closeDialog(dialog, true)
        else resetPull(dialog)
      }
      const ctrl = new AbortController()
      const o = { signal: ctrl.signal }
      cleanups.push(() => ctrl.abort())
      grip.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary || e.button !== 0) return
        grip.setPointerCapture(e.pointerId)
        begin(e.clientX, e.clientY, e.timeStamp)
      }, o)
      grip.addEventListener('pointermove', (e) => {
        if (grip.hasPointerCapture(e.pointerId)) move(e.clientX, e.clientY, e.timeStamp, e)
      }, o)
      grip.addEventListener('pointerup', (e) => e.isPrimary && end(e.timeStamp), o)
      grip.addEventListener('lostpointercapture', (e) => e.isPrimary && end(e.timeStamp, true), o)
      scroll.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1 || scroll.scrollTop > 0 || (e.target as Element).closest('a,button,input,select,textarea')) {
          drag = null
          resetPull(dialog)
          return
        }
        begin(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp)
      }, { passive: true, signal: ctrl.signal })
      scroll.addEventListener('touchmove', (e) => {
        if (drag && e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp, e)
      }, { passive: false, signal: ctrl.signal })
      scroll.addEventListener('touchend', (e) => end(e.timeStamp), o)
      scroll.addEventListener('touchcancel', (e) => end(e.timeStamp, true), o)
    }

    /* ---------- Catalogue : recherche et sélection ---------- */
    const search = document.getElementById('recherche') as HTMLInputElement | null
    // Lu par les lecteurs d'écran, même quand la barre de résultats est masquée.
    const announce = (text?: string | null) => {
      const live = document.getElementById('annonce')
      if (live) live.textContent = text ?? ''
    }
    const showOnlySaved = (on: boolean) => {
      document.body.classList.toggle('only-saved', on)
      document.getElementById('voir-selection')?.setAttribute('aria-pressed', String(on))
    }
    const devis = document.querySelector<HTMLAnchorElement>('#devis-selection')
    /* « Ma sélection » : gardée pendant la visite, car chaque lien recharge la page. */
    const CLE = 'labaya-selection'
    const readSaved = (): string[] => {
      try {
        const v: unknown = JSON.parse(sessionStorage.getItem(CLE) ?? '[]')
        return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
      } catch {
        return []
      }
    }
    const savedIds = () =>
      [...document.querySelectorAll<HTMLElement>('.reference:has(.save-ref[aria-pressed="true"])')].map(
        (ref) => ref.dataset.id!,
      )
    // Compteur, libellé et lien de devis suivent les cartes cochées.
    const syncSelection = () => {
      const ids = savedIds()
      const btn = document.getElementById('voir-selection')
      const badge = btn?.querySelector('b')
      if (badge) badge.textContent = String(ids.length)
      btn?.setAttribute('aria-label', `Ma sélection, ${ids.length} produit${ids.length > 1 ? 's' : ''}`)
      if (devis)
        devis.href = `/labaya-v2.preview/contact?demande=devis&produits=${ids.join(',')}#formulaire`
      return ids
    }
    const markSaved = (save: HTMLElement, on: boolean) => {
      save.setAttribute('aria-pressed', String(on))
      save.closest('.reference')?.classList.toggle('saved', on)
    }
    const restoreSelection = () => {
      const ids = new Set(readSaved())
      document.querySelectorAll<HTMLElement>('.reference .save-ref').forEach((save) => {
        markSaved(save, ids.has(save.closest<HTMLElement>('.reference')!.dataset.id!))
      })
      if (!syncSelection().length) showOnlySaved(false)
    }
    const runSearch = () => {
      if (!search) return
      const q = mots(search.value)
      const saisie = search.value.trim()
      const onlySaved = document.body.classList.contains('only-saved')
      let total = 0
      document.querySelectorAll<HTMLElement>('#resultats .family').forEach((family) => {
        let count = 0
        family.querySelectorAll<HTMLElement>('.reference').forEach((ref) => {
          const hit =
            contient(ref.dataset.name ?? '', q) &&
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
      const reset = meta?.querySelector<HTMLElement>('.unfilter')
      if (reset) reset.hidden = false
      if (devis) devis.hidden = !onlySaved
      if (meta) meta.hidden = (!saisie && !onlySaved) || total === 0
      if (nothing) nothing.hidden = total > 0
      const titre = nothing?.querySelector('h2')
      if (titre) titre.textContent = onlySaved ? 'Aucun produit trouvé dans votre sélection' : 'Aucun produit trouvé'
      if (clear) clear.hidden = !saisie
      if (totalEl)
        totalEl.textContent =
          total === 0
            ? `Aucun produit${onlySaved ? ' dans votre sélection' : ''} pour « ${saisie} »`
            : saisie || onlySaved
              ? `${total} produit${total > 1 ? 's' : ''}${onlySaved ? ' dans votre sélection' : ''}${saisie ? ` pour « ${saisie} »` : ''}`
              : 'Tous les produits'
      announce(totalEl?.textContent)
    }
    if (search) {
      search.addEventListener('input', runSearch)
      restoreSelection()
      // Retour arrière : la page peut revenir telle quelle, avec une ancienne sélection.
      const onShow = (e: PageTransitionEvent) => {
        if (!e.persisted) return
        restoreSelection()
        runSearch()
      }
      window.addEventListener('pageshow', onShow)
      cleanups.push(() => {
        search.removeEventListener('input', runSearch)
        window.removeEventListener('pageshow', onShow)
      })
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

    /* ---------- En-tête : partiellement fixe (caché en descendant, revient en remontant) ---------- */
    const slot = document.querySelector<HTMLElement>('.header-slot')
    const head = slot?.querySelector<HTMLElement>('header')
    const navPanel = document.getElementById('navigation')
    let lastY = window.scrollY
    let headState: 'static' | 'shown' | 'hidden' = 'static'
    const setHead = (s: typeof headState) => {
      if (!head || s === headState) return
      headState = s
      head.classList.toggle('is-pinned', s !== 'static')
      head.classList.toggle('is-hidden', s === 'hidden')
    }
    const measureHead = () => {
      if (!slot || !head || headState !== 'static') return
      const h = head.getBoundingClientRect().height
      slot.style.setProperty('--hh', h + 'px')
      document.documentElement.style.setProperty('--lbv2-head', h + 'px')
    }
    measureHead()
    const headRO = head ? new ResizeObserver(measureHead) : null
    if (head && headRO) headRO.observe(head)
    const onHeadScroll = () => {
      if (!slot || !head || navPanel?.classList.contains('open')) return
      const y = window.scrollY
      const top = slot.getBoundingClientRect().top + y
      const bottom = top + slot.offsetHeight
      if (y <= top) setHead('static')
      else if (headState === 'static') {
        if (y > bottom) setHead('hidden')
      } else if (y < lastY - 8) setHead('shown')
      else if (
        y > lastY + 8 &&
        !head.contains(document.activeElement) &&
        document.getElementById('subnav')?.hidden !== false
      )
        setHead('hidden')
      if (Math.abs(y - lastY) > 8 || y <= top) lastY = y
    }
    window.addEventListener('scroll', onHeadScroll, { passive: true })
    cleanups.push(() => {
      window.removeEventListener('scroll', onHeadScroll)
      headRO?.disconnect()
    })
    // Un élément de l'en-tête qui reçoit le focus le fait réapparaître
    head?.addEventListener('focusin', () => {
      if (headState === 'hidden') setHead('shown')
    })

    /* ---------- Menu mobile : page inerte, libellé du bouton ---------- */
    const syncMenu = () => {
      const open = !!navPanel?.classList.contains('open')
      document
        .querySelectorAll<HTMLElement>('.lbv2 > :not(.mast):not(svg), .mast > :not(.header-slot)')
        .forEach((el) => {
          el.inert = open
        })
      const label = document.querySelector<HTMLElement>('.menu-label')
      const word = open ? 'Fermer' : 'Menu'
      if (label && label.textContent !== word) {
        label.textContent = word
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        label.animate(
          reduce
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [
                { opacity: 0, filter: 'blur(2px)' },
                { opacity: 1, filter: 'blur(0px)' },
              ],
          { duration: 150, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
        )
      }
    }
    const closeMenu = () => {
      navPanel?.classList.remove('open')
      const sousMenu = document.getElementById('subnav')
      if (sousMenu) sousMenu.hidden = true
      document.querySelector('.nav-products')?.setAttribute('aria-expanded', 'false')
      const toggle = document.querySelector<HTMLElement>('.menu-toggle')
      toggle?.setAttribute('aria-expanded', 'false')
      toggle?.setAttribute('aria-label', 'Ouvrir le menu')
      return toggle
    }
    // Tablette tournée ou fenêtre agrandie : le menu mobile n'existe plus, la page redevient active.
    const large = matchMedia('(min-width: 1001px)')
    const onLarge = () => {
      if (large.matches && navPanel?.classList.contains('open')) closeMenu()
    }
    large.addEventListener('change', onLarge)
    cleanups.push(() => large.removeEventListener('change', onLarge))
    const menuMO = navPanel ? new MutationObserver(syncMenu) : null
    if (navPanel && menuMO) menuMO.observe(navPanel, { attributes: true, attributeFilter: ['class'] })
    cleanups.push(() => menuMO?.disconnect())

    /* ---------- Délégation des clics ---------- */
    on('click', (e) => {
      const t = e.target as HTMLElement
      const el = (sel: string) => t.closest<HTMLElement>(sel)

      // Menu mobile
      const toggle = el('.menu-toggle')
      if (toggle) {
        if (toggle.getAttribute('aria-expanded') === 'true') {
          closeMenu()
          return
        }
        toggle.setAttribute('aria-expanded', 'true')
        toggle.setAttribute('aria-label', 'Fermer le menu')
        navPanel?.classList.add('open')
        return
      }
      const navEl = document.getElementById('navigation')
      if (navEl?.classList.contains('open') && (!el('#navigation') || el('#navigation a:not([aria-disabled])'))) {
        closeMenu()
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
        if (select) {
          select.value = subject.dataset.subject!
          select.dispatchEvent(new Event('change', { bubbles: true }))
        }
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

      // Catalogue
      const save = el('.save-ref')
      if (save) {
        const on = save.getAttribute('aria-pressed') !== 'true'
        markSaved(save, on)
        const ids = syncSelection()
        try {
          sessionStorage.setItem(CLE, JSON.stringify(ids))
        } catch {
          // Stockage bloqué par le navigateur : la sélection reste valable sur cette page.
        }
        // Dernier produit retiré : on revient au catalogue complet.
        if (!ids.length) showOnlySaved(false)
        runSearch()
        // La carte retirée disparaît : le focus clavier passe à la suivante.
        if (save.closest<HTMLElement>('.reference')?.hidden)
          (
            document.querySelector<HTMLElement>('#resultats .reference:not([hidden]) .save-ref') ??
            document.getElementById('voir-selection')
          )?.focus({ preventScroll: true })
        return
      }
      const selBtn = el('#voir-selection')
      if (selBtn) {
        const any = document.querySelector('.save-ref[aria-pressed="true"]')
        showOnlySaved(!!any && !document.body.classList.contains('only-saved'))
        runSearch()
        if (!any) {
          // Rien à filtrer : le message s'affiche, sans le bouton « Tout afficher ».
          const meta = document.querySelector<HTMLElement>('.result-meta')
          const totalEl = document.getElementById('total')
          const reset = meta?.querySelector<HTMLElement>('.unfilter')
          if (totalEl) totalEl.textContent = 'Aucun produit sélectionné'
          if (reset) reset.hidden = true
          if (meta) meta.hidden = false
          announce('Aucun produit sélectionné')
        }
        return
      }
      if (el('#effacer') || el('.unfilter')) {
        if (search) search.value = ''
        // La croix efface seulement le texte ; « Tout afficher » quitte aussi la sélection.
        if (!el('#effacer')) showOnlySaved(false)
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
      // Clic sur le fond flouté
      if (t instanceof Element && t.classList.contains('lb-sheet-shade')) return closeDialog(t.closest('dialog'))

      // Formulaires
      const mailBtn = el('form:not(.newsletter-form):not(.demande-form) .btn')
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
      if (navPanel?.classList.contains('open')) closeMenu()?.focus()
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
      // La newsletter envoie elle-même son inscription.
      if ((e.target as HTMLElement).matches('.newsletter-form, .demande-form')) return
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

    /* ---------- Sujet passé dans l'adresse (bouton Devis de l'en-tête) ---------- */
    const askedSubject = new URLSearchParams(window.location.search).get('sujet')
    const subjectSelect = document.querySelector<HTMLSelectElement>('#request select[name="sujet"]')
    if (askedSubject && subjectSelect && [...subjectSelect.options].some((o) => o.value === askedSubject)) {
      subjectSelect.value = askedSubject
      subjectSelect.dispatchEvent(new Event('change', { bubbles: true }))
    }

    return () => cleanups.forEach((fn) => fn())
  }, [])
  return null
}

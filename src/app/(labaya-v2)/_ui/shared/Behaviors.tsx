'use client'
import { useEffect } from 'react'
import { lienSite } from '@/v2/adresses'
import { compter, remplacer, sens, type Langue } from '@/v2/langue'
import { contient, mots } from './norm'
import type { TextesInteractions } from './textes'

/*
 * Interactions de la maquette V2.
 * Un seul écouteur délégué par type d'événement : les composants restent des
 * composants serveur, ce script ne touche qu'aux classes et attributs.
 */
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function Behaviors({ langue, ui }: { langue: Langue; ui: TextesInteractions }) {
  useEffect(() => {
    // En arabe, la suite vient de la gauche : défilement, balayage et flèches du clavier s'inversent.
    const avance = sens(langue) === 'rtl' ? -1 : 1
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
    const stopAutoplay = () => {
      window.clearInterval(autoplay)
      autoplay = undefined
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
      const end = Math.abs(shelf.scrollLeft) + shelf.clientWidth >= shelf.scrollWidth - 4
      if (dir === 1 && end) shelf.scrollTo({ left: 0, behavior: 'smooth' })
      else shelf.scrollBy({ left: dir * avance * step(), behavior: 'smooth' })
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
      playBtn?.setAttribute('aria-label', ui.suspendreSachets)
    }
    function stopShelf() {
      window.clearInterval(shelfTimer)
      shelfTimer = undefined
      playBtn?.classList.add('stopped')
      playBtn?.setAttribute('aria-label', ui.relancerSachets)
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
      // Beaucoup de photos : la vignette choisie reste visible, sans faire bouger la page.
      const bande = t.closest<HTMLElement>('.thumbs')
      if (bande) {
        const a = t.getBoundingClientRect()
        const b = bande.getBoundingClientRect()
        if (a.left < b.left) bande.scrollLeft += a.left - b.left
        else if (a.right > b.right) bande.scrollLeft += a.right - b.right
      }
      const label = t.getAttribute('aria-label') ?? ''
      const title = document.getElementById('viewer-title')
      if (title) title.textContent = label
      const status = document.getElementById('photo-status')
      if (status) status.textContent = remplacer(ui.photoRang, { n: photo + 1, total: list.length, nom: label })
    }

    /* ---------- Recettes ---------- */
    const filterRecipes = (cat: string) => {
      let shown = 0
      document.querySelectorAll<HTMLElement>('.dish-card').forEach((card) => {
        const hide = cat !== 'toutes' && card.dataset.cat !== cat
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
          cat === 'toutes' ? '' : remplacer(ui.recettesCompte, {
                recettes: compter(langue, ui.recettes, shown),
                famille: ui.familles[cat as keyof typeof ui.familles].toLowerCase(),
              })
      // Gardé dans l'adresse : le filtre est encore là au retour d'une recette.
      history.replaceState(
        history.state,
        '',
        location.pathname + (cat === 'toutes' ? '' : `?categorie=${encodeURIComponent(cat)}`),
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
      btn?.setAttribute('aria-label', remplacer(ui.recherche.selectionCompte, { produits: compter(langue, ui.produits, ids.length) }))
      if (devis)
        devis.href = lienSite(`/contact?demande=devis&produits=${ids.join(',')}#formulaire`, langue)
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
      const r = ui.recherche
      if (titre) titre.textContent = onlySaved ? r.aucunSelection : ui.aucunProduit
      if (clear) clear.hidden = !saisie
      if (totalEl) {
        const valeurs = { produits: compter(langue, ui.produits, total), saisie }
        const modele = !total
          ? onlySaved
            ? saisie
              ? r.aucunSelectionPour
              : r.aucunSelection
            : r.aucunPour
          : onlySaved
            ? saisie
              ? r.dansSelectionPour
              : r.dansSelection
            : r.pour
        totalEl.textContent = saisie || onlySaved ? remplacer(modele, valeurs) : ui.tousLesProduits
      }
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

    /* ---------- En-tête adaptatif ----------
     * Ordinateur et tablette : il défile avec la page en haut, reste caché en descendant et
     * revient dès qu'on remonte. Téléphone (même tourné) : toujours visible.
     *   haut    : en haut de page, l'en-tête défile avec elle
     *   visible : fixé en haut de l'écran
     *   cache   : sorti de l'écran */
    const slot = document.querySelector<HTMLElement>('.header-slot')
    const head = slot?.querySelector<HTMLElement>('header')
    const navPanel = document.getElementById('navigation')
    const adaptatif = matchMedia('(min-width: 720px) and (min-height: 500px)')
    const DESCENTE = 12 // px à descendre avant de le cacher : un léger tremblement ne compte pas
    const REMONTEE = 6 // px à remonter avant de le montrer
    let etat: 'haut' | 'visible' | 'cache' = 'haut'
    let repere = 0 // point extrême atteint depuis le dernier changement
    let trajet = 0 // minuteur d'un défilement lancé par un lien, pas par le visiteur
    let largeur = window.innerWidth
    let reflux = 0 // jusqu'à quand ignorer les décalages dus à une rotation ou un redimensionnement
    const measureHead = () => {
      if (!slot || !head) return
      const h = head.offsetHeight
      slot.style.setProperty('--hh', h + 'px')
      document.documentElement.style.setProperty('--lbv2-head', h + 'px')
    }
    measureHead()
    const headRO = head ? new ResizeObserver(measureHead) : null
    if (head && headRO) headRO.observe(head)
    const setHead = (suivant: typeof etat, y: number, glisse = true) => {
      repere = y
      if (!head) return
      const change = suivant !== etat
      etat = suivant
      if (change && !glisse) head.style.setProperty('transition', 'none', 'important')
      head.classList.toggle('is-top', etat === 'haut')
      head.classList.toggle('is-static', etat === 'haut' && adaptatif.matches)
      head.classList.toggle('is-pinned', etat === 'visible')
      head.classList.toggle('is-hidden', etat === 'cache')
      if (change && !glisse) {
        void head.offsetHeight
        head.style.removeProperty('transition')
      }
    }
    // Position de lecture, sans le rebond d'iOS en haut et en bas de page.
    const finPage = () => document.documentElement.scrollHeight - window.innerHeight
    const lireY = () => Math.max(0, Math.min(window.scrollY, finPage()))
    const finTrajet = () => {
      window.clearTimeout(trajet)
      trajet = 0
    }
    const debutTrajet = (delai: number) => {
      window.clearTimeout(trajet)
      trajet = window.setTimeout(finTrajet, delai)
    }
    const fermerSousMenu = () => {
      const panel = document.getElementById('subnav')
      if (!panel || panel.hidden) return
      panel.hidden = true
      document.querySelector('.nav-products')?.setAttribute('aria-expanded', 'false')
    }
    const onHeadScroll = () => {
      if (!slot || navPanel?.classList.contains('open')) return
      const y = lireY()
      // Depuis « caché », un saut en haut de page l'y repose sans glissement.
      if (y === 0) return setHead('haut', y, etat !== 'cache')
      if (!adaptatif.matches) return setHead('visible', y)
      if (performance.now() < reflux) {
        repere = y
        return
      }
      const bas = slot.offsetHeight
      if (trajet) {
        debutTrajet(150)
        if (etat === 'haut') {
          // Il quitte l'écran avec la page, puis revient en glissant.
          if (y <= bas) return
          setHead('cache', y, false)
        }
        return setHead('visible', y)
      }
      if (etat === 'cache') {
        // En fin de page, la barre de Safari peut décaler la position : ce n'est pas une remontée.
        repere = y >= finPage() ? y : Math.max(repere, y)
        if (repere - y > REMONTEE) setHead('visible', y)
        return
      }
      if (etat === 'visible') {
        repere = Math.min(repere, y)
        if (y <= bas || y - repere <= DESCENTE) return
      } else if (y <= bas) return
      // Quelqu'un est dans l'en-tête au clavier : on ne le lui retire pas.
      if (head?.querySelector(':focus-visible')) {
        return setHead('visible', y, etat === 'visible')
      }
      fermerSousMenu()
      setHead('cache', y, etat === 'visible')
    }
    // Page ouverte sur une ancre ou à l'endroit quitté : l'en-tête reste visible à l'arrivée.
    debutTrajet(600)
    setHead(lireY() === 0 ? 'haut' : 'visible', lireY())
    window.addEventListener('scroll', onHeadScroll, { passive: true })
    // Un effleurement de la roulette ou un geste horizontal n'interrompt pas le trajet.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) >= 4 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) finTrajet()
    }
    const onResize = () => {
      if (window.innerWidth === largeur) return
      largeur = window.innerWidth
      reflux = performance.now() + 300
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('touchmove', finTrajet, { passive: true })
    const onHash = () => debutTrajet(600)
    window.addEventListener('hashchange', onHash)
    on('keydown', finTrajet)
    on('click', (e) => {
      const lien = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]')
      if (lien && lien.pathname === location.pathname) debutTrajet(600)
    })
    // Au clavier, l'en-tête revient aussitôt, sans animation.
    const onHeadFocus = () => {
      if (etat === 'cache') setHead('visible', lireY(), false)
    }
    head?.addEventListener('focusin', onHeadFocus)
    // Tablette tournée ou fenêtre redimensionnée.
    const onAdaptatif = () => setHead(lireY() === 0 ? 'haut' : 'visible', lireY())
    adaptatif.addEventListener('change', onAdaptatif)
    cleanups.push(() => {
      finTrajet()
      window.removeEventListener('scroll', onHeadScroll)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('touchmove', finTrajet)
      window.removeEventListener('hashchange', onHash)
      head?.removeEventListener('focusin', onHeadFocus)
      adaptatif.removeEventListener('change', onAdaptatif)
      headRO?.disconnect()
    })

    /* ---------- Menu mobile : page inerte, libellé du bouton ---------- */
    const syncMenu = () => {
      const open = !!navPanel?.classList.contains('open')
      // Ouvert à mi-course : la barre (logo, Fermer) doit être entière à l'écran.
      if (open && lireY() > 0) setHead('visible', lireY())
      document
        .querySelectorAll<HTMLElement>('.lbv2 > :not(.mast):not(svg), .mast > :not(.header-slot)')
        .forEach((el) => {
          el.inert = open
        })
      const label = document.querySelector<HTMLElement>('.menu-label')
      const word = open ? ui.fermerCourt : ui.menu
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
      toggle?.setAttribute('aria-label', ui.ouvrir)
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
        toggle.setAttribute('aria-label', ui.fermer)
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
      if (!el('.submenu')) fermerSousMenu()
      // Réseau social sans adresse dans les réglages : son icône ne mène nulle part.
      if (el('[aria-disabled="true"]')) {
        e.preventDefault()
        return
      }

      // Changement de langue : on garde le filtre, les produits choisis et l'endroit de la page.
      const autreLangue = el('[data-langue]') as HTMLAnchorElement | null
      if (autreLangue) {
        autreLangue.search = location.search
        autreLangue.hash = location.hash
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
          paused ? ui.relancerLogos : ui.suspendreLogos,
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
          if (totalEl) totalEl.textContent = ui.recherche.rien
          if (reset) reset.hidden = true
          if (meta) meta.hidden = false
          announce(ui.recherche.rien)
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
      if (el('#contact-open')) return openDialog(document.getElementById('contact-dialog') as HTMLDialogElement | null)

      // Fermer une fenêtre
      const closer = el('[data-close]')
      if (closer) return closeDialog(closer.closest('dialog'))
      // Clic sur le fond flouté
      if (t instanceof Element && t.classList.contains('lb-sheet-shade')) return closeDialog(t.closest('dialog'))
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
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) showPhoto(photo + (dx < 0 ? avance : -avance))
    })
    on('pointercancel', () => {
      swipeX = null
    })

    on('keydown', (e) => {
      const viewer = document.getElementById('viewer') as HTMLDialogElement | null
      if (viewer?.open && (e.key === 'ArrowLeft' || e.key === 'ArrowRight'))
        return showPhoto(photo + (e.key === 'ArrowRight' ? avance : -avance))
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
  }, [langue, ui])
  return null
}

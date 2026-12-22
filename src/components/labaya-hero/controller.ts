import { arcFrames } from './motion'
import type { Ui } from '../../v2/ui'
type Flight = {
  from: number
  to: number
  destination: number
  anims: Animation[]
}
export function mountHero(root: HTMLElement, initial: number, ui: Pick<Ui['hero'], 'suspendre' | 'relancer'>) {
  const abort = new AbortController()
  const opts = { signal: abort.signal }
  const one = (selector: string) => root.querySelector<HTMLElement>(selector)!
  const all = (selector: string) =>
    Array.from(root.querySelectorAll<HTMLElement>(selector))
  const dialog = root.querySelector('dialog')!
  // En arabe, la suite vient de la gauche : balayage, flèches du clavier et trajet des photos s'inversent.
  const lecture = getComputedStyle(root).direction === 'rtl' ? -1 : 1
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const layers = all('[data-layer]')
  const header = root.parentElement?.querySelector('header')
  let observer: IntersectionObserver | undefined
  const plateButtons = all('[data-slide]'),
    plates = all('.lbh-plate')
  const hero = one('.lbh-hero'),
    showcase = one('.lbh-showcase'),
    spots = one('.lbh-spots')
  const description = one('.lbh-sr')
  const playButton = one('.lbh-play')
  const compactLayout = matchMedia('(max-width:719.98px)')
  const holdTime = 6500
  let active: number = initial,
    selected: number = initial,
    flight: Flight | null = null,
    timer = 0
  let playing = !reduced.matches,
    onScreen = true,
    swipe: number[] | null = null
  const hovering = new Set()
  const normalize = (index: number) => (index + plates.length) % plates.length
  function pick(index: number) {
    selected = index
    plateButtons.forEach((el, i) =>
      el.setAttribute('aria-pressed', String(selected === i)),
    )
  }
  function place(index: number) {
    active = index
    plates.forEach((plate, i) => {
      plate.classList.toggle('lbh-current', i === active)
      plate.setAttribute('aria-hidden', String(i !== active))
      plate.classList.remove('lbh-moving')
    })
  }
  function markers() {
    layers.forEach((layer, i) => (layer.hidden = i !== active))
    spots.hidden = false
    description.textContent = plates[active].querySelector('img')!.alt
  }
  /** Charge la photo mise de côté au rendu ; vrai quand elle est prête à s'afficher. */
  function loadPlate(index: number) {
    const plate = plates[index]
    for (const el of Array.from(
      plate.querySelectorAll<HTMLElement>('[data-srcset], [data-src]'),
    ))
      for (const name of ['srcset', 'src'])
        if (el.dataset[name]) {
          el.setAttribute(name, el.dataset[name]!)
          delete el.dataset[name]
        }
    const img = plate.querySelector('img')!
    return img.complete && img.naturalWidth > 0
  }
  function stopClock() {
    clearTimeout(timer)
    timer = 0
  }
  function canAdvance() {
    return (
      playing &&
      !flight &&
      !swipe &&
      !hovering.size &&
      onScreen &&
      !document.hidden &&
      !dialog.open &&
      !spots.contains(document.activeElement) &&
      !abort.signal.aborted &&
      !header?.querySelector(
        'nav.open, #subnav:not([hidden]), [aria-expanded=true]',
      )
    )
  }
  function schedule() {
    stopClock()
    if (!canAdvance()) return
    const tick = () => {
      if (!canAdvance()) return stopClock()
      // Connexion lente ou photo en échec : jamais de vide, on prend la première prête.
      const next = [1, 2]
        .map((n) => normalize(active + n))
        .find((i) => loadPlate(i))
      if (next === undefined) timer = window.setTimeout(tick, 500)
      else chooseSlide(next)
    }
    timer = window.setTimeout(tick, holdTime)
  }
  function setPlaying(value: boolean) {
    playing = value
    description.setAttribute('aria-live', playing ? 'off' : 'polite')
    playButton.classList.toggle('lbh-stopped', !playing)
    playButton.setAttribute(
      'aria-label',
      playing ? ui.suspendre : ui.relancer,
    )
    schedule()
  }
  function commit(index: number) {
    const move = flight
    flight = null
    place(index)
    if (move)
      for (const anim of move.anims) {
        anim.onfinish = anim.oncancel = null
        anim.finished?.catch(() => {})
        anim.cancel()
      }
    if (index !== selected) chooseSlide(selected)
    else {
      markers()
      schedule()
    }
  }
  /** `sens` : direction du balayage, pour sauter une photo en échec. */
  function chooseSlide(index: number, sens = 0) {
    const next = normalize(index)
    loadPlate(next)
    pick(next)
    stopClock()
    if (flight) {
      // Le trajet peut s'inverser sans remettre les images à leur point de départ.
      const { from, to, anims } = flight
      if (next === from || next === to) {
        if (next !== flight.destination) {
          flight.destination = next
          for (const anim of anims) anim.reverse()
        }
      }
      return
    }
    if (next === active) {
      schedule()
      return
    }
    const first = plates[active],
      second = plates[next]
    const photo = second.querySelector('img')!
    if (!photo.complete || !photo.naturalWidth) {
      // Un premier essai a échoué : ce nouveau choix relance le chargement.
      if (photo.complete) photo.src = photo.src
      // La photo actuelle reste affichée jusqu'à l'arrivée de celle choisie.
      const go = () => {
        if (selected === next && active !== next && !flight) chooseSlide(next)
      }
      photo.addEventListener('load', go, { once: true, ...opts })
      // Photo introuvable : on garde l'actuelle, boutons compris, plutôt qu'une image cassée.
      const echec = () => {
        if (selected !== next || active === next || flight) return
        if (sens && normalize(next + sens) !== active) return chooseSlide(next + sens)
        pick(active)
        schedule()
      }
      photo.addEventListener('error', echec, { once: true, ...opts })
      markers()
      return
    }
    if (
      reduced.matches ||
      typeof first.animate !== 'function' ||
      !onScreen ||
      document.hidden
    ) {
      commit(next)
      return
    }
    const compact = compactLayout.matches
    const size = showcase.getBoundingClientRect().width
    if (!size) {
      commit(next)
      return
    }
    const spare = (hero.getBoundingClientRect().height - size) / (2 * size)
    const radius = compact
      ? 0.268
      : Math.max(0.255, Math.min(0.318, 0.16 + spare))
    const direction = normalize(active + 1) === next ? 1 : -1
    const duration = compact ? 960 : 1100
    const move: Flight = {
      from: active,
      to: next,
      destination: next,
      anims: [],
    }
    flight = move
    spots.hidden = true
    first.classList.add('lbh-moving')
    second.classList.add('lbh-moving')
    try {
      for (const plate of [first, second]) {
        const frames = arcFrames(plate === second, direction, compact, radius, lecture)
        move.anims.push(
          plate.animate(frames, { duration, easing: 'linear', fill: 'both' }),
        )
      }
      const [a, b] = move.anims
      if (a.startTime != null) b.startTime = a.startTime
      a.onfinish = () => {
        if (flight === move) commit(move.destination)
      }
      a.oncancel = b.oncancel = () => {
        if (flight === move) commit(selected)
      }
    } catch {
      commit(next)
    }
  }
  plateButtons.forEach((el, i) => {
    el.addEventListener(
      'click',
      () => {
        // Un choix du visiteur arrête la rotation : la photo choisie reste.
        setPlaying(false)
        chooseSlide(i)
      },
      opts,
    )
    el.addEventListener(
      'keydown',
      (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key))
          return
        event.preventDefault()
        setPlaying(false)
        const to =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? plates.length - 1
              : i + (event.key === 'ArrowRight' ? lecture : -lecture)
        chooseSlide(to)
        plateButtons[selected].focus({ preventScroll: true })
      },
      opts,
    )
  })
  playButton.addEventListener(
    'click',
    () => {
      // Relance explicite : la souris posée sur la photo ne doit plus la bloquer.
      if (!playing) hovering.clear()
      setPlaying(!playing)
    },
    opts,
  )
  hero.addEventListener(
    'focusin',
    (e) => {
      if (playButton.contains(e.target as Node)) return
      if ((e.target as Element).matches(':focus-visible')) setPlaying(false)
      else if (spots.contains(e.target as Node)) stopClock()
    },
    opts,
  )
  hero.addEventListener(
    'focusout',
    () =>
      queueMicrotask(() => {
        if (!timer) schedule()
      }),
    opts,
  )
  for (const zone of [showcase, one('.lbh-tabs')]) {
    zone.addEventListener(
      'pointerenter',
      (e) => {
        if (e.pointerType === 'mouse') {
          hovering.add(zone)
          stopClock()
        }
      },
      opts,
    )
    zone.addEventListener(
      'pointerleave',
      () => {
        if (hovering.delete(zone)) schedule()
      },
      opts,
    )
  }
  showcase.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType === 'mouse' || !event.isPrimary) return
      stopClock()
      swipe = [event.clientX, event.clientY, event.pointerId]
    },
    opts,
  )
  showcase.addEventListener(
    'pointercancel',
    () => {
      swipe = null
      schedule()
    },
    opts,
  )
  showcase.addEventListener(
    'pointerup',
    (event) => {
      if (!swipe || !event.isPrimary || event.pointerId !== swipe[2]) return
      const dx = event.clientX - swipe[0],
        dy = event.clientY - swipe[1]
      swipe = null
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        event.preventDefault()
        setPlaying(false)
        const pas = dx < 0 ? lecture : -lecture
        chooseSlide(selected + pas, pas)
      } else schedule()
    },
    opts,
  )
  function reconcile() {
    swipe = null
    if (flight) commit(selected)
    else schedule()
  }
  document.addEventListener('visibilitychange', reconcile, opts)
  window.addEventListener('pagehide', stopClock, opts)
  window.addEventListener('pageshow', schedule, opts)
  compactLayout.addEventListener('change', reconcile, opts)
  reduced.addEventListener(
    'change',
    () => {
      if (reduced.matches) setPlaying(false)
      reconcile()
    },
    opts,
  )
  dialog.addEventListener('close', schedule, opts)
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1]
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.35
        if (visible !== onScreen) {
          onScreen = visible
          reconcile()
        }
      },
      { threshold: [0, 0.35] },
    )
    observer.observe(showcase)
  }
  const panel = one('.lbh-sheet-panel'),
    shade = one('.lbh-sheet-shade'),
    scrollBox = one('.lbh-sheet-scroll'),
    grip = one('.lbh-sheet-grip')
  let previous: HTMLElement | null = null,
    closing = false,
    drag: {
      x: number
      y: number
      t: number
      dy: number
      speed: number
      height: number
      offset: number
    } | null = null

  function showProduct(origin: HTMLElement) {
    if (dialog.open) return
    const p = origin.dataset
    previous = origin
    const link = one('.lbh-link-product') as HTMLAnchorElement
    link.href = p.href!
    one('.lbh-title').textContent = p.nom!
    one('.lbh-intro').textContent = p.texte!
    one('.lbh-idea').textContent = p.idee!
    one('.lbh-idea').hidden = one('.lbh-idea-title').hidden = !p.idee
    one('.lbh-fiche-body .lbh-label').textContent = p.marque!
    const img = dialog.querySelector('img')!
    // La photo du produit précédent ne reste pas affichée pendant le chargement.
    img.style.opacity = '0'
    img.onload = img.onerror = () => img.style.removeProperty('opacity')
    img.src = p.image!
    if (img.complete) img.style.removeProperty('opacity')
    stopClock()
    dialog.showModal()
    scrollBox.scrollTop = 0
    panel.getBoundingClientRect()
    dialog.classList.add('lbh-presented')
  }
  for (const origin of all('.lbh-spot'))
    origin.addEventListener('click', () => showProduct(origin), opts)
  function resetPull() {
    drag = null
    dialog.classList.remove('lbh-pulling')
    panel.style.removeProperty('--pull')
    shade.style.removeProperty('--dim')
  }
  function dismiss(toContact = false, fling = false) {
    if (!dialog.open || closing) return
    closing = true
    const finish = () => {
      if (abort.signal.aborted) return
      const origin = previous
      previous = null
      dialog.close()
      dialog.classList.remove('lbh-releasing')
      closing = false
      if (toContact) {
        window.location.assign((one('.lbh-formats') as HTMLAnchorElement).href)
      } else if (origin?.getClientRects().length)
        origin.focus({ preventScroll: true })
    }
    dialog.classList.toggle('lbh-releasing', fling)
    dialog.classList.remove('lbh-presented')
    resetPull()
    // Le dialogue garde le focus et bloque le fond pendant toute la descente.
    const motion = panel
      .getAnimations?.()
      .find(
        (a) =>
          'transitionProperty' in a && a.transitionProperty === 'transform',
      )
    if (motion) motion.finished.then(finish, finish)
    else finish()
  }
  one('.lbh-close').addEventListener('click', () => dismiss(), opts)
  one('.lbh-formats').addEventListener(
    'click',
    (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      dismiss(true)
    },
    opts,
  )
  one('.lbh-link-product').addEventListener('click', () => dismiss(), opts)
  dialog.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault()
      dismiss()
    },
    opts,
  )
  dialog.addEventListener(
    'click',
    (event) => {
      if (event.target === shade) {
        dismiss()
        return
      }
      if (event.target !== dialog) return
      const r = dialog.getBoundingClientRect()
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      )
        dismiss()
    },
    opts,
  )

  // Tirer vers le bas depuis la poignée ou le haut du contenu. Le défilement reste natif.
  function beginPull(x: number, y: number, t: number) {
    if (closing || !dialog.classList.contains('lbh-is-sheet')) return
    drag = { x, y, t, dy: 0, speed: 0, height: panel.offsetHeight, offset: 0 }
  }
  function movePull(x: number, y: number, t: number, event: Event) {
    if (!drag) return
    const dy = Math.max(0, y - drag.y)
    if (!dialog.classList.contains('lbh-pulling')) {
      if (Math.max(Math.abs(y - drag.y), Math.abs(x - drag.x)) < 5) return
      if (
        dy < Math.abs(x - drag.x) ||
        dy === 0 ||
        (!event.cancelable && event.type === 'touchmove')
      ) {
        drag = null
        return
      }
      // En cas d’interruption, repartir de la position visible sous le doigt.
      const transform = getComputedStyle(panel).transform
      if (transform !== 'none')
        drag.offset = Math.max(0, new DOMMatrixReadOnly(transform).m42)
      dialog.classList.add('lbh-pulling')
    }
    if (event.cancelable) event.preventDefault()
    drag.speed = (dy - drag.dy) / Math.max(8, t - drag.t)
    drag.t = t
    drag.dy = dy
    const pull = Math.min(dy + drag.offset, drag.height)
    panel.style.setProperty('--pull', pull + 'px')
    shade.style.setProperty(
      '--dim',
      String(Math.max(0.08, 1 - pull / drag.height)),
    )
  }
  function endPull(t: number, cancelled = false) {
    if (!drag) return
    const fast = t - drag.t < 90 && drag.speed > 0.68 && drag.dy > 28
    if (!cancelled && (fast || drag.dy > Math.min(132, drag.height * 0.22)))
      dismiss(false, true)
    else resetPull()
  }
  grip.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.isPrimary || e.button !== 0) return
      grip.setPointerCapture(e.pointerId)
      beginPull(e.clientX, e.clientY, e.timeStamp)
    },
    opts,
  )
  grip.addEventListener(
    'pointermove',
    (e) => {
      if (grip.hasPointerCapture(e.pointerId))
        movePull(e.clientX, e.clientY, e.timeStamp, e)
    },
    opts,
  )
  grip.addEventListener(
    'pointerup',
    (e) => {
      if (e.isPrimary) endPull(e.timeStamp)
    },
    opts,
  )
  grip.addEventListener(
    'lostpointercapture',
    (e) => {
      if (e.isPrimary) endPull(e.timeStamp, true)
    },
    opts,
  )
  scrollBox.addEventListener(
    'touchstart',
    (e) => {
      if (
        e.touches.length !== 1 ||
        scrollBox.scrollTop > 0 ||
        (e.target as Element).closest('a,button')
      ) {
        resetPull()
        return
      }
      const touch = e.touches[0]
      beginPull(touch.clientX, touch.clientY, e.timeStamp)
    },
    { passive: true, ...opts },
  )
  scrollBox.addEventListener(
    'touchmove',
    (e) => {
      if (!drag || e.touches.length !== 1) return
      const touch = e.touches[0]
      movePull(touch.clientX, touch.clientY, e.timeStamp, e)
    },
    { passive: false, ...opts },
  )
  scrollBox.addEventListener('touchend', (e) => endPull(e.timeStamp), opts)
  scrollBox.addEventListener(
    'touchcancel',
    (e) => endPull(e.timeStamp, true),
    opts,
  )

  const menu = new MutationObserver(schedule)
  if (header)
    menu.observe(header, {
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-expanded', 'hidden', 'class'],
    })
  place(initial)
  pick(initial)
  markers()
  setPlaying(playing)
  // Les autres photos arrivent après tout le reste de la page.
  const loadRest = () => plates.forEach((_, i) => loadPlate(i))
  if (document.readyState === 'complete') loadRest()
  else window.addEventListener('load', loadRest, { once: true, ...opts })
  return () => {
    abort.abort()
    observer?.disconnect()
    menu.disconnect()
    stopClock()
    const pending = flight as Flight | null
    flight = null
    pending?.anims.forEach((a) => a.cancel())
    dialog.close()
    dialog.classList.remove('lbh-presented', 'lbh-releasing')
    resetPull()
  }
}

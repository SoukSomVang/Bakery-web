// Entrance motion for every page section (styles in assets/css/transitions.css).
//
// - Each top-level block of a page cascades its own content in (headings,
//   text, images, buttons) the first time it comes into view. The first section
//   on a page plays straight away, so the top of every page animates on open.
// - Cards in a card grid (3+ items) stagger in row by row as they scroll in.
// - Content that arrives later (Firestore lists) is picked up by a
//   MutationObserver and animates in the same way.
// - Only opacity and the `translate` property change: never `transform`, so
//   Tailwind positioning (-translate-x-1/2 etc.) and hover effects keep working,
//   and hidden items keep their space (no layout jump).
// - Skipped entirely when the visitor prefers reduced motion.
export default defineNuxtPlugin((nuxtApp) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (!('IntersectionObserver' in window)) return

  const ITEM = 'h1, h2, h3, h4, p, img, a, button, form, ul, ol, dl, blockquote, iframe, [data-reveal]'
  const SKIP = '[role="dialog"], .fixed, [aria-hidden="true"], .sr-only, [data-no-reveal]'
  // Phones get a quicker cascade so content is never kept waiting.
  const isPhone = window.matchMedia('(max-width: 767px)').matches
  const STEP = isPhone ? 50 : 70 // ms between items in a cascade
  const MAX_STEPS = isPhone ? 5 : 7
  const DURATION = isPhone ? 420 : 560 // matches --motion-reveal

  const isCardGrid = (el) => el?.classList?.contains('grid') && el.children.length >= 3
  const inCardGrid = (el) => {
    for (let n = el; n && !n.dataset.sectionState; n = n.parentElement) {
      if (isCardGrid(n.parentElement)) return true
    }
    return false
  }

  // Play the entrance, then hand the element back to its own styles so its
  // hover transitions and opacity classes work exactly as before.
  const show = (el) => {
    if (el.classList.contains('is-visible')) return
    el.classList.add('is-visible')
    const delay = parseInt(el.style.getPropertyValue('--reveal-delay'), 10) || 0
    setTimeout(() => {
      el.classList.remove('reveal', 'is-visible')
      el.style.removeProperty('--reveal-delay')
    }, delay + DURATION + 80)
  }

  // ----- Sections: cascade their content in -----
  const sectionItems = (section) => {
    const picked = []
    section.querySelectorAll(ITEM).forEach((el) => {
      if (el.dataset.reveal === 'done') return
      if (el.closest(SKIP)) return
      if (inCardGrid(el)) return
      // Keep only the outermost match (an <a> card, not the <img> inside it).
      if (picked.some((p) => p.contains(el))) return
      picked.push(el)
    })
    return picked
  }

  const prepSection = (section) => {
    const items = sectionItems(section)
    items.forEach((el, i) => {
      el.dataset.reveal = 'done'
      el.style.setProperty('--reveal-delay', `${Math.min(i, MAX_STEPS) * STEP}ms`)
      el.classList.add('reveal')
    })
    return items
  }

  const sectionIO = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const section = entry.target
        section.dataset.sectionState = 'shown'
        section.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
          if (!inCardGrid(el)) show(el)
        })
        sectionIO.unobserve(section)
      }
    },
    // Phones start a little earlier so a fast flick never shows blank space.
    { rootMargin: isPhone ? '0px 0px -2% 0px' : '0px 0px -10% 0px', threshold: 0 }
  )

  // ----- Card grids: stagger each card as it scrolls in -----
  const cardIO = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          show(entry.target)
          cardIO.unobserve(entry.target)
        }
      }
    },
    { rootMargin: isPhone ? '0px' : '0px 0px -6% 0px', threshold: isPhone ? 0.01 : 0.05 }
  )

  const prepCards = (root) => {
    const fresh = Array.from(root.querySelectorAll('.grid > *')).filter((card) =>
      card.dataset.reveal !== 'done' && isCardGrid(card.parentElement) && !card.closest(SKIP))
    if (!fresh.length) return
    // Read every position first, then write: mixing reads and writes would
    // make the browser recalculate layout once per card.
    const tops = new Map()
    fresh.forEach((card) => {
      for (const sib of card.parentElement.children) if (!tops.has(sib)) tops.set(sib, sib.offsetTop)
    })
    fresh.forEach((card) => {
      // Stagger by position within the visual row: cards side by side ripple
      // in left to right; a one-column phone grid gets no extra wait.
      const top = tops.get(card)
      let col = 0
      for (let prev = card.previousElementSibling; prev && tops.get(prev) === top; prev = prev.previousElementSibling) col++
      card.dataset.reveal = 'done'
      card.style.setProperty('--reveal-delay', `${Math.min(col, 3) * STEP}ms`)
      card.classList.add('reveal')
      cardIO.observe(card)
    })
  }

  // A "section" is each top-level block of the page: the direct children of
  // the page's root element (a <section>, <article> or plain container).
  const topSections = (main) => {
    const out = []
    for (const root of main.children) {
      for (const block of root.children) {
        if (['SCRIPT', 'STYLE', 'TEMPLATE'].includes(block.tagName)) continue
        if (block.matches(SKIP)) continue
        out.push(block)
      }
    }
    return out
  }

  const scan = () => {
    const main = document.querySelector('main')
    if (!main) return
    topSections(main).forEach((section) => {
      const state = section.dataset.sectionState
      if (!state) section.dataset.sectionState = 'waiting'
      const items = prepSection(section)
      if (!state) {
        sectionIO.observe(section)
      } else if (state === 'shown' && items.length) {
        // New content inside a section that is already on screen.
        requestAnimationFrame(() => requestAnimationFrame(() => items.forEach(show)))
      }
    })
    prepCards(main)
  }

  // Safety net: after an instant jump (Back button, anchor link) things can be
  // scrolled past without ever intersecting; show anything above the fold.
  const catchUp = () => {
    document.querySelectorAll('main [data-section-state="waiting"]').forEach((s) => {
      if (s.getBoundingClientRect().top < window.innerHeight) {
        s.dataset.sectionState = 'shown'
        s.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
          if (!inCardGrid(el)) show(el)
        })
        sectionIO.unobserve(s)
      }
    })
    document.querySelectorAll('main .grid > .reveal:not(.is-visible)').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) {
        show(el)
        cardIO.unobserve(el)
      }
    })
  }

  let ticking = false
  window.addEventListener('scroll', () => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(() => {
      ticking = false
      catchUp()
    })
  }, { passive: true })

  let pending = false
  const schedule = () => {
    if (pending) return
    pending = true
    requestAnimationFrame(() => {
      pending = false
      scan()
    })
  }

  const mo = new MutationObserver(schedule)
  nuxtApp.hook('app:mounted', () => {
    const main = document.querySelector('main') || document.body
    mo.observe(main, { childList: true, subtree: true })
    schedule()
  })
  nuxtApp.hook('page:finish', schedule)
})

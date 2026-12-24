// Gently reveals page sections and grid cards as they scroll into view.
// Skipped entirely when the visitor prefers reduced motion. Content loaded
// later (Firestore lists) is picked up by a MutationObserver.
export default defineNuxtPlugin((nuxtApp) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (!('IntersectionObserver' in window)) return

  const SELECTOR = 'main section:not(:first-of-type):not(.scroll-section), main .grid > *'

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          io.unobserve(entry.target)
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  )

  const scan = () => {
    document.querySelectorAll(SELECTOR).forEach((el) => {
      if (el.dataset.revealed) return
      el.dataset.revealed = '1'
      // Home-page sections run their own scroll animation (.scroll-section).
      if (el.closest('.scroll-section')) return
      // Stagger cards in the same row a little (max 4 steps).
      const parent = el.parentElement
      if (parent?.classList.contains('grid')) {
        const index = Array.prototype.indexOf.call(parent.children, el)
        el.style.setProperty('--reveal-delay', `${(index % 4) * 70}ms`)
      }
      el.classList.add('reveal')
      io.observe(el)
    })
  }

  // Safety net: after an instant jump (Back button, anchor link) items can be
  // scrolled past without ever intersecting; reveal anything above the fold.
  const catchUp = () => {
    document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) {
        el.classList.add('is-visible')
        io.unobserve(el)
      }
    })
    // Same safety net for the home page's own .scroll-section animation.
    document.querySelectorAll('.scroll-section.opacity-0').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) {
        el.classList.remove('opacity-0', 'translate-y-10')
        el.classList.add('opacity-100', 'translate-y-0')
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

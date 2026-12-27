<template>
  <div
    class="relative"
    role="region"
    aria-roledescription="carousel"
    :aria-label="label"
    @keydown.left.prevent="go(-1)"
    @keydown.right.prevent="go(1)"
  >
    <!-- Track: native horizontal scroll with snap, so touch swipe just works -->
    <ul
      ref="track"
      class="carousel-track -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 sm:-mx-1 sm:gap-6 sm:px-1 sm:scroll-px-1"
      :tabindex="overflowing ? 0 : -1"
      @scroll.passive="onScroll"
      @pointerdown="touched = true"
      @touchstart.passive="touched = true"
    >
      <li
        v-for="(item, i) in items"
        :key="itemKey(item, i)"
        class="shrink-0 snap-start"
        :class="itemClass"
        :aria-roledescription="'slide'"
        :aria-label="`${i + 1} / ${items.length}`"
      >
        <slot :item="item" :index="i" />
      </li>
    </ul>

    <!-- Arrows (only when there is something to scroll to) -->
    <template v-if="overflowing">
      <button
        type="button"
        class="carousel-arrow left-0 -translate-x-1/2"
        :class="{ 'pointer-events-none opacity-0': atStart }"
        :aria-label="prevLabel"
        :tabindex="atStart ? -1 : 0"
        @click="go(-1)"
      >
        <AppIcon name="chevron_left" class="text-2xl" />
      </button>
      <button
        type="button"
        class="carousel-arrow right-0 translate-x-1/2"
        :class="{ 'pointer-events-none opacity-0': atEnd }"
        :aria-label="nextLabel"
        :tabindex="atEnd ? -1 : 0"
        @click="go(1)"
      >
        <AppIcon name="chevron_right" class="text-2xl" />
      </button>
    </template>

    <!-- Dots -->
    <div v-if="overflowing && pages > 1" class="mt-2 flex justify-center gap-2">
      <button
        v-for="p in pages"
        :key="p"
        type="button"
        class="h-2.5 rounded-full transition-all duration-300"
        :class="p - 1 === page ? 'w-7 bg-red-800' : 'w-2.5 bg-red-800/25 hover:bg-red-800/50'"
        :aria-label="`${p} / ${pages}`"
        :aria-current="p - 1 === page ? 'true' : undefined"
        @click="toPage(p - 1)"
      ></button>
    </div>
  </div>
</template>

<script setup>
// Lightweight carousel: CSS scroll-snap for swipe/scroll, arrows and dots for
// mouse and keyboard users. No autoplay (moving content is hard to read and
// fails WCAG 2.2.2 without a pause control). Size slides with `itemClass`,
// e.g. "basis-[82%] sm:basis-[calc(50%-12px)] lg:basis-[calc(33.333%-16px)]".
const props = defineProps({
  items: { type: Array, required: true },
  itemClass: { type: String, default: 'basis-[82%] sm:basis-[calc(50%-12px)] lg:basis-[calc(33.333%-16px)]' },
  itemKey: { type: Function, default: (item, i) => item?.id ?? i },
  label: { type: String, default: 'Carousel' },
  prevLabel: { type: String, default: 'Previous' },
  nextLabel: { type: String, default: 'Next' }
})

const track = ref(null)
const atStart = ref(true)
const atEnd = ref(false)
const overflowing = ref(false)
const page = ref(0)
const pages = ref(1)
// Set once the visitor swipes or uses the arrows/dots; until then the track is
// kept at the first slide.
const touched = ref(false)

const measure = () => {
  const el = track.value
  if (!el) return
  const max = el.scrollWidth - el.clientWidth
  overflowing.value = max > 4
  atStart.value = el.scrollLeft <= 4
  atEnd.value = el.scrollLeft >= max - 4
  pages.value = Math.max(1, Math.ceil(el.scrollWidth / el.clientWidth - 0.05))
  page.value = atEnd.value ? pages.value - 1 : Math.round(el.scrollLeft / el.clientWidth)
}

let raf = 0
const onScroll = () => {
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(measure)
}

const smooth = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')

const go = (dir) => {
  const el = track.value
  if (!el) return
  touched.value = true
  const slide = el.querySelector('li')
  const step = slide ? slide.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0) : el.clientWidth
  // Move by as many whole slides as fit on screen.
  const perView = Math.max(1, Math.floor((el.clientWidth + 1) / step))
  el.scrollBy({ left: dir * step * perView, behavior: smooth() })
}

const toPage = (p) => {
  touched.value = true
  const el = track.value
  if (el) el.scrollTo({ left: p * el.clientWidth, behavior: smooth() })
}

let ro
// Open on the first slide. iOS Safari can otherwise keep the track snapped to
// a later slide after the content changes (items arriving from Firestore).
const toStart = () => {
  const el = track.value
  if (el && !touched.value && el.scrollLeft !== 0) el.scrollLeft = 0
  measure()
}

onMounted(() => {
  toStart()
  requestAnimationFrame(toStart)
  ro = new ResizeObserver(measure)
  if (track.value) ro.observe(track.value)
})
onBeforeUnmount(() => ro?.disconnect())
watch(() => props.items.length, () => nextTick(toStart))
</script>

<style scoped>
.carousel-track {
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
/* Centre the slides when they all fit, without justify-content: center. A
   centred track that later overflows makes iOS Safari keep the middle slide
   snapped, so the carousel opens part way through. Auto margins centre when
   there is room and collapse to 0 when there is not. */
.carousel-track > li:first-child {
  margin-inline-start: auto;
}
.carousel-track > li:last-child {
  margin-inline-end: auto;
}
.carousel-track::-webkit-scrollbar {
  display: none;
}
.carousel-track:focus-visible {
  outline: 2px solid #991b1b;
  outline-offset: 4px;
  border-radius: 1rem;
}
.carousel-arrow {
  position: absolute;
  top: calc(50% - 1rem);
  z-index: 10;
  display: none;
  height: 2.75rem;
  width: 2.75rem;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  background: #fff;
  color: #991b1b;
  box-shadow: 0 8px 24px -8px rgba(127, 29, 29, 0.35);
  transition: opacity 200ms, background-color 200ms, color 200ms;
}
.carousel-arrow:hover {
  background: #991b1b;
  color: #fff;
}
.carousel-arrow:focus-visible {
  outline: 2px solid #991b1b;
  outline-offset: 2px;
}
/* Phones swipe; arrows from tablet up. */
@media (min-width: 640px) {
  .carousel-arrow {
    display: flex;
  }
}
@media (prefers-reduced-motion: reduce) {
  .carousel-arrow {
    transition: none;
  }
}
</style>

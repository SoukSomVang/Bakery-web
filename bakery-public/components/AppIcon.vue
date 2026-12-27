<template>
  <span class="app-icon" :class="{ 'app-icon--slash': slash }" aria-hidden="true">{{ name }}</span>
</template>

<script setup>
// The one icon component for the public site (design-system/components.md, Icons).
// Material Symbols Rounded, filled, in the current text colour. Size it with a
// text-* class (default 1.25rem). `slash` draws the "avoid / not" stroke used for
// every negative, so they all look the same. Every name used must be listed in
// the icon_names subset in assets/css/fonts.css. Brand logos (WhatsApp, Facebook,
// TikTok) and flags stay as their official images.
defineProps({
  name: { type: String, required: true },
  slash: { type: Boolean, default: false }
})
</script>

<style>
/* Not scoped, and layout props wrapped in :where() (zero specificity) so
   Tailwind classes such as text-*, absolute, block or w-* always win. */
:where(.app-icon) {
  position: relative;
  display: inline-block;
  flex-shrink: 0;
  width: 1em;
  height: 1em;
  font-size: 1.25rem;
  /* Centre on the text line when the icon sits in running text or a plain
     block; inside flex rows this has no effect. */
  vertical-align: middle;
}
.app-icon {
  overflow: visible;
  font-family: 'Material Symbols Rounded';
  font-weight: normal;
  font-style: normal;
  line-height: 1;
  letter-spacing: normal;
  text-transform: none;
  white-space: nowrap;
  direction: ltr;
  font-feature-settings: 'liga';
  font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24;
  -webkit-font-smoothing: antialiased;
  user-select: none;
}
.app-icon--slash::after {
  content: '';
  position: absolute;
  left: -6%;
  top: 46%;
  width: 112%;
  height: 0.12em;
  border-radius: 999px;
  background: currentColor;
  transform: rotate(-45deg);
  /* thin gap so the stroke reads on top of the glyph */
  box-shadow: 0 0 0 0.06em var(--icon-bg, #fff);
}
</style>

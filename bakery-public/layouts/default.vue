<!-- layouts/default.vue -->
<template>
  <div class="min-h-screen bg-white">
    <!-- Header Navigation -->
    <header class="bg-white shadow-sm border-b sticky top-0 z-50">
      <nav
        class="container mx-auto px-4 py-4 flex items-center justify-between"
      >
        <!-- Logo -->
        <NuxtLink to="/" class="flex items-center space-x-2">
          <img :src="Logo" alt="" width="60" height="40" />
        </NuxtLink>

        <!-- Navigation Links -->
        <div class="hidden lg:flex items-center lg:space-x-1 xl:space-x-4">
          <NuxtLink
            to="/"
            class="nav-link"
            :class="{ active: $route.path === '/' }"
          >
            {{ t('nav.home') }}
          </NuxtLink>
          <NuxtLink
            to="/products"
            class="nav-link"
            :class="{ active: $route.path === '/products' }"
          >
            {{ t('nav.allBakery') }}
          </NuxtLink>
          <NuxtLink
            to="/products/cakes"
            :class="{ active: $route.path === '/products/cakes' }"
            class="nav-link"
          >
            {{ t('nav.cakes') }}
          </NuxtLink>
          <NuxtLink
            to="/contact-us"
            class="nav-link"
            :class="{ active: $route.path === '/contact-us' }"
          >
            {{ t('nav.contactUs') }}
          </NuxtLink>
          <NuxtLink
            to="/about-us"
            class="nav-link"
            :class="{ active: $route.path === '/about-us' }"
          >
            {{ t('nav.aboutUs') }}
          </NuxtLink>
          <NuxtLink
            to="/manual"
            class="nav-link"
            :class="{ active: $route.path === '/manual' }"
          >
            {{ t('nav.manual') }}
          </NuxtLink>
          <NuxtLink
            to="/news"
            class="nav-link"
            :class="{ active: $route.path.startsWith('/news') }"
          >
            {{ t('nav.news') }}
          </NuxtLink>

          <!-- Products Dropdown Menu -->

        </div>

        <!-- Action Buttons - Hidden on mobile -->
        <div class="hidden lg:flex items-center space-x-3 xl:space-x-4">
          <!-- Language Switcher -->
          <LanguageSwitcher />

          <!-- Contact Us Button -->
          <NuxtLink
            to="/contact-us"
            class="hidden xl:inline-flex items-center min-h-[40px] bg-red-800 text-white px-6 rounded-md hover:bg-red-900 transition-colors whitespace-nowrap"
          >
            {{ t('nav.contactUs') }}
          </NuxtLink>
        </div>

        <!-- Mobile Menu Button -->
        <button
          @click="toggleMobileMenu"
          class="lg:hidden -mr-2 inline-flex h-11 w-11 items-center justify-center"
          :aria-expanded="isMobileMenuOpen"
          aria-label="Menu"
        >
          <AppIcon name="menu" class="text-2xl transform transition-transform duration-200" :class="{ 'rotate-90': isMobileMenuOpen }" />
        </button>
      </nav>

      <!-- Mobile Menu Backdrop -->
      <Transition name="fade">
        <div
          v-show="isMobileMenuOpen"
          @click="toggleMobileMenu"
          class="absolute top-full left-0 w-full h-screen bg-black bg-opacity-50 lg:hidden"
          style="z-index: 40;"
        ></div>
      </Transition>

      <!-- Mobile Menu (slides down; styles in assets/css/transitions.css) -->
      <Transition name="menu">
      <div
        v-show="isMobileMenuOpen"
        class="lg:hidden absolute top-full left-0 w-full bg-white border-t border-gray-200 shadow-lg"
        style="z-index: 50;"
      >
        <div class="px-4 py-2 space-y-1 max-h-[calc(100vh-80px)] overflow-y-auto">
          <NuxtLink to="/" class="block py-3 text-gray-700 hover:text-red-800">
            {{ t('nav.home') }}
          </NuxtLink>
          <NuxtLink
            to="/products"
            class="block py-3 text-gray-700 hover:text-red-800"
          >
            {{ t('nav.allBakery') }}
          </NuxtLink>
          <NuxtLink
            to="/products/cakes"
            class="block py-3 text-gray-700 hover:text-red-800"
          >
            {{ t('nav.cakes') }}
          </NuxtLink>
          <NuxtLink
            to="/contact-us"
            class="block py-3 text-gray-700 hover:text-red-800"
          >
            {{ t('nav.contactUs') }}
          </NuxtLink>
          <NuxtLink
            to="/about-us"
            class="block py-3 text-gray-700 hover:text-red-800"
          >
            {{ t('nav.aboutUs') }}
          </NuxtLink>
          <NuxtLink
            to="/manual"
            class="block py-3 text-gray-700 hover:text-red-800"
          >
            {{ t('nav.manual') }}
          </NuxtLink>
          <NuxtLink
            to="/news"
            class="block py-3 text-gray-700 hover:text-red-800"
          >
            {{ t('nav.news') }}
          </NuxtLink>

          <!-- Language Switcher for Mobile -->
          <div class="py-2 border-t border-gray-200 mt-2">
            <LanguageSwitcher />
          </div>

          <!-- Contact Us Button for Mobile -->
          <div class="py-2 border-t border-gray-200">
            <NuxtLink
              to="/contact-us"
              class="flex w-full min-h-[44px] items-center justify-center bg-red-800 text-white px-6 rounded-md hover:bg-red-900 transition-colors"
            >
              {{ t('nav.contactUs') }}
            </NuxtLink>
          </div>
        </div>
      </div>
      </Transition>
    </header>

    <!-- Main Content -->
    <main>
      <slot />
    </main>

    <!-- Footer -->
    <footer class="bg-gray-900 text-white py-10 sm:py-12">
      <div class="container mx-auto px-4">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8 lg:gap-8">
          <!-- Explore -->
          <div>
            <h3 class="text-base sm:text-lg font-semibold mb-2 sm:mb-4">{{ t('footer.explore') }}</h3>
            <ul class="space-y-0.5 sm:space-y-2">
              <li>
                <NuxtLink to="/" class="inline-block py-1 text-red-400 hover:text-red-300"
                  >{{ t('nav.home') }}</NuxtLink
                >
              </li>
              <li>
                <NuxtLink to="/about-us" class="inline-block py-1 text-red-400 hover:text-red-300"
                  >{{ t('nav.aboutUs') }}</NuxtLink
                >
              </li>
              <li>
                <NuxtLink to="/manual" class="inline-block py-1 text-red-400 hover:text-red-300"
                  >{{ t('nav.manual') }}</NuxtLink
                >
              </li>
            </ul>
          </div>

          <!-- Products -->
          <div>
            <h3 class="text-base sm:text-lg font-semibold mb-2 sm:mb-4">{{ t('footer.products') }}</h3>
            <ul class="space-y-0.5 sm:space-y-2">
              <li>
                <NuxtLink to="/products" class="inline-block py-1 text-red-400 hover:text-red-300"
                  >{{ t('footer.allBakeries') }}</NuxtLink
                >
              </li>
              <li>
                <NuxtLink
                  to="/products/cakes"
                  class="inline-block py-1 text-red-400 hover:text-red-300"
                  >{{ t('nav.cakes') }}</NuxtLink
                >
              </li>
            </ul>
          </div>

          <!-- Services -->

          <!-- Contact -->
          <div class="col-span-2 sm:col-span-1">
            <h3 class="text-base sm:text-lg font-semibold mb-2 sm:mb-4">{{ t('footer.getInTouch') }}</h3>
            <ul class="space-y-0.5 sm:space-y-2">
              <li>
                <a
                  href="mailto:bakeryhouse@gmail.com"
                  class="inline-block py-1 text-gray-300 hover:text-white break-all"
                  >bakeryhouse@gmail.com</a
                >
              </li>
              <li>
                <a href="tel:+8562055221214" class="inline-block py-1 text-gray-300 hover:text-white">+856 20 552 212 14</a>
              </li>
              <li>
                <NuxtLink
                  to="/contact-us"
                  class="inline-block py-1 text-red-400 hover:text-red-300"
                  >{{ t('aboutUs.contactUs') }}</NuxtLink
                >
              </li>
            </ul>
            <div class="mt-4">
              <h4 class="text-sm font-semibold mb-2">{{ t('footer.followUs') }}</h4>
              <div class="flex space-x-1 -ml-2">
                <!-- WhatsApp -->
                <a href="https://wa.me/8562055221214" class="text-gray-400 p-2 inline-flex" target="_blank" rel="noopener" aria-label="WhatsApp">
                  <img :src="WhatsappIcon" alt="" class="w-5 h-5">
                </a>

                <!-- TikTok -->
                <a href="https://www.tiktok.com/@bakeryhouse78" class="text-gray-400 p-2 inline-flex" target="_blank" rel="noopener" aria-label="TikTok">
                  <img :src="TikTokIcon" alt="" class="w-5 h-5">
                </a>

                <!-- Facebook: shown once FACEBOOK_URL in composables/useSocialLinks.js is set -->
                <a v-if="FACEBOOK_URL" :href="FACEBOOK_URL" class="text-gray-400 p-2 inline-flex" target="_blank" rel="noopener" aria-label="Facebook">
                  <img :src="FacebookIcon" alt="" class="w-5 h-5">
                </a>
              </div>
            </div>
          </div>

          <!-- Company Info -->
          <div class="col-span-2 sm:col-span-1">
            <h3 class="text-base sm:text-lg font-semibold mb-2 sm:mb-4">{{ t('aboutUs.bakeryHouse') }}</h3>
            <address class="text-gray-300 not-italic">
              {{ t('aboutUs.bakeryHouse') }}<br />
              Nongnieng Road, Ban Nongnieng<br />
              Saysettha District, Vientiane Capital, Laos <br />
              {{ t('footer.serviceSince') }} 10/10/2024
            </address>
          </div>
        </div>

        <!-- About Us -->
        <div class="mt-8 pt-6 sm:mt-12 sm:pt-8 border-t border-gray-700">
          <h3 class="text-base sm:text-lg font-semibold mb-2 sm:mb-4">{{ t('footer.aboutUsTitle') }}</h3>
          <p class="text-gray-300 max-w-2xl leading-relaxed">
            {{ t('footer.aboutUsDesc') }}
          </p>
          <p class="hidden sm:block text-gray-300 mt-4">
            {{ t('footer.aboutUsDesc2') }}
          </p>
        </div>

        <!-- Copyright -->
        <div class="mt-8 pt-8 border-t border-gray-700 text-center">
          <p class="text-gray-400">
            {{ t('footer.copyright').replace('2024', new Date().getFullYear()) }}
          </p>
        </div>
      </div>
    </footer>

    <!-- Scroll to Top Button -->
    <Transition name="scroll-top">
      <button
        v-show="showScrollTop"
        @click="scrollToTop"
        class="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 bg-red-800 text-white rounded-full shadow-lg hover:bg-red-900 transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-red-800 focus:ring-offset-2"
        title="Scroll to top"
        aria-label="Scroll to top"
      >
        <AppIcon name="arrow_upward" class="text-2xl" />
      </button>
    </Transition>
  </div>
</template>

<script setup>
import Logo from "@/assets/images/logo/logo-red-640.webp";
import WhatsappIcon from "@/assets/images/icons/whatsapp.png";
import TikTokIcon from "@/assets/images/icons/tik-tok.png";
import FacebookIcon from "@/assets/images/icons/facebook.png";
import { FACEBOOK_URL } from "~/composables/useSocialLinks";

const { t } = useTranslation();

// Get route safely
const route = useRoute();
const router = useRouter();

// Reactive state for navigation
const isMobileMenuOpen = ref(false);

// Helper function to check if route is active
const isRouteActive = (path) => {
  return route?.path === path;
};

// Scroll to top functionality
const showScrollTop = ref(false);

// Toggle functions
const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

// Scroll to top function
const scrollToTop = () => {
  if (import.meta.client) {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }
};

// Handle scroll events
const handleScroll = () => {
  if (import.meta.client) {
    showScrollTop.value = window.scrollY > 300;
  }
};

// Handle route changes - watch route to close menus
watch(
  () => route.path,
  () => {
    // Close mobile menu on route change
    isMobileMenuOpen.value = false;
  }
);

// Lifecycle hooks
onMounted(() => {
  if (import.meta.client) {
    window.addEventListener("scroll", handleScroll);
  }
});

onUnmounted(() => {
  if (import.meta.client) {
    window.removeEventListener("scroll", handleScroll);
  }
});
</script>

<style scoped>
.nav-link {
  @apply text-gray-700 hover:text-red-800 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200;
}

.nav-link.active {
  @apply text-red-800 font-semibold;
}

.container {
  max-width: 1200px;
}

/* Smooth transitions */
.rotate-90 {
  transform: rotate(90deg);
}

.rotate-180 {
  transform: rotate(180deg);
}

/* Scroll to top button transitions */
.scroll-top-enter-active,
.scroll-top-leave-active {
  transition: all 0.3s ease;
}

.scroll-top-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.8);
}

.scroll-top-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.8);
}

/* Fade transition for backdrop */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

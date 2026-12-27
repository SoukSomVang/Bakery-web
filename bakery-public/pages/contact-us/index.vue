<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Contact Information & Location Section -->
    <section class="py-10 md:py-16 bg-white">
      <div class="container mx-auto px-4 sm:px-6">
        <div class="grid lg:grid-cols-2 gap-10 lg:gap-12">
          <!-- Contact Information -->
          <div class="space-y-8">
            <div class="min-w-0">
              <h2 class="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 sm:mb-6">{{ t('contact.contactInformation') }}</h2>
              <p class="text-gray-600 mb-8 leading-relaxed">
                {{ t('contact.readyToServe') }}
              </p>
            </div>

            <!-- Contact Cards -->
            <div class="space-y-6">
              <!-- Phone -->
              <div class="flex items-start space-x-4 p-4 sm:p-6 bg-gray-50 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <div class="flex flex-shrink-0 items-center justify-center rounded-full bg-red-100 p-3">
                  <AppIcon name="call" class="text-2xl text-red-600" />
                </div>
                <div class="min-w-0">
                  <h3 class="text-lg font-semibold text-gray-800 mb-2">{{ t('contact.phone') }}</h3>
                  <p class="text-gray-600">+856 20 522 212 14</p>
                </div>
              </div>

              <!-- Email -->
              <div class="flex items-start space-x-4 p-4 sm:p-6 bg-gray-50 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <div class="flex flex-shrink-0 items-center justify-center rounded-full bg-red-100 p-3">
                  <AppIcon name="mail" class="text-2xl text-red-600" />
                </div>
                <div class="min-w-0">
                  <h3 class="text-lg font-semibold text-gray-800 mb-2">{{ t('contact.email') }}</h3>
                  <a href="mailto:bakeryhouse@gmail.com" class="inline-block py-2 text-gray-600 hover:text-red-700 break-all">bakeryhouse@gmail.com</a>
                </div>
              </div>

              <!-- Address -->
              <div class="flex items-start space-x-4 p-4 sm:p-6 bg-gray-50 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <div class="flex flex-shrink-0 items-center justify-center rounded-full bg-red-100 p-3">
                  <AppIcon name="location_on" class="text-2xl text-red-600" />
                </div>
                <div class="min-w-0">
                  <h3 class="text-lg font-semibold text-gray-800 mb-2">{{ t('aboutUs.bakeryHouse') }}</h3>
                  <p class="text-gray-600">Nongnieng Road, Ban Nongnieng</p>
                  <p class="text-gray-600">Saysettha District, Vientiane Capital</p>
                  <p class="text-gray-600">Laos</p>
                </div>
              </div>

              <!-- Social Media -->
              <div class="flex items-start space-x-4 p-4 sm:p-6 bg-gray-50 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <div class="flex flex-shrink-0 items-center justify-center rounded-full bg-red-100 p-3">
                  <AppIcon name="chat" class="text-2xl text-red-600" />
                </div>
                <div class="min-w-0">
                  <h3 class="text-lg font-semibold text-gray-800 mb-2">{{ t('contact.followUs') }}</h3>
                  <div class="flex space-x-2 -ml-2">
                    <a href="https://wa.me/8562055221214" class="text-red-600 hover:text-red-800 transition-colors p-2 inline-flex" target="_blank" rel="noopener" aria-label="WhatsApp">
                      <img :src="WhatsappIcon" alt="" class="w-5 h-5">
                    </a>
                    <a href="https://www.tiktok.com/@bakeryhouse78" class="text-red-600 hover:text-red-800 transition-colors p-2 inline-flex" target="_blank" rel="noopener" aria-label="TikTok">
                      <img :src="TikTokIcon" alt="" class="w-5 h-5">
                    </a>
                    <a v-if="FACEBOOK_URL" :href="FACEBOOK_URL" class="text-red-600 hover:text-red-800 transition-colors p-2 inline-flex" target="_blank" rel="noopener" aria-label="Facebook">
                      <img :src="FacebookIcon" alt="" class="w-5 h-5">
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Company Image & Location -->
          <div class="space-y-8">
            <!-- Company Image -->
            <div class="relative">
              <img 
                :src="BackgrounImage" 
                alt="Bakery House Interior" 
                class="w-full h-64 sm:h-80 lg:h-96 object-cover rounded-lg shadow-lg"
              >
              <div class="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent rounded-lg"></div>
              <div class="absolute bottom-4 left-4 text-white">
                <h3 class="text-xl font-semibold">{{ t('aboutUs.bakeryHouse') }}</h3>
                <p class="text-sm opacity-90">{{ t('contact.yourNeighborhoodBakery') }}</p>
              </div>
            </div>

            <!-- Location Details -->
            <div class="bg-gray-50 p-5 sm:p-8 rounded-lg shadow-lg">
              <h3 class="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">{{ t('contact.ourMainLocation') }}</h3>

              <div class="space-y-4">
                <!-- Address -->
                <div class="flex items-start space-x-3">
                  <div class="mt-1 flex flex-shrink-0 items-center justify-center rounded-full bg-red-100 p-2">
                    <AppIcon name="location_on" class="text-base text-red-600" />
                  </div>
                  <div>
                    <h4 class="font-semibold text-gray-800">{{ t('contact.address') }}</h4>
                    <p class="text-gray-600">Nongnieng Road, Ban Nongnieng</p>
                    <p class="text-gray-600">Saysettha District, Vientiane Capital</p>
                  </div>
                </div>

                <!-- Business Hours -->
                <!-- <div class="flex items-start space-x-3">
                  <div class="mt-1 flex flex-shrink-0 items-center justify-center rounded-full bg-red-100 p-2">
                    <AppIcon name="schedule" class="text-base text-red-600" />
                  </div>
                  <div>
                    <h4 class="font-semibold text-gray-800">Business Hours</h4>
                    <div class="text-gray-600 space-y-1">
                      <p>Monday - Friday: 6:00 AM - 8:00 PM</p>
                      <p>Saturday: 7:00 AM - 9:00 PM</p>
                      <p>Sunday: 7:00 AM - 7:00 PM</p>
                    </div>
                  </div>
                </div> -->
              </div>

              <!-- Get Directions Button -->
              <div class="pt-4">
                <a :href="LOCATION" target="_blank" rel="noopener" class="w-full min-h-[48px] bg-red-900 hover:bg-red-950 text-white px-6 py-3 rounded-md font-semibold transition-colors flex items-center justify-center space-x-2">
                  <AppIcon name="location_on" class="text-base" />
                  <span>{{ t('common.getDirections') }}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import BackgrounImage from "@/assets/images/contact-us-page.jpeg";
import WhatsappIcon from "@/assets/images/icons/whatsapp_red_color.png";
import TikTokIcon from "@/assets/images/icons/tik-tok-red-color.png";
import FacebookIcon from "@/assets/images/icons/facebook-app-red-color.png";
import { FACEBOOK_URL } from "~/composables/useSocialLinks";

const { t } = useTranslation();
const LOCATION = "https://maps.app.goo.gl/wHpTRKX8xvqQYYpd6"



// Meta tags for SEO
useHead({
  title: 'Contact Us - BakeryHouse | Get In Touch',
  meta: [
    {
      name: 'description',
      content: 'Contact BakeryHouse in Vientiane by phone, email or WhatsApp for orders, questions or feedback.'
    },
    {
      property: 'og:title',
      content: 'Contact BakeryHouse - Fresh Baked Goods & Custom Orders'
    },
    {
      property: 'og:description',
      content: 'Get in touch with BakeryHouse in Vientiane, Laos, by phone, email or WhatsApp.'
    }
  ]
})
</script>

<style scoped>
.container {
  max-width: 1200px;
}

/* Custom scrollbar for textarea */
textarea::-webkit-scrollbar {
  width: 8px;
}

textarea::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

textarea::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

textarea::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
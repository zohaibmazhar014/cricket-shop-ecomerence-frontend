// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || process.env.Backend_URL || 'http://127.0.0.1:8000/api',
    },
  },
  modules: ['@nuxtjs/tailwindcss'],
  tailwindcss: {
    // Path to the CSS file (default: '~/assets/css/tailwind.css')
    cssPath: '~/assets/css/tailwind.css',
    
    // Path to the config file (default: '~/tailwind.config.ts')
    // configPath: '~/tailwind.config.ts',
    
    // Inject the viewer component (default: false)
    viewer: true,
    
    // Enable/disable exposeConfig (default: false)
    exposeConfig: false
  },
  css: ['~/assets/scss/style.scss'],
})

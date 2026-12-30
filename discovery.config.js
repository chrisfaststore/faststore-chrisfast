
// Con `yarn dev:dominio`, login, cuenta y checkout abren en tu máquina. En
// cualquier otro caso, y siempre en producción, se usa el dominio de la cuenta.
const secureUrl =
  (process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_DEV_ORIGIN) ||
  "https://chrisfast.myvtex.com"

module.exports = {
  seo: {
  "title": "FastStore",
  "description": "A fast and performant store framework",
  "titleTemplate": "%s | FastStore",
  "author": "FastStore"
},

  // Theming
  theme: 'custom-theme',

  // Ecommerce Platform
  platform: 'vtex',

  // Platform specific configs for API
  api: {
    storeId: "chrisfast",
    workspace: 'master',
    environment: 'vtexcommercestable',
    hideUnavailableItems: true,
    incrementAddress: false,
  },

  // Default session
  session: {
    currency: {
      code: "COP",
      symbol: "$",
    },
    locale: "es-CO",
    channel: '{"salesChannel":1,"regionId":""}',
    country: "COL",
    deliveryMode: null,
    addressType: null,
    postalCode: null,
    geoCoordinates: null,
    person: null,
  },

  cart: {
    id: '',
    items: [],
    messages: [],
    shouldSplitItem: true,
  },

  // Production URLs
  // checkout, login y cuenta deben ser de la MISMA cuenta que api.storeId:
  // el carrito se crea en esa cuenta y no existe en ninguna otra.
  storeUrl: "https://chrisfast.vtex.app",
  secureSubdomain: secureUrl,
  checkoutUrl: `${secureUrl}/checkout`,
  loginUrl: `${secureUrl}/api/io/login`,
  accountUrl: `${secureUrl}/api/io/account`,

  previewRedirects: {
    home: '/',
    plp: "/tecnologia",
    search: "/s?q=Gen%C3%A9rico",
    pdp: "/televisor-lg-43-pulgadas-led-full-hd-smart-tv-43lm6370pdb-123751358/p",
  },

  // Lighthouse CI
  lighthouse: {
    server: process.env.BASE_SITE_URL || 'http://localhost:3000',
    pages: {
      home: '/',
      pdp: "/televisor-lg-43-pulgadas-led-full-hd-smart-tv-43lm6370pdb-123751358/p",
      collection: "/tecnologia",
    },
  },

  // E2E CI
  cypress: {
    pages: {
      home: '/',
      pdp: "/televisor-lg-43-pulgadas-led-full-hd-smart-tv-43lm6370pdb-123751358/p",
      collection: "/tecnologia",
      collection_filtered: "/tecnologia/?category-1=tecnologia&brand=Gen%C3%A9rico&facets=category-1%2Cbrand%27",
      search: "/s?q=Gen%C3%A9rico",
    },
    browser: 'electron',
  },

  analytics: {
    // https://developers.google.com/tag-platform/tag-manager/web#standard_web_page_installation,
    gtmContainerId: "GTM-MGTFTLXT",
  },

  experimental: {
    nodeVersion: 24,
    cypressVersion: 12,
    // Usa las redirecciones creadas en el Admin de VTEX cuando una URL no existe.
    enableRedirects: true,
  },

  vtexHeadlessCms: {
    webhookUrls: [
      "https://chrisfast.myvtex.com/cms-releases/webhook-releases",
    ],
  },
}

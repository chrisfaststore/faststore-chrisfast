# Ejemplos de FastStore v4

Un solo lugar para los ejemplos que estaban repartidos en varios repositorios.
Todos corren sobre `@faststore/cli` 4.12.2 y Node 24.

## Cómo leerlos

Empieza por `src/components/index.tsx`: es el registro que conecta el nombre de
una sección en el CMS con su componente. Luego sigue el orden de la tabla.

| Nivel | Qué aprendes | Dónde | Nombre en el CMS | Página para verlo |
|---|---|---|---|---|
| 1 | Sección nueva mínima | `sections/CallToAction` | `CallToAction` | agrégala en el CMS |
| 1 | Sección con estado | `sections/OurStores` | `OurStores` | agrégala en el CMS |
| 1 | Componer `@faststore/ui` | `sections/ImageHero` | `ImageHero`, `coolbox`, `TD` | `/`, `/lunes18` |
| 1 | Texto enriquecido | `sections/RichTextBlock` | `RichText` | agrégala en el CMS |
| 1 | Panel lateral | `sections/InfoSlideOver` | `AwesomeButton` | agrégala en el CMS |
| 1 | Leer el producto de la página | `sections/WarrantyBanner` | `WarrantyBanner` | agrégala en la página de producto |
| 2 | Extender una sección nativa (slot) | `sections/CustomProductDetails` | `ProductDetails`, `NewProductDetailsCustom` | cualquier producto |
| 2 | Vitrina nativa con tarjeta propia | `sections/CustomProductShelf` | `ProductShelfChris` | `/reto4` |
| 2 | Reutilizar secciones nativas dentro de una propia | `sections/ProductRecommendations` | `ProductRecommendations` | agrégala en la página de producto |
| 2 | Agregar una pieza al encabezado nativo | `sections/NavbarWithLocation` | `Navbar` | todas las páginas |
| 2 | Extender solo estilos | `sections/CustomNavbar` | `NewNavBar` | inactiva, ver archivo |
| 2 | Contenido según ubicación | `sections/RegionalCarousel` | `agenciaTD` | `/` |
| 2 | Cambiar política comercial | `sections/SalesChannelSwitcher` | `SalesChannelSwitcher` | agrégala en el CMS |
| 3 | Extender un tipo de VTEX | `graphql/vtex` + `fragments` | — | cualquier producto |
| 3 | Extender un tipo anidado: promociones por medio de pago | `graphql/vtex/resolvers/teasers.ts` + `ui/BankPromotions` | — | un producto con una promoción de ese tipo |
| 3 | API de terceros, desde el navegador | `graphql/thirdParty` + `sections/FakeStoreProducts` | `queryExample`, `BootcampPartners` | `/queryexample`, `/bootcamppartners` |
| 3 | API de terceros, desde el servidor | `dynamicContent` + `sections/ProductHero` | `ProductHero` | `/my-landing-page` |
| 3 | REST interno (Master Data) y externo (TRM) | `graphql/vtex` + `graphql/thirdParty` + `sections/RestExamples` | `RestExamples` | `/servicios-rest` |
| 4 | Dirección → región → precio → carrito | `ui/AddressLocation`, `sections/GeolocationModal` | `RegionModalChris` | `/region` |

## ¿Extender o crear?

1. ¿Existe una sección nativa parecida? Extiéndela con `getOverriddenSection`.
2. ¿Solo cambia el estilo? Pasa `className`.
3. ¿Cambia una pieza? Reemplaza ese slot y **pasa las props que recibes**.
4. ¿No hay nada parecido? Crea la sección y su esquema en `cms/faststore/sections.json`.

## Recomendaciones en la página de producto

| | Manual | Cross selling nativo |
|---|---|---|
| Quién elige los productos | El negocio, con una colección | VTEX |
| Qué hay que mantener | La colección | Nada |
| Cuándo usarla | Campañas, márgenes, productos nuevos | Por defecto |

`ProductRecommendations` muestra las dos para compararlas. El ID sale de
Catálogo > Colecciones. No le pases `inView` a la vitrina: FastStore lo calcula, y
al pasarlo se pierde la carga diferida.

## Promociones por medio de pago

El precio del producto no incluye un "10% con el banco X": VTEX lo entrega aparte,
en `teasers`. `resolvers/teasers.ts` lo agrega a la oferta, los fragmentos lo piden
y `BankPromotions` lo muestra sobre el botón de compra. Si no hay promociones, no
muestra nada. El nombre que ve el comprador es el de la promoción en el Admin:
escríbelo pensando en él.

## Redirecciones

`experimental.enableRedirects` en `discovery.config.js` hace que FastStore consulte
las redirecciones creadas en VTEX antes de responder 404.

## Temas

`midnight` y `soft-blue` están en `src/themes`. Se activan con `theme` en
`discovery.config.js`.

## Regionalización con sellers white label

El botón **Mi dirección [Lat,Lon]** del encabezado: el comprador escribe su dirección una vez, ve
el precio de la tienda que lo atiende y llega al checkout sin volver a escribirla.
`/region` usa el mismo componente desde el CMS.

1. **Ciudad → código.** En Colombia el código postal de VTEX es el código DANE del
   municipio: Medellín es `05001`. Se busca en la lista oficial de `datos.gov.co`. El
   código postal de Google (6 dígitos) no sirve: VTEX no lo reconoce.
2. **Dirección → punto.** Google devuelve latitud y longitud. Si solo encontró la
   ciudad, o el punto quedó en otra, se avisa en vez de guardar un dato malo.
3. **Dirección completa al carrito.** Se escribe en `shippingData` del orderForm con
   el mismo código y las mismas coordenadas que tendrá la sesión.
4. **Sesión.** Se guardan juntos `city`, `postalCode` y `geoCoordinates`. FastStore
   calcula la región (`regionId`) y vuelve a pedir precios. No se llama nada más.

Archivos: `ui/AddressLocation` (la lógica), `sections/NavbarWithLocation` (el encabezado),
`graphql/vtex/resolvers/location.ts` y
`graphql/vtex/services`. Es una mutation para que la dirección no quede en la URL.

### ¿Código postal o latitud y longitud?

| | Solo código postal | Latitud y longitud |
|---|---|---|
| Qué escribe el comprador | Su código postal | Su dirección completa |
| Qué haces en FastStore | Nada: ya viene listo | Un desarrollo propio y un proveedor de mapas, como Google |
| Cobertura de cada seller | Rangos de códigos postales | Polígonos: dividen una misma ciudad |
| Se mantiene en el checkout | Código, seller y precio | Dirección completa, seller y precio |
| Qué falta escribir ahí | Departamento, ciudad, dirección y quién recibe | Nada, si ya puso quién recibe |

La ventana nativa de FastStore solo pide código postal y borra las coordenadas. La
sesión, el cálculo de región y el carrito sí las aceptan, y los polígonos son nativos de
VTEX. Lo propio es convertir la dirección en un punto y guardarla completa.

En Colombia el código sale del departamento y la ciudad: con la opción nativa, si el
comprador elige otra ciudad en el checkout, cambian la cobertura y el precio.

**El precio cambia sin recargar la página, y eso es nativo.** `useProductQuery` usa SWR y
su clave incluye el canal de la sesión, que lleva la región. Al cambiar la región,
FastStore pide de nuevo solo los datos del producto.

### Resultado medido

Pasta (SKU 21991) en `chrisfast`, 30 de diciembre de 2026. Región, búsqueda y carrito
dieron lo mismo:

| Punto | Seller | Precio |
|---|---|---|
| Bogotá, dentro de `region-parque93` | `chrismkpwl01` | $3.000 |
| Bogotá, fuera | ninguno | no disponible |
| La Estrella, dentro de `region-laestrella` | `chrismkpwl02` | $1.500 |
| La Estrella, fuera | ninguno | no disponible |

- **VTEX suma las dos coberturas**, código y polígono. Un punto en Bogotá con el código
  de Medellín devolvió los dos sellers. Por eso los tres datos se cambian juntos.
- Sin `city` en la sesión, FastStore reemplaza las coordenadas de Google por las del
  código postal, que son el centro de la ciudad.
- FastStore por sí solo lleva al carrito código y coordenadas, sin calle ni ciudad. Por
  eso el paso 3 es nuestro. Si los datos coinciden con la sesión, no lo sobrescribe.
- Con Google real, en Bogotá y La Estrella, la dirección, el seller y el precio llegaron
  iguales hasta el pago.

### Qué debe tener cada white label

1. Precio propio, sin heredar el de la cuenta principal, e inventario.
2. Un polígono que **no se cruce** con el de otro seller.
3. Una política de envío cuya tarifa use el polígono, con los códigos postales en `0`,
   unida al muelle.
4. Volver a guardar esa política después de crear el polígono: sin eso no respondió.
5. En la cuenta principal, `isBetterScope` activo para el seller.

VTEX guarda en caché la respuesta de cada dirección. Tras un cambio, espera unos
minutos y prueba con una dirección que no hayas consultado antes.

### Clave de Google

Necesita `GOOGLE_MAPS_API_KEY` en el servidor. En local:

```bash
# .env.local (git lo ignora)
GOOGLE_MAPS_API_KEY=tu_clave
```

En producción, FastStore WebOps > Settings > Variables and secrets: tipo `secret`,
con el mismo nombre. Espera 5 minutos y haz un despliegue para que la tome. No la pongas en
`vtex.env`: ese archivo está en el repositorio, que es público.

La clave la usa el servidor, no el navegador. Por eso **no puede tener restricción
de sitios web**: Google la rechaza con `REQUEST_DENIED`. Crea una clave aparte, sin
restricción de aplicación, limitada a Geocoding API y con una cuota diaria baja.

## GraphQL y REST: se usan los dos

El navegador siempre habla GraphQL con FastStore. El resolver, en el servidor,
es el que llama la API REST. `RestExamples` muestra los dos casos:

| | Interno: Master Data `CL` | Externo: TRM |
|---|---|---|
| Resolver | `graphql/vtex/resolvers/masterdata.ts` | `graphql/thirdParty/resolvers/trm.ts` |
| Dominio | el de tu cuenta VTEX | `datos.gov.co` |
| Credenciales | App Key y App Token | ninguna |
| Datos | personales: solo del comprador en sesión | públicos |

Para verlo en local, crea `.env.local` en la raíz (ya está en `.gitignore`):

```bash
FS_DISCOVERY_APP_KEY=tu_app_key
FS_DISCOVERY_APP_TOKEN=tu_app_token
DEMO_CL_EMAIL=tu_correo_en_CL
```

Y arranca cargándolo:

```bash
set -a; source .env.local; set +a
yarn dev
```

`DEMO_CL_EMAIL` solo funciona con `yarn dev`, porque la cookie de sesión de VTEX
no llega a `localhost`. En producción se usa la sesión real, y solo si la tienda
y el login comparten dominio.

## Login, "Mi cuenta" y checkout: un solo dominio

El navegador solo envía una cookie al dominio que la creó. Si el login vive en
otro dominio, la tienda no se entera de la sesión y no hay camino de vuelta.

| Dónde | ¿Llega la sesión? | ¿Vuelves a la tienda? |
|---|---|---|
| `yarn dev` | no | no: te deja en `myvtex.com` |
| `yarn dev:dominio` | sí | sí, todo queda en tu máquina |
| `{cuenta}.vtex.app` | no | no |
| dominio propio | sí | sí |

### En local

```bash
vtex login chrisfast   # una vez al día: myvtex.com pide sesión de Admin
yarn dev:dominio
```

Abre `http://chrisfast.vtexlocal.com.br:3000` (si entras por `localhost:3000`, te
lleva ahí). Es tu misma máquina con otro nombre: VTEX rechaza el inicio de sesión
desde `localhost` con "The host and returnUrl accounts do not match", porque el
dominio debe incluir la cuenta. Si tu red no lo resuelve, el comando te dice qué
agregar en `/etc/hosts`.

No hace falta copiar cookies ni cargar `.env.local` a mano.
`scripts/dev-dominio.mjs` envía a VTEX las rutas de login, cuenta, checkout y
APIs, y el resto a FastStore, como hace la red de VTEX en producción.
Usa datos reales de la cuenta: una compra crea un pedido de verdad.

### "Mi cuenta" y "Compra finalizada" necesitan una app de VTEX IO

FastStore no las trae: son páginas de VTEX IO. VTEX indica instalar el tema
[`faststore-vtex-integrations`](https://github.com/vtex/faststore-vtex-integrations),
que incluye login, cuenta y compra finalizada. Vive fuera de este repositorio y se
prueba en un workspace antes de publicarlo:

```bash
vtex edition get       # debe ser vtex.edition-store@5.x
cd ~ && npx degit vtex/faststore-vtex-integrations chrisfast-store-theme
cd chrisfast-store-theme   # en manifest.json: "vendor": "chrisfast"
vtex use micuenta && vtex link
```

Para publicarlo: `vtex publish`, `vtex use prodcuenta --production`,
`vtex install chrisfast.store-theme@2.3.0`, `vtex deploy chrisfast.store-theme@2.3.0`
(7 minutos después de publicar) y `vtex workspace promote`.

En `store/blocks/header.jsonc`, el `href` del logo debe llevar a tu tienda: es el
camino de vuelta desde esas páginas. [Guía de VTEX](https://developers.vtex.com/docs/guides/faststore/go-live-4-integrating-the-vtex-order-placed-and-my-account).

### "Compra finalizada" (Order Placed)

El mismo tema la incluye, en `store/blocks/order-placed.jsonc`: ahí se cambian los
bloques y su orden. Después de instalarlo:

1. Haz un pedido de prueba. Debe abrir `/checkout/orderPlaced` con el logo del tema.
2. Si abre la página antigua, ve a Admin > Store Settings > Storefront > Checkout,
   entra al sitio de tu tienda, pestaña Code, archivo
   `checkout-confirmation-custom.js`, y agrega:

   ```js
   const og = new URLSearchParams(location.search).get('og')
   window.location.assign(
     `${window.location.origin}/api/io${window.location.pathname}?og=${og}`
   )
   ```

   La guía de VTEX lo incluye como paso normal y advierte que no da soporte a
   scripts propios en el checkout: al guardar, queda activo para todos.
3. En esa misma pestaña, en Template, edita `checkout-header` y `checkout-footer`
   para que el logo y los enlaces lleven a tu tienda.

**Enlaces de vuelta a la tienda, sin direcciones quemadas**

El código del checkout está en [`docs/checkout`](checkout): se copia de ahí al
Admin, y sirve igual en local, en la demo y en una tienda con dominio propio.

| Dónde | Qué enlace lleva | Qué cambia al salir a producción |
|---|---|---|
| `checkout-header` y `checkout-footer` | `/` | nada |
| `checkout6-custom.js` | en `{cuenta}.myvtex.com` deduce `{cuenta}.vtex.app`; en otro dominio no hace nada | nada |
| Logo del tema, `store/blocks/header.jsonc` | la dirección completa | la dirección, y publicar otra versión |
| `discovery.config.js` | la dirección completa | las cinco URL |

El logo del tema no puede ser `/` mientras Mi cuenta viva en `{cuenta}.myvtex.com`:
ahí `/` no es FastStore, y al comprador le sale el login del Admin. Además, VTEX IO
le antepone `/api/io`. Por eso lleva la dirección completa. En local no hay que
cambiar nada: `yarn dev:dominio` convierte ese enlace en local.

[Guía del checkout](https://developers.vtex.com/docs/guides/faststore/go-live-3-integrating-the-vtex-checkout)
y [bloques de Order Placed](https://developers.vtex.com/docs/guides/vtex-order-placed).

### Si algo falla

| Si ves | Causa | Qué hacer |
|---|---|---|
| `The host and returnUrl accounts do not match` | entraste por `localhost` | usa `yarn dev:dominio` y su dirección |
| El checkout no carga, o `ERR_SSL_PROTOCOL_ERROR` al volver | el checkout obliga a usar `https` | usa `yarn dev:dominio`, que lo evita |
| El login del Admin en vez del de comprador | `myvtex.com` pide sesión de Admin | `vtex login chrisfast` y arranca de nuevo |
| "Mi cuenta" en blanco solo en local | VTEX IO pide los datos sin el puerto `:3000` | usa `yarn dev:dominio`, que lo corrige |
| "Mi cuenta" en blanco también en `myvtex.com` | falta el tema de VTEX IO | sección anterior |
| Tu OAuth falla y Google no | el proveedor no autoriza el retorno | agrega `https://vtexid.vtex.com.br/VtexIdAuthSiteKnockout/ReceiveAuthorizationCode.ashx` |

La terminal muestra como `[dominio] 4xx` cada llamada de VTEX que falla.

### En producción

1. DNS: `CNAME` de `www.mitienda.com` a `www.mitienda.com.cdn.vtex.com`.
2. Admin > Account settings > Account > Stores: agrega `www.mitienda.com` y
   `mitienda.com` en Hosts.
3. Ticket a VTEX Support: pide *single-domain setup* con la cuenta y la versión
   de FastStore. Si es una salida nueva, pide también el *CDN workflow*.
4. Con la confirmación, en `discovery.config.js` pon el mismo dominio en
   `storeUrl`, `secureSubdomain`, `checkoutUrl`, `loginUrl` y `accountUrl`.
5. FastStore WebOps > Settings: agrega el dominio y espera el despliegue.
6. Ticket a VTEX Support: pide la migración del dominio.
7. En incógnito, abre `www.mitienda.com/checkout`: no debe cambiar de dominio.

Fuentes: [dominio único](https://developers.vtex.com/updates/release-notes/2025-11-14-faststore-single-domain-configuration)
y [configuración del DNS](https://developers.vtex.com/docs/guides/faststore/go-live-1-configuring-external-dns).

## Checkout

`checkoutUrl`, `loginUrl` y `accountUrl` deben ser de la misma cuenta que
`api.storeId`. El carrito se crea en esa cuenta y no existe en las demás.

## Qué no se trajo, y por qué

| Ejemplo anterior | Motivo |
|---|---|
| Mutaciones `submitSession` y `submitAttachmentShipping` | Pedían un `orderForm` nuevo desde el servidor: modificaban un carrito vacío, no el del comprador. FastStore ya lo resuelve con la sesión. |
| Mutación de carrito de `BootcampFaststore` | Tenía `orderNumber`, SKU y seller fijos. La reemplaza `useBuyButton`. |
| Resolver de ciudades | Dependía de un endpoint temporal de Pipedream. |
| Prueba de Cypress del modal | Incluía una clave de Google en el código y no abría la página que decía probar. |
| `faststore-sitemap-proxy` | Es una app de VTEX IO: se instala en la cuenta, no se compila dentro de FastStore. |
| `bankInstallments` de `christore` | Entraba con App Key y Token a una app de VTEX IO de otra cuenta. Las cuotas ya vienen en `availableInstallments`, sin otra petición. |
| `FlixMedia` de `christore` | Tenía fijos el distribuidor y el producto de otra tienda. El contenido de Flixmedia requiere un contrato y un código propios. |
| Botón "Ver más productos" de `christore` | Estaba desactivado y cambiaba la URL a mano: al volver atrás se perdía la página. |
| `robots.txt` de `christore` | `Disallow: /s` bloquea toda ruta que empiece por `s`, como `/servicios-rest`. Para la búsqueda se usa `Disallow: /s?`. |
| `PDPTitleWithImage` y `ExampleSection` de `christore` | Enseñan lo mismo que `CustomProductDetails` e `ImageHero`. |

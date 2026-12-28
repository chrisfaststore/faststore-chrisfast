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
| 2 | Extender una sección nativa (slot) | `sections/CustomProductDetails` | `ProductDetails`, `NewProductDetailsCustom` | cualquier producto |
| 2 | Vitrina nativa con tarjeta propia | `sections/CustomProductShelf` | `ProductShelfChris` | `/reto4` |
| 2 | Extender solo estilos | `sections/CustomNavbar` | `NewNavBar` | inactiva, ver archivo |
| 2 | Contenido según ubicación | `sections/RegionalCarousel` | `agenciaTD` | `/` |
| 2 | Cambiar política comercial | `sections/SalesChannelSwitcher` | `SalesChannelSwitcher` | agrégala en el CMS |
| 3 | Extender un tipo de VTEX | `graphql/vtex` + `fragments` | — | cualquier producto |
| 3 | API de terceros, desde el navegador | `graphql/thirdParty` + `sections/FakeStoreProducts` | `queryExample`, `BootcampPartners` | `/queryexample`, `/bootcamppartners` |
| 3 | API de terceros, desde el servidor | `dynamicContent` + `sections/ProductHero` | `ProductHero` | `/my-landing-page` |
| 3 | REST interno (Master Data) y externo (TRM) | `graphql/vtex` + `graphql/thirdParty` + `sections/RestExamples` | `RestExamples` | `/servicios-rest` |
| 4 | Formulario → API → sesión | `sections/GeolocationModal` | `RegionModalChris` | `/region` |

## ¿Extender o crear?

1. ¿Existe una sección nativa parecida? Extiéndela con `getOverriddenSection`.
2. ¿Solo cambia el estilo? Pasa `className`.
3. ¿Cambia una pieza? Reemplaza ese slot y **pasa las props que recibes**.
4. ¿No hay nada parecido? Crea la sección y su esquema en `cms/faststore/sections.json`.

## Temas

`midnight` y `soft-blue` están en `src/themes`. Se activan con `theme` en
`discovery.config.js`.

## Geolocalización

Necesita `GOOGLE_MAPS_API_KEY` en el servidor. En local:

```bash
GOOGLE_MAPS_API_KEY=tu_clave yarn dev
```

En producción, como secreto en FastStore WebOps > Settings. No la pongas en
`vtex.env`: ese archivo está en el repositorio, que es público.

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

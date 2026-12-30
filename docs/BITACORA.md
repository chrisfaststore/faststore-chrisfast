# Bitácora de FastStore

Qué se hizo en este proyecto, por qué, y cómo repetirlo. Los ejemplos de código
están explicados en [EJEMPLOS.md](EJEMPLOS.md).

## Dónde vive cada cosa

| Parte de la tienda | Quién la hace | Dónde se cambia |
|---|---|---|
| Home, categoría, producto, landings | FastStore | este repositorio y Headless CMS |
| Carrito y pago | Checkout de VTEX | Admin > Store Settings > Storefront > Checkout |
| Login, Mi cuenta, Compra finalizada | VTEX IO | tema `chrisfast.store-theme`, en su propio proyecto |
| Despliegue y claves | FastStore WebOps | Admin > Storefront > FastStore WebOps |

## Qué se hizo y por qué

| Fecha | Cambio | Decisión | Commit |
|---|---|---|---|
| 2026-12-23 | FastStore de v3 a v4 | `faststore.config.js` pasó a llamarse `discovery.config.js`; Node 24 | `3c9e76d` |
| 2026-12-23 | Ejemplos de cinco proyectos en uno | un solo lugar para aprender; se extiende lo nativo antes de crear | `954fd2b` |
| 23 al 28 dic | Contenido del CMS y sitio de checkout propios | todo corre en la cuenta `chrisfast`, sin depender de otra | Admin |
| 2026-12-28 | Cuotas sin interés en el producto | se extendió el botón de compra nativo, sin rehacer la página | `9e749fd` |
| 2026-12-28 | Panel con todos los medios de pago | botón `+` para no llenar la página; el interés se rotula mensual | `a596092`, `2e934b8` |
| 2026-12-28 | REST interno (Master Data) y externo (TRM) | el correo sale de la sesión, nunca del navegador | `33637b7` |
| 2026-12-29 | Un solo dominio en local: `yarn dev:dominio` | `localhost` no recibe la sesión de VTEX | `4d8de48` |
| 2026-12-29 | Mi cuenta y Compra finalizada | tema `faststore-vtex-integrations` 2.3.0, publicado en `master` | VTEX IO |
| 2026-12-29 | Mi cuenta en blanco en local | VTEX IO pide sus datos sin el puerto; el script lo agrega | `cbb5e94` |
| 2026-12-30 | Ejemplos rescatados de `christore` | recomendaciones, garantía, promociones por medio de pago y redirecciones; lo repetido quedó fuera | `b90997f` |

## Qué comando uso

| Quiero | Comando |
|---|---|
| Trabajar en secciones, estilos o datos | `yarn dev` |
| Probar login, Mi cuenta o checkout | `vtex login chrisfast` y `yarn dev:dominio` |
| Subir un esquema nuevo al CMS | `yarn cms-sync` |
| Probar como en producción | `rm -rf .next .faststore && yarn build && yarn start` |
| Cambiar login, Mi cuenta o Compra finalizada | `vtex link`, en el proyecto del tema |

Siempre con Node 24 (`nvm use 24`). Con otra versión aparece `ERR_REQUIRE_ESM`.

## Dónde van las claves

- **En tu máquina:** `.env.local`. Git lo ignora.
- **En la tienda publicada:** WebOps > Settings, con tipo `secret`. Después,
  espera unos minutos y haz Redeploy.
- **Nunca:** en el código, en `vtex.env` (este repositorio es público) ni en una
  variable que empiece por `NEXT_PUBLIC_`, porque llega al navegador.
- La App Key se crea en Account settings > API Keys, con un rol de solo lectura:
  `READONLY_USER_CRM` (Master Data) y `READONLY_USER_DS` (Dynamic Storage).

## Lo que aprendimos

1. **El carrito y la sesión son de una cuenta.** `storeId`, `checkoutUrl`,
   `loginUrl` y `accountUrl` deben ser de la misma, o el carrito llega vacío.
2. **`cms-sync` sube esquemas, no contenido.** El contenido se crea y se publica
   en el Admin.
3. **El nombre de una sección debe ser igual** en `sections.json` y en
   `src/components/index.tsx`.
4. **Al reemplazar una pieza nativa, pasa todas las props.** Sin ellas se ve bien
   pero no agrega al carrito.
5. **`yarn dev` es más estricto que producción.** `Error serializing .settings`
   es contenido viejo: ábrelo en el CMS, guarda y publica.
6. **Una sesión no cruza dominios.** Por eso en `{cuenta}.vtex.app` se ve
   "Inicia sesión" aunque hayas entrado en `myvtex.com`.
7. **Un mensaje de error debe distinguir la causa.** "Sin sesión" y "sin registro
   en Master Data" son casos distintos.
8. **`vtex deploy` se puede correr 7 minutos después de `vtex publish`.**
9. **Los enlaces del checkout van como `/`.** Un script los corrige solo cuando
   el checkout está en `myvtex.com`. El logo del tema de VTEX IO es la excepción:
   necesita la dirección completa.
10. **No aceptes PR antiguos de Dependabot** que bajen `@faststore` a la versión 3.
11. **Borra las subcuentas de a una.** El Admin dice "deleted" al instante, pero
    tarda unos 2 minutos en aplicarlo. Si borras otra antes, la anterior vuelve a
    aparecer. Recarga la lista y confirma antes de seguir.
12. **Las claves borradas siguen en el historial de git.** Si un `.env` se subió una
    vez, aunque sea a otra rama, la clave se desactiva en VTEX: borrar el archivo
    no alcanza.
13. **Después del login, VTEX vuelve a `/` de su dominio.** En `myvtex.com` esa
    página está vacía. `loginUrl` lleva `returnUrl` a Mi cuenta; con dominio propio
    se quita, porque `/` ya es la tienda.
14. **Ciudad, código postal y coordenadas se cambian juntos.** VTEX suma la cobertura
    del código y la del punto: si no coinciden, responde el seller equivocado. La calle
    hay que llevarla al carrito: FastStore no lo hace solo (ver
    [regionalización](EJEMPLOS.md#regionalización-con-sellers-white-label)).
15. **Después de crear un polígono, vuelve a guardar la política de envío** y espera unos
    minutos: VTEX guarda en caché la respuesta de cada dirección.

## Lista para la próxima tienda

- [ ] Node 24 y FastStore v4
- [ ] `storeId` y las cinco URL de la misma cuenta en `discovery.config.js`
- [ ] Un sitio de checkout asociado a la tienda
- [ ] `yarn cms-sync`, y contenido publicado en el CMS
- [ ] Tema de VTEX IO instalado, con el logo apuntando a la tienda
- [ ] Logo y enlaces del checkout apuntando a la tienda
- [ ] Claves en `.env.local` y en WebOps
- [ ] Dominio propio, DNS y tickets a VTEX (ver [un solo dominio](EJEMPLOS.md#en-producción))
- [ ] Al cambiar de dominio, solo dos sitios: `discovery.config.js` (URL y `returnUrl`) y el logo del tema
- [ ] Un pedido de prueba, desde el producto hasta Compra finalizada

## Pendiente en esta tienda

- [x] Logo y enlaces del checkout.
- [x] Pasar al Admin la versión dinámica de esos tres archivos: `docs/checkout`.
- [x] Publicar el tema 2.3.1, que cambia el logo de BaseStore por el de la tienda.
- [ ] Guardar el tema `chrisfast.store-theme` en su propio repositorio.
- [x] Confirmar Compra finalizada con un pedido hecho desde la tienda publicada.
- [x] Correr `yarn cms-sync` y agregar `WarrantyBanner` y `ProductRecommendations` a la
      página de producto.
- [ ] Revisar las alertas de seguridad de las dependencias en GitHub.
- [ ] Un solo dominio en producción: requiere un dominio propio.
- [x] Separar las zonas por polígono: `region-parque93` en `chrismkpwl01` y
      `region-laestrella` en `chrismkpwl02`. Los dos siguen cubriendo `05001` (Medellín).
- [ ] Probar Delivery Promise, después de lo anterior.

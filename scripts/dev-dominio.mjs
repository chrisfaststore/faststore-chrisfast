/**
 * `yarn dev:dominio`: un solo dominio también en local.
 *
 * En producción, la red de VTEX atiende el login, "Mi cuenta" y el checkout
 * bajo el mismo dominio de la tienda. `yarn dev` no lo hace: te manda a
 * myvtex.com, y ahí la sesión no vuelve a localhost.
 *
 *   navegador → {cuenta}.vtexlocal.com.br:3000 (tu máquina)
 *                 ├─ rutas de VTEX → {cuenta}.myvtex.com
 *                 └─ todo lo demás → FastStore (puerto 3001)
 *
 * No se usa `localhost` porque VTEX lo rechaza al iniciar sesión: "The host and
 * returnUrl accounts do not match". El dominio debe incluir la cuenta.
 *
 * Es solo para desarrollo: no se compila ni se despliega.
 */
import { execFileSync, spawn } from 'node:child_process'
import { lookup } from 'node:dns/promises'
import { existsSync } from 'node:fs'
import http from 'node:http'
import https from 'node:https'
import { createRequire } from 'node:module'
import net from 'node:net'

const PORT = 3000
const NEXT_PORT = 3001
const LOCALHOST = `localhost:${PORT}`

if (existsSync('.env.local')) process.loadEnvFile('.env.local')

const { api, storeUrl } = createRequire(import.meta.url)(
  '../discovery.config.js'
)
const VTEX_HOST = `${api.storeId}.myvtex.com`
const VTEX_ORIGIN = `https://${VTEX_HOST}`
const LOCAL_DOMAIN = `${api.storeId}.vtexlocal.com.br`
const HOST = `${LOCAL_DOMAIN}:${PORT}`
const ORIGIN = `http://${HOST}`

// De /api, solo estas rutas son de FastStore; las demás son APIs de VTEX.
const FASTSTORE_API = /^\/api\/(graphql|fs|health|preview)(\/|$)/
const VTEX_ROUTES = /^\/(api|checkout|account|_secure|_v|files|arquivos)(\/|$)/

const isVtexRoute = (path) =>
  VTEX_ROUTES.test(path) && !FASTSTORE_API.test(path)

/**
 * {cuenta}.myvtex.com pide sesión de Admin antes de mostrar el login de
 * comprador o "Mi cuenta". Se toma del VTEX CLI y nunca llega al navegador.
 */
function getAdminToken() {
  try {
    const token = execFileSync('vtex', ['local', 'token'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 15000,
    }).trim()
    const { exp } = JSON.parse(
      Buffer.from(token.split('.')[1], 'base64url').toString()
    )

    return exp * 1000 > Date.now() ? token : null
  } catch {
    return null
  }
}

/** La cookie viene atada al dominio de VTEX: aquí queda en el dominio local. */
const toLocalCookie = (cookie) =>
  cookie
    .replace(/;\s*domain=[^;]*/i, '')
    .replace(/;\s*secure(?=;|$)/i, '')
    .replace(/;\s*samesite=none/i, '; SameSite=Lax')

/**
 * El camino de vuelta. Un enlace a la tienda publicada o a myvtex.com pasa a
 * ser local al acercarse: así también sirve abrirlo en otra pestaña. El clic
 * fuerza una carga completa, porque las páginas de VTEX navegan sin recargar e
 * intentarían abrir el home de myvtex.com dentro de la misma página.
 */
const BACK_TO_STORE = `<script>
(() => {
  const toLocal = (event) => {
    const link = event.target.closest?.('a[href]')
    if (!link) return
    const url = new URL(link.href, location.href)
    const isStore = ['${LOCAL_DOMAIN}', '${new URL(storeUrl).hostname}', '${VTEX_HOST}'].includes(url.hostname)
    if (!isStore) return
    if (url.origin === location.origin && ${VTEX_ROUTES}.test(url.pathname)) return
    const path = url.pathname + url.search + url.hash
    if (url.origin !== location.origin) link.href = location.origin + path
    return { link, path }
  }
  for (const name of ['mouseover', 'focusin', 'touchstart']) {
    addEventListener(name, toLocal, { capture: true, passive: true })
  }
  addEventListener('click', (event) => {
    const store = toLocal(event)
    if (!store || event.metaKey || event.ctrlKey || store.link.target === '_blank') return
    event.preventDefault()
    event.stopImmediatePropagation()
    location.assign(store.path)
  }, true)
})()
</script>`

/**
 * VTEX IO pide sus datos al dominio sin el puerto, porque en producción no hay.
 * Aquí le agrega el puerto; sin esto, "Mi cuenta" sale en blanco.
 */
const KEEP_PORT = `<script>
(() => {
  const withPort = (value) => {
    const url = new URL(value, location.href)
    return url.hostname === location.hostname && url.port !== location.port
      ? location.origin + url.pathname + url.search + url.hash
      : value
  }
  const { fetch } = window
  window.fetch = async (input, init) => {
    if (!(input instanceof Request)) return fetch(withPort(input), init)
    const url = withPort(input.url)
    if (url === input.url) return fetch(input, init)
    const { method, headers, credentials, signal } = input
    const body = /^(GET|HEAD)$/.test(method) ? undefined : await input.blob()
    return fetch(url, { method, headers, credentials, signal, body, ...init })
  }
  const { open } = XMLHttpRequest.prototype
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    return open.call(this, method, withPort(url), ...rest)
  }
})()
</script>`

function proxyToVtex(req, res, adminToken) {
  const headers = { ...req.headers, host: VTEX_HOST }

  // Sin comprimir, para poder reescribir los enlaces del HTML.
  headers['accept-encoding'] = 'identity'
  if (headers.origin) headers.origin = VTEX_ORIGIN
  if (headers.referer) {
    headers.referer = headers.referer.replace(ORIGIN, VTEX_ORIGIN)
  }

  const cookies = headers.cookie ?? ''
  // Solo al abrir páginas que la piden. El checkout es público, y las llamadas a
  // las APIs van como comprador.
  const needsAdmin =
    req.method === 'GET' &&
    headers.accept?.includes('text/html') &&
    !/^\/(checkout\/?(\?|$)|api\/vtexid\/)/.test(req.url)

  if (adminToken && needsAdmin && !/VtexIdclientAutCookie=/.test(cookies)) {
    headers.cookie = [cookies, `VtexIdclientAutCookie=${adminToken}`]
      .filter(Boolean)
      .join('; ')
  }

  const upstream = https.request(
    { host: VTEX_HOST, path: req.url, method: req.method, headers },
    (response) => {
      const out = { ...response.headers }

      if (out['set-cookie']) {
        out['set-cookie'] = out['set-cookie'].map(toLocalCookie)
      }
      if (out.location) {
        out.location = out.location.replace(VTEX_ORIGIN, ORIGIN)
      }
      // El checkout pide pasar todo a https (upgrade-insecure-requests), y aquí
      // no hay https: el carrito no cargaría y volver a la tienda daría error.
      delete out['content-security-policy']
      delete out['content-security-policy-report-only']
      delete out['strict-transport-security']

      if (response.statusCode >= 400) {
        const [path] = req.url.split('?')

        console.warn(`[dominio] ${response.statusCode} ${req.method} ${path}`)
      }

      if (!out['content-type']?.includes('text/html')) {
        res.writeHead(response.statusCode, out)
        response.pipe(res)

        return
      }

      const chunks = []

      response.on('data', (chunk) => chunks.push(chunk))
      response.on('end', () => {
        delete out['content-length']
        delete out['transfer-encoding']
        res.writeHead(response.statusCode, out)
        res.end(
          Buffer.concat(chunks)
            .toString()
            .replaceAll(VTEX_ORIGIN, ORIGIN)
            .replace(/<head[^>]*>/i, (head) => head + KEEP_PORT + BACK_TO_STORE)
        )
      })
    }
  )

  upstream.on('error', (error) => sendError(res, `VTEX: ${error.message}`))
  req.pipe(upstream)
}

/** FastStore y Next ya saben tratar a `localhost` como desarrollo. */
function asLocalhost(headers) {
  const out = { ...headers, host: LOCALHOST }

  for (const name of ['origin', 'referer']) {
    out[name] &&= out[name].replace(ORIGIN, `http://${LOCALHOST}`)
  }

  return out
}

function proxyToFastStore(req, res) {
  const upstream = http.request(
    {
      host: 'localhost',
      port: NEXT_PORT,
      path: req.url,
      method: req.method,
      headers: asLocalhost(req.headers),
    },
    (response) => {
      const out = { ...response.headers }

      if (out['set-cookie']) {
        out['set-cookie'] = out['set-cookie'].map(toLocalCookie)
      }
      if (out.location) {
        out.location = out.location.replace(`http://${LOCALHOST}`, ORIGIN)
      }

      res.writeHead(response.statusCode, out)
      response.pipe(res)
    }
  )

  upstream.on('error', () =>
    sendError(
      res,
      'FastStore todavía está arrancando. Recarga en unos segundos.'
    )
  )
  req.pipe(upstream)
}

function sendError(res, message) {
  if (!res.headersSent) {
    res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' })
  }
  res.end(message)
}

const isPortBusy = (port) =>
  new Promise((resolve) => {
    const socket = net.connect({ host: 'localhost', port })

    socket.on('connect', () => socket.destroy() && resolve(true))
    socket.on('error', () => resolve(false))
  })

for (const port of [PORT, NEXT_PORT]) {
  if (await isPortBusy(port)) {
    console.error(
      `El puerto ${port} está ocupado. Cierra la otra tienda (Ctrl + C) y repite.`
    )
    process.exit(1)
  }
}

// La sesión viaja por este dominio: antes de usarlo, confirma que es tu máquina.
const address = await lookup(LOCAL_DOMAIN)
  .then((result) => result.address)
  .catch(() => null)

if (!address || !/^(127\.|::1$)/.test(address)) {
  console.error(
    `\n${LOCAL_DOMAIN} no apunta a tu máquina (${address ?? 'sin respuesta'}).\n` +
      `Agrégalo una sola vez y vuelve a arrancar:\n\n` +
      `  echo "127.0.0.1 ${LOCAL_DOMAIN}" | sudo tee -a /etc/hosts\n`
  )
  process.exit(1)
}

const adminToken = getAdminToken()

if (!adminToken) {
  console.warn(
    `\n[dominio] Sin sesión del VTEX CLI: primero verás el login del Admin.\n` +
      `[dominio] Para evitarlo: vtex login ${api.storeId}, y vuelve a arrancar.\n`
  )
}

const server = http.createServer((req, res) => {
  if (req.headers.host === LOCALHOST) {
    res.writeHead(307, { location: ORIGIN + req.url }).end()

    return
  }
  // Nadie más: este servidor maneja una sesión de Admin.
  if (req.headers.host !== HOST) {
    res.writeHead(403).end()

    return
  }

  const [path] = req.url.split('?')

  return isVtexRoute(path)
    ? proxyToVtex(req, res, adminToken)
    : proxyToFastStore(req, res)
})

// Recarga automática de Next al guardar cambios.
server.on('upgrade', (req, socket, head) => {
  const upstream = net.connect({ host: 'localhost', port: NEXT_PORT }, () => {
    const headers = Object.entries(asLocalhost(req.headers)).map(
      ([name, value]) => `${name}: ${value}`
    )

    upstream.write(
      `${req.method} ${req.url} HTTP/1.1\r\n${headers.join('\r\n')}\r\n\r\n`
    )
    upstream.write(head)
    upstream.pipe(socket).pipe(upstream)
  })

  upstream.on('error', () => socket.destroy())
  socket.on('error', () => upstream.destroy())
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`\n[dominio] Abre ${ORIGIN}\n`)
})

const env = { ...process.env, NEXT_PUBLIC_DEV_ORIGIN: ORIGIN }

// Aquí la sesión es real, así que el correo de prueba estorbaría.
delete env.DEMO_CL_EMAIL

const faststore = spawn(
  'faststore',
  ['dev', api.storeId, process.cwd(), String(NEXT_PORT)],
  { stdio: 'inherit', env }
)

faststore.on('exit', (code) => process.exit(code ?? 0))
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => faststore.kill(signal))
}

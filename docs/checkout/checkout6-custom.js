// WARNING: THE USAGE OF CUSTOM SCRIPTS IS NOT SUPPORTED. VTEX IS NOT LIABLE FOR ANY DAMAGES THIS MAY CAUSE. THIS MAY BREAK YOUR STORE AND STOP SALES. IN CASE OF ERRORS, PLEASE DELETE THE CONTENT OF THIS SCRIPT.

// Enlaces de vuelta a la tienda, sin direcciones quemadas.
// - Dominio propio o local: no hace nada, porque "/" ya es la tienda.
// - {cuenta}.myvtex.com: la tienda vive en {cuenta}.vtex.app y los lleva ahí.
;(function () {
  var host = location.hostname.match(/^(?:.+--)?([^.]+)\.myvtex\.com$/)

  if (!host) return

  var store = 'https://' + host[1] + '.vtex.app'
  var vtexRoutes = /^\/(checkout|api|account|login|admin|files|arquivos|_secure|_v)(\/|$)/

  function toStore(event) {
    var link = event.target.closest && event.target.closest('a[href]')

    if (!link || link.origin !== location.origin) return
    if (vtexRoutes.test(link.pathname)) return

    link.href = store + link.pathname + link.search + link.hash
  }

  ;['mouseover', 'focusin', 'touchstart', 'click'].forEach(function (name) {
    document.addEventListener(name, toStore, { capture: true, passive: true })
  })
})()

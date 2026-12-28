import type { GraphqlContext } from '@faststore/api'

interface ClientProfile {
  found: boolean
  firstName: string | null
  isNewsletterOptIn: boolean | null
}

/**
 * El correo sale de la sesión validada por VTEX, nunca del navegador. Si la
 * query recibiera un correo, cualquiera podría leer los datos de otro cliente.
 */
async function getShopperEmail(ctx: GraphqlContext): Promise<string | null> {
  const cookies = ctx.headers?.cookie ?? ''

  if (cookies.includes(`VtexIdclientAutCookie_${ctx.account}=`)) {
    // Una sesión vencida se trata igual que no tener sesión.
    const session = await ctx.clients.commerce.vtexid
      .validate()
      .catch(() => null)

    if (session?.authStatus?.toLowerCase() === 'success') {
      return session.user ?? null
    }
  }

  // Solo para `yarn dev`: la cookie de VTEX no llega a localhost. En producción
  // esta variable se ignora aunque exista.
  if (process.env.NODE_ENV === 'development') {
    return process.env.DEMO_CL_EMAIL ?? null
  }

  return null
}

const masterdataResolver = {
  Query: {
    getMyClientProfile: async (
      _: unknown,
      __: unknown,
      ctx: GraphqlContext
    ): Promise<ClientProfile | null> => {
      const email = await getShopperEmail(ctx)

      if (!email) return null

      // Servicio interno: necesita credenciales, que viven solo en el servidor.
      const appKey = process.env.FS_DISCOVERY_APP_KEY
      const appToken = process.env.FS_DISCOVERY_APP_TOKEN

      if (!appKey || !appToken) {
        throw new Error(
          'Faltan FS_DISCOVERY_APP_KEY y FS_DISCOVERY_APP_TOKEN para leer Master Data'
        )
      }

      // _fields: se pide solo lo que se muestra, no el cliente completo.
      const params = new URLSearchParams({
        email,
        _fields: 'firstName,isNewsletterOptIn',
      })
      const response = await fetch(
        `https://${ctx.account}.myvtex.com/api/dataentities/CL/search?${params}`,
        {
          headers: {
            Accept: 'application/json',
            'X-VTEX-API-AppKey': appKey,
            'X-VTEX-API-AppToken': appToken,
          },
          signal: AbortSignal.timeout(5000),
        }
      )

      if (!response.ok) {
        throw new Error(`Master Data respondió ${response.status}`)
      }

      const [client] = (await response.json()) as Array<
        Omit<ClientProfile, 'found'>
      >

      return {
        found: Boolean(client),
        firstName: client?.firstName ?? null,
        isNewsletterOptIn: client?.isNewsletterOptIn ?? null,
      }
    },
  },
}

export default masterdataResolver

import type { GraphqlContext } from '@faststore/api'
import { geocode } from '../services/geocoding'
import { getDaneCode } from '../services/municipalities'

interface ShippingLocationInput {
  state: string
  city: string
  street: string
  complement?: string | null
  receiverName?: string | null
}

const COUNTRY = 'COL'

/** `checkout.vtex.com=__ofid=<id>`: el mismo carrito que usa FastStore. */
const getOrderFormId = (cookies = '') =>
  cookies.match(/(?:^|;\s*)checkout\.vtex\.com=__ofid=([^;]+)/)?.[1]

const fail = (status: 'CITY_NOT_FOUND' | 'ADDRESS_NOT_FOUND') => ({
  status,
  sellers: [],
})

const locationResolver = {
  Mutation: {
    /**
     * Dirección escrita → punto exacto → sellers que cubren → carrito.
     * Es una mutation para que la dirección viaje en el cuerpo de la petición y
     * no en la URL, donde quedaría en registros e historial.
     */
    setShippingLocation: async (
      _: unknown,
      { input }: { input: ShippingLocationInput },
      ctx: GraphqlContext
    ) => {
      const { checkout } = ctx.clients.commerce

      // 1. Ciudad → código DANE → nombres tal como los espera el checkout.
      const postalCode = await getDaneCode(input.state, input.city)

      if (!postalCode) return fail('CITY_NOT_FOUND')

      const { city, state } = await checkout.address({
        postalCode,
        country: COUNTRY,
      })

      if (!city || !state) return fail('CITY_NOT_FOUND')

      // 2. Dirección → latitud y longitud.
      const point = await geocode(input.street, city, state)

      if (!point) return fail('ADDRESS_NOT_FOUND')

      const { latitude, longitude } = point

      // 3. ¿Quién cubre ese punto? Solo para mostrarlo: la región que usan los
      // precios la calcula core al validar la sesión, con estos mismos datos.
      const params = new URLSearchParams({
        country: COUNTRY,
        sc: String(ctx.storage.channel.salesChannel),
        postalCode,
        geoCoordinates: `${longitude};${latitude}`,
      })
      const response = await fetch(
        `https://${ctx.account}.vtexcommercestable.com.br/api/checkout/pub/regions?${params}`,
        { signal: AbortSignal.timeout(5000) }
      )

      if (!response.ok) {
        throw new Error(`Regions respondió ${response.status}`)
      }

      const regions: Array<{ sellers?: Array<{ id: string }> }> =
        await response.json()

      // 4. Dirección completa al carrito, antes de cambiar la sesión. core
      // enviaría solo código postal y coordenadas; si ya coinciden, no la toca.
      const id = getOrderFormId(ctx.headers?.cookie)
      const orderForm = await checkout.orderForm({
        id,
        preserveSalesChannel: Boolean(id),
      })

      await checkout.shippingData(
        {
          id: orderForm.orderFormId,
          index: orderForm.items.length,
          selectedAddresses: [
            {
              addressType: 'residential',
              receiverName: input.receiverName || null,
              postalCode,
              city,
              state,
              country: COUNTRY,
              street: input.street,
              number: null,
              neighborhood: point.neighborhood,
              complement: input.complement || null,
              reference: null,
              geoCoordinates: [longitude, latitude],
            },
          ],
        },
        false
      )

      return {
        status: 'OK',
        formattedAddress: point.formattedAddress,
        postalCode,
        city,
        latitude,
        longitude,
        sellers: regions.flatMap((region) =>
          (region.sellers ?? []).map((seller) => seller.id)
        ),
      }
    },
  },
}

export default locationResolver

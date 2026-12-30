import { normalize } from './municipalities'

const ENDPOINT = 'https://maps.googleapis.com/maps/api/geocode/json'

interface GoogleComponent {
  long_name: string
  types: string[]
}

interface GoogleResult {
  formatted_address: string
  types: string[]
  address_components?: GoogleComponent[]
  geometry: { location: { lat: number; lng: number } }
}

// Si Google responde uno de estos tipos no encontró la dirección: devolvió el
// centro de la ciudad. Usarlo asignaría la tienda equivocada sin avisar.
const TOO_BROAD = [
  'country',
  'administrative_area_level_1',
  'administrative_area_level_2',
  'locality',
  'postal_code',
]

const find = (result: GoogleResult, types: string[]) =>
  (result.address_components ?? []).filter((component) =>
    component.types.some((type) => types.includes(type))
  )

const isInCity = (result: GoogleResult, city: string) => {
  const places = find(result, ['administrative_area_level_2', 'locality'])
  const expected = normalize(city)

  return (
    places.length === 0 ||
    places.some(({ long_name }) => {
      const name = normalize(long_name)

      return name.includes(expected) || expected.includes(name)
    })
  )
}

/** Dirección de Colombia → punto exacto. null si Google no la encuentra. */
export async function geocode(street: string, city: string, state: string) {
  // La clave vive solo en el servidor: `.env.local` en tu máquina y secreto en
  // WebOps. Nunca en el código ni en vtex.env, que están en un repo público.
  const key = process.env.GOOGLE_MAPS_API_KEY

  if (!key) {
    throw new Error('Falta la variable de entorno GOOGLE_MAPS_API_KEY')
  }

  const params = new URLSearchParams({
    address: `${street}, ${city}, ${state}`,
    components: 'country:CO',
    language: 'es',
    key,
  })
  const response = await fetch(`${ENDPOINT}?${params}`, {
    signal: AbortSignal.timeout(5000),
  })

  if (!response.ok) {
    throw new Error(`Google Geocoding respondió ${response.status}`)
  }

  const data = await response.json()

  // Google responde 200 aunque rechace la clave: el resultado real viene en
  // `status`. El detalle queda en el log del servidor, no en el navegador.
  if (!['OK', 'ZERO_RESULTS'].includes(data.status)) {
    console.error('[geocoding]', data.status, data.error_message)
    throw new Error(`Google Geocoding respondió ${data.status}`)
  }

  const result: GoogleResult | undefined = data.results?.[0]

  if (
    !result ||
    result.types?.some((type) => TOO_BROAD.includes(type)) ||
    !isInCity(result, city)
  ) {
    return null
  }

  return {
    formattedAddress: result.formatted_address,
    latitude: result.geometry.location.lat,
    longitude: result.geometry.location.lng,
    neighborhood:
      find(result, ['neighborhood', 'sublocality'])[0]?.long_name ?? null,
  }
}

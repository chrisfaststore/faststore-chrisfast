// DIVIPOLA: lista oficial de municipios de Colombia (DANE). No usa clave.
const ENDPOINT = 'https://www.datos.gov.co/resource/gdxc-w37w.json'

interface Municipality {
  cod_mpio: string
  nom_mpio: string
  dpto: string
}

let cache: Promise<Municipality[]> | null = null

const load = async (): Promise<Municipality[]> => {
  const params = new URLSearchParams({
    $select: 'cod_mpio,nom_mpio,dpto',
    $limit: '2000',
  })
  const response = await fetch(`${ENDPOINT}?${params}`, {
    signal: AbortSignal.timeout(5000),
  })

  if (!response.ok) {
    throw new Error(`datos.gov.co respondió ${response.status}`)
  }

  return response.json()
}

// La lista casi no cambia: se pide una vez por servidor. Si falla, no se guarda
// el error y la siguiente llamada vuelve a intentar.
const getMunicipalities = () => {
  cache ??= load().catch((error) => {
    cache = null
    throw error
  })

  return cache
}

/** Sin tildes, mayúsculas ni signos: "Bogotá, D.C." → "bogota d c". */
export const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** Primero el nombre exacto; si no hay, el que contenga esas palabras. */
const match = <T>(items: T[], nameOf: (item: T) => string, text: string) => {
  const wanted = normalize(text)

  if (!wanted) return []

  const exact = items.filter((item) => normalize(nameOf(item)) === wanted)

  return exact.length > 0
    ? exact
    : items.filter((item) =>
        ` ${normalize(nameOf(item))} `.includes(` ${wanted} `)
      )
}

/**
 * En Colombia el "código postal" de VTEX es el código DANE del municipio, de 5
 * dígitos (Medellín = 05001). El de Google tiene 6 y VTEX no lo reconoce.
 */
export async function getDaneCode(state: string, city: string) {
  if (normalize(city).startsWith('bogota')) return '11001'

  const municipalities = await getMunicipalities()
  const inState = match(municipalities, ({ dpto }) => dpto, state)
  const found = match(inState, ({ nom_mpio }) => nom_mpio, city)

  // Con más de una opción no se adivina: el comprador debe escribirla completa.
  return found.length === 1 ? found[0].cod_mpio : null
}

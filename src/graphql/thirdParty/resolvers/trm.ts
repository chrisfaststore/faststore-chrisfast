// TRM oficial de Colombia, publicada en datos.gov.co. Es pública: no usa clave.
const ENDPOINT = 'https://www.datos.gov.co/resource/32sa-8pi3.json'

interface TrmRow {
  valor: string
  vigenciadesde: string
}

const trmResolver = {
  Query: {
    getTrm: async () => {
      const params = new URLSearchParams({
        $limit: '1',
        $order: 'vigenciadesde DESC',
      })
      const response = await fetch(`${ENDPOINT}?${params}`, {
        signal: AbortSignal.timeout(5000),
      })

      if (!response.ok) {
        throw new Error(`datos.gov.co respondió ${response.status}`)
      }

      const [row]: TrmRow[] = await response.json()

      if (!row) return null

      // Se adapta la respuesta de afuera a nuestro propio contrato: si la API
      // cambia un nombre, solo se corrige aquí y no en los componentes.
      return {
        value: Number(row.valor),
        validFrom: row.vigenciadesde.slice(0, 10),
      }
    },
  },
}

export default trmResolver

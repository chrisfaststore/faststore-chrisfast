const ENDPOINT = 'https://maps.googleapis.com/maps/api/geocode/json'

const geocodingResolver = {
  Query: {
    getGeocoding: async (_: unknown, { address }: { address: string }) => {
      // La clave se lee del entorno: en WebOps va en Settings como secreto.
      // Nunca se escribe en el código ni en vtex.env, que está en el repo.
      const key = process.env.GOOGLE_MAPS_API_KEY

      if (!key) {
        throw new Error('Falta la variable de entorno GOOGLE_MAPS_API_KEY')
      }

      const params = new URLSearchParams({ address, key })
      const response = await fetch(`${ENDPOINT}?${params}`, {
        signal: AbortSignal.timeout(5000),
      })

      if (!response.ok) {
        throw new Error(`Google Geocoding respondió ${response.status}`)
      }

      return response.json()
    },
  },
}

export default geocodingResolver

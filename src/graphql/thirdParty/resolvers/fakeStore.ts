export interface FakeStoreProduct {
  id: number
  title: string
  price: number
  description: string
  category: string
  image: string
  rating: { rate: number; count: number }
}

/** Compartida por el resolver y por src/dynamicContent. */
export async function fetchFakeStoreProducts(): Promise<FakeStoreProduct[]> {
  // Con timeout: una API externa lenta no debe dejar colgada la tienda.
  const response = await fetch('https://fakestoreapi.com/products', {
    signal: AbortSignal.timeout(5000),
  })

  if (!response.ok) {
    throw new Error(`fakestoreapi respondió ${response.status}`)
  }

  return response.json()
}

const fakeStoreResolver = {
  Query: {
    getProducts: () => fetchFakeStoreProducts(),
  },
}

export default fakeStoreResolver

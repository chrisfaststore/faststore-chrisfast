import { fetchFakeStoreProducts } from '../graphql/thirdParty/resolvers/fakeStore'

export interface LandingProduct {
  id: number
  title: string
  description: string
  image: string
}

async function fetchLandingProducts(): Promise<{
  data: LandingProduct[] | null
  errors?: string[]
}> {
  try {
    const products = await fetchFakeStoreProducts()

    // Solo lo que la página usa: todo lo que se devuelve viaja en el HTML.
    return {
      data: products.slice(0, 5).map(({ id, title, description, image }) => ({
        id,
        title,
        description,
        image,
      })),
    }
  } catch (error) {
    // Si la API externa falla, la página se genera igual, sin esta sección.
    return { data: null, errors: [`Contenido dinámico: ${error}`] }
  }
}

// La clave es el slug de la landing page en el CMS (o `home`).
const dynamicContent = {
  'my-landing-page': fetchLandingProducts,
}

export default dynamicContent

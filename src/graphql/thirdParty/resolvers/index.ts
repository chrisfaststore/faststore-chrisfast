import fakeStoreResolver from './fakeStore'
import geocodingResolver from './geocoding'
import trmResolver from './trm'

// Ojo: `{ ...a, ...b }` no combina los `Query` de cada uno, se queda con el
// último y los demás resolvers desaparecen. Hay que combinarlos por tipo.
const resolvers = {
  Query: {
    ...fakeStoreResolver.Query,
    ...geocodingResolver.Query,
    ...trmResolver.Query,
  },
}

export default resolvers

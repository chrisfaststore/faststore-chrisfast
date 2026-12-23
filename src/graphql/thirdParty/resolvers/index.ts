import fakeStoreResolver from './fakeStore'
import geocodingResolver from './geocoding'

// Ojo: `{ ...a, ...b }` no combina los `Query` de cada uno, se queda con el
// último y los demás resolvers desaparecen. Hay que combinarlos por tipo.
const resolvers = {
  Query: {
    ...fakeStoreResolver.Query,
    ...geocodingResolver.Query,
  },
}

export default resolvers

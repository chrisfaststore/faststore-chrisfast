import locationResolver from './location'
import masterdataResolver from './masterdata'
import productResolver from './product'
import teasersResolver from './teasers'

const resolvers = {
  ...productResolver,
  ...masterdataResolver,
  ...teasersResolver,
  ...locationResolver,
}

export default resolvers

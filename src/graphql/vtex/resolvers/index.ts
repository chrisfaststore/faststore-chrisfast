import masterdataResolver from './masterdata'
import productResolver from './product'
import teasersResolver from './teasers'

const resolvers = {
  ...productResolver,
  ...masterdataResolver,
  ...teasersResolver,
}

export default resolvers

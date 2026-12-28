import masterdataResolver from './masterdata'
import productResolver from './product'

const resolvers = {
  ...productResolver,
  ...masterdataResolver,
}

export default resolvers

import { gql } from '@faststore/core/api'

// Agrega campos a la query del producto que corre en el servidor (PDP).
// El nombre del fragmento es fijo: FastStore lo busca como ServerProduct.
export const fragment = gql(`
  fragment ServerProduct on Query {
    product(locator: $locator) {
      availableInstallments {
        installmentPaymentSystemName
        installmentValue
        installmentInterest
        installmentNumber
      }
      offers {
        offers {
          teasers {
            name
            percentualDiscount
          }
        }
      }
    }
  }
`)

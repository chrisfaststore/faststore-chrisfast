import { gql } from '@faststore/core/api'

// Agrega campos a la query del producto que corre en el navegador (PDP).
// El nombre del fragmento es fijo: FastStore lo busca como ClientProduct.
export const fragment = gql(`
  fragment ClientProduct on Query {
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

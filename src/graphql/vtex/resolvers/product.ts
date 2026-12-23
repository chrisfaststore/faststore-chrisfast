import type { StoreProductRoot } from '@faststore/core/api'

// Extiende un tipo que ya existe en FastStore. `root` es el producto que ya
// trajo Intelligent Search: no hace falta otra petición.
const productResolver = {
  StoreProduct: {
    availableInstallments: (root: StoreProductRoot) =>
      (root.sellers?.[0]?.commertialOffer?.Installments ?? []).map(
        (installment) => ({
          installmentPaymentSystemName: installment.PaymentSystemName,
          installmentValue: installment.Value,
          installmentInterest: installment.InterestRate,
          installmentNumber: installment.NumberOfInstallments,
        })
      ),
  },
}

export default productResolver

export interface Installment {
  installmentPaymentSystemName: string
  installmentValue: number
  installmentInterest: number
  installmentNumber: number
}

/**
 * Para cada tarjeta, su opción sin interés con más cuotas.
 * Una sola cuota es pago de contado, así que no cuenta.
 */
export const getInterestFreeByCard = (
  installments?: Installment[] | null
): Installment[] => {
  const byCard = new Map<string, Installment>()

  for (const option of installments ?? []) {
    if (option.installmentInterest !== 0 || option.installmentNumber <= 1) {
      continue
    }

    const current = byCard.get(option.installmentPaymentSystemName)

    if (!current || option.installmentNumber > current.installmentNumber) {
      byCard.set(option.installmentPaymentSystemName, option)
    }
  }

  return Array.from(byCard.values()).sort(
    (a, b) => b.installmentNumber - a.installmentNumber
  )
}

export interface PaymentMethod {
  name: string
  options: Installment[]
}

/**
 * Agrupa todo lo que devuelve VTEX por medio de pago y lo separa en dos:
 * los que permiten cuotas y los de un solo pago.
 */
export const groupPaymentMethods = (
  installments?: Installment[] | null
): { inInstallments: PaymentMethod[]; singlePayment: PaymentMethod[] } => {
  const byName = new Map<string, Installment[]>()

  for (const option of installments ?? []) {
    const name = option.installmentPaymentSystemName
    const options = byName.get(name) ?? []

    // VTEX puede repetir un medio si hay dos con el mismo nombre.
    const isRepeated = options.some(
      (o) =>
        o.installmentNumber === option.installmentNumber &&
        o.installmentValue === option.installmentValue
    )

    if (!isRepeated) {
      byName.set(name, [...options, option])
    }
  }

  const methods = Array.from(byName.entries()).map(([name, options]) => ({
    name,
    options: options.sort((a, b) => a.installmentNumber - b.installmentNumber),
  }))

  const hasInstallments = ({ options }: PaymentMethod) =>
    options.some((o) => o.installmentNumber > 1)

  return {
    inInstallments: methods.filter(hasInstallments),
    singlePayment: methods.filter((m) => !hasInstallments(m)),
  }
}

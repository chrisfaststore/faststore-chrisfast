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

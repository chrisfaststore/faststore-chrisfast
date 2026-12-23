export interface Installment {
  installmentPaymentSystemName: string
  installmentValue: number
  installmentInterest: number
  installmentNumber: number
}

/** La opción sin interés con más cuotas. Una sola cuota es pago de contado. */
export const getBestInterestFree = (
  installments?: Installment[] | null
): Installment | null =>
  (installments ?? [])
    .filter((i) => i.installmentInterest === 0 && i.installmentNumber > 1)
    .sort((a, b) => b.installmentNumber - a.installmentNumber)[0] ?? null

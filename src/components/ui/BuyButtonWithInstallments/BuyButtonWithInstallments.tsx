import { usePDP } from '@faststore/core'
import { useFormattedPrice_unstable as useFormattedPrice } from '@faststore/core/experimental'
import { BuyButton } from '@faststore/ui'
import type { ButtonProps } from '@faststore/ui'
import { getBestInterestFree } from '../../../utils/installments'
import styles from './BuyButtonWithInstallments.module.scss'

/**
 * Botón de compra que además muestra las cuotas sin interés.
 * `props` trae el onClick, el icono y el texto nativos: hay que pasarlos todos,
 * o el botón se ve bien pero deja de agregar al carrito.
 */
export default function BuyButtonWithInstallments(props: ButtonProps) {
  const { data } = usePDP()
  const best = getBestInterestFree(data?.product?.availableInstallments)
  const value = useFormattedPrice(best?.installmentValue ?? 0)

  return (
    <div className={styles.buyButtonWithInstallments}>
      {best && (
        <p data-installments>
          {best.installmentNumber} cuotas sin interés de {value} con{' '}
          {best.installmentPaymentSystemName}
        </p>
      )}
      <BuyButton {...props} />
    </div>
  )
}

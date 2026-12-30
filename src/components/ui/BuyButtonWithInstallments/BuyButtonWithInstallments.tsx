import { usePDP } from '@faststore/core'
import { BuyButton } from '@faststore/ui'
import type { ButtonProps } from '@faststore/ui'
import BankPromotions from '../BankPromotions/BankPromotions'
import PaymentOptions from '../PaymentOptions/PaymentOptions'
import styles from './BuyButtonWithInstallments.module.scss'

/**
 * Botón de compra que además muestra los medios de pago del producto.
 * `props` trae el onClick, el icono y el texto nativos: hay que pasarlos todos,
 * o el botón se ve bien pero deja de agregar al carrito.
 */
export default function BuyButtonWithInstallments(props: ButtonProps) {
  const { data } = usePDP()

  return (
    <div className={styles.buyButtonWithInstallments}>
      <PaymentOptions installments={data?.product?.availableInstallments} />
      <BankPromotions />
      <BuyButton {...props} />
    </div>
  )
}

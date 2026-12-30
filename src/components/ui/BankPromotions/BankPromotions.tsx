import { usePDP } from '@faststore/core'
import styles from './BankPromotions.module.scss'

/**
 * Promociones que dependen del medio de pago ("10% con el banco X"). El precio
 * de la página no las incluye: VTEX las avisa aparte, como `teasers`, y se
 * aplican cuando el comprador elige ese medio en el checkout.
 */
export default function BankPromotions() {
  const offer = usePDP()?.data?.product?.offers?.offers?.[0]
  const teasers = offer?.teasers ?? []

  if (!teasers.length) return null

  return (
    <ul className={styles.bankPromotions} data-bank-promotions>
      {teasers.map(({ name, percentualDiscount }) => (
        <li key={name}>
          {percentualDiscount && <strong>{percentualDiscount}% menos</strong>}
          <span>{name}</span>
        </li>
      ))}
    </ul>
  )
}

import { usePDP } from '@faststore/core'
import { useFormattedPrice_unstable as useFormattedPrice } from '@faststore/core/experimental'
import { BuyButton } from '@faststore/ui'
import type { ButtonProps } from '@faststore/ui'
import { getInterestFreeByCard } from '../../../utils/installments'
import type { Installment } from '../../../utils/installments'
import styles from './BuyButtonWithInstallments.module.scss'

// Cada fila es un componente porque useFormattedPrice es un hook:
// no se puede llamar dentro de un .map().
function InstallmentRow({ option }: { option: Installment }) {
  const value = useFormattedPrice(option.installmentValue)

  return (
    <li>
      <strong>{option.installmentPaymentSystemName}</strong>
      <span>
        {option.installmentNumber} x {value}
      </span>
    </li>
  )
}

/**
 * Botón de compra que además muestra las cuotas sin interés de cada tarjeta.
 * `props` trae el onClick, el icono y el texto nativos: hay que pasarlos todos,
 * o el botón se ve bien pero deja de agregar al carrito.
 */
export default function BuyButtonWithInstallments(props: ButtonProps) {
  const { data } = usePDP()
  const options = getInterestFreeByCard(data?.product?.availableInstallments)

  return (
    <div className={styles.buyButtonWithInstallments}>
      {options.length > 0 && (
        <div data-installments>
          <p>Cuotas sin interés</p>
          <ul>
            {options.map((option) => (
              <InstallmentRow
                key={option.installmentPaymentSystemName}
                option={option}
              />
            ))}
          </ul>
        </div>
      )}
      <BuyButton {...props} />
    </div>
  )
}

import { useState } from 'react'
import { useFormattedPrice_unstable as useFormattedPrice } from '@faststore/core/experimental'
import { Icon, SlideOver, SlideOverHeader } from '@faststore/ui'
import {
  getInterestFreeByCard,
  groupPaymentMethods,
} from '../../../utils/installments'
import type { Installment, PaymentMethod } from '../../../utils/installments'
import styles from './PaymentOptions.module.scss'

const MAX_SUMMARY_ROWS = 3

// Logos que ya trae FastStore en icons.svg. El resto usa un icono genérico.
const LOGOS: Record<string, string> = {
  'American Express': 'Amex',
  Visa: 'Visa',
  Mastercard: 'Mastercard',
  Diners: 'Diners',
}

// useFormattedPrice es un hook: no se puede llamar dentro de un .map(),
// por eso cada fila es un componente.
function SummaryRow({ option }: { option: Installment }) {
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

function OptionRow({ option }: { option: Installment }) {
  const { installmentNumber, installmentValue, installmentInterest } = option
  const value = useFormattedPrice(installmentValue)
  const total = useFormattedPrice(installmentValue * installmentNumber)
  const isSingle = installmentNumber === 1

  return (
    <li>
      <span>
        {isSingle ? '1 pago de ' : `${installmentNumber} cuotas de `}
        <strong>{value}</strong>
      </span>
      {!isSingle && installmentInterest === 0 && (
        <span data-payment-badge>Sin interés</span>
      )}
      {installmentInterest > 0 && (
        <small>
          {installmentInterest}% de interés · Total {total}
        </small>
      )}
    </li>
  )
}

function MethodName({ name }: Pick<PaymentMethod, 'name'>) {
  const logo = LOGOS[name]

  return (
    <h3>
      {logo && <Icon name={logo} width={32} height={24} />}
      {name}
    </h3>
  )
}

interface Props {
  installments?: Installment[] | null
}

/**
 * Resumen de cuotas sin interés con un botón "+" que abre el detalle completo.
 * El detalle va en un panel, no desplegado en la página, para que el botón de
 * compra no se mueva de su sitio.
 */
export default function PaymentOptions({ installments }: Props) {
  const [open, setOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const summary = getInterestFreeByCard(installments)
  const { inInstallments, singlePayment } = groupPaymentMethods(installments)

  if (!installments?.length) {
    return null
  }

  const openPanel = () => {
    // Se mide al abrir, no al renderizar: el servidor no conoce la pantalla.
    setIsMobile(window.matchMedia('(max-width: 767px)').matches)
    setOpen(true)
  }

  return (
    <div className={styles.paymentOptions} data-installments>
      <button
        type="button"
        data-payment-trigger
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={openPanel}
      >
        <span>
          {summary.length > 0
            ? `Hasta ${summary[0].installmentNumber} cuotas sin interés`
            : 'Medios de pago'}
        </span>
        <span data-payment-more>
          Ver opciones
          <Icon name="Plus" width={16} height={16} weight="bold" />
        </span>
      </button>

      {summary.length > 0 && (
        <ul data-payment-summary>
          {summary.slice(0, MAX_SUMMARY_ROWS).map((option) => (
            <SummaryRow
              key={option.installmentPaymentSystemName}
              option={option}
            />
          ))}
        </ul>
      )}

      <SlideOver
        isOpen={open}
        fade={open ? 'in' : 'out'}
        size="partial"
        direction={isMobile ? 'bottomSide' : 'rightSide'}
        aria-label="Medios de pago"
        onDismiss={() => setOpen(false)}
        overlayProps={{ className: `section ${styles.overlay}` }}
      >
        <SlideOverHeader
          onClose={() => setOpen(false)}
          closeBtnProps={{ 'aria-label': 'Cerrar medios de pago' }}
        >
          <h2 data-payment-title>Medios de pago</h2>
        </SlideOverHeader>

        <div data-payment-content>
          {inInstallments.map(({ name, options }) => (
            <section key={name} data-payment-method>
              <MethodName name={name} />
              <ul>
                {options.map((option) => (
                  <OptionRow
                    key={`${option.installmentNumber}-${option.installmentValue}`}
                    option={option}
                  />
                ))}
              </ul>
            </section>
          ))}

          {singlePayment.length > 0 && (
            <section data-payment-method>
              <h3>En un solo pago</h3>
              <ul data-payment-tags>
                {singlePayment.map(({ name }) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </section>
          )}

          <p data-payment-note>
            Valores por unidad. Confirmas las cuotas al finalizar la compra.
          </p>
        </div>
      </SlideOver>
    </div>
  )
}

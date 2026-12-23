import { Button } from '@faststore/ui'
import {
  sessionStore_unstable as sessionStore,
  useCart_unstable as useCart,
  useSession_unstable as useSession,
} from '@faststore/core/experimental'
import styles from './SalesChannelSwitcher.module.scss'

export interface SalesChannelSwitcherProps {
  title?: string
  channels?: { id: string; label: string }[]
}

const parseChannel = (channel?: string | null): Record<string, unknown> => {
  try {
    return JSON.parse(channel || '{}')
  } catch {
    return {}
  }
}

/**
 * NIVEL 2 · Cambiar la política comercial desde el storefront.
 * sessionStore.set revalida sesión y carrito, por eso precios y disponibilidad
 * se actualizan solos. Las políticas deben existir y estar activas en la cuenta.
 *
 * Con productos en el carrito, FastStore v4 conserva la política del orderForm
 * y revertiría el cambio: por eso los botones se bloquean hasta vaciarlo.
 */
export default function SalesChannelSwitcher({
  title = 'Política comercial',
  channels = [
    { id: '1', label: 'Principal' },
    { id: '2', label: 'Secundaria' },
  ],
}: SalesChannelSwitcherProps) {
  const session = useSession()
  const { items } = useCart()
  const hasItems = items.length > 0
  const current = String(parseChannel(session.channel).salesChannel ?? '')

  const change = (id: string) => {
    const latest = sessionStore.read() ?? session
    const { seller } = parseChannel(latest.channel)

    sessionStore.set({
      ...latest,
      // regionId y las marcas internas pertenecen a la política anterior: no se
      // copian para que la validación de sesión las recalcule.
      channel: JSON.stringify({ seller, salesChannel: id, regionId: '' }),
    })
  }

  return (
    <section className="section layout__section">
      <div className={`layout__content ${styles.salesChannelSwitcher}`}>
        <h2>{title}</h2>
        {channels.map(({ id, label }) => (
          <Button
            key={id}
            variant={id === current ? 'primary' : 'secondary'}
            aria-pressed={id === current}
            disabled={hasItems}
            onClick={() => change(id)}
          >
            {label}
          </Button>
        ))}
        {hasItems && <p>Vacía el carrito para cambiar de política.</p>}
      </div>
    </section>
  )
}

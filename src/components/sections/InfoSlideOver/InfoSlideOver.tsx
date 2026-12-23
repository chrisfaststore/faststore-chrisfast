import { useState } from 'react'
import { Button, SlideOver } from '@faststore/ui'
import styles from './InfoSlideOver.module.scss'

/**
 * NIVEL 1 · Panel lateral con SlideOver.
 * Antes este botón reemplazaba al de compra en la PDP y dejaba el producto sin
 * forma de agregarse al carrito. Aquí vive como sección independiente.
 */
export default function InfoSlideOver() {
  const [open, setOpen] = useState(false)

  return (
    <section className="section layout__section">
      <div className={`layout__content ${styles.infoSlideOver}`}>
        <Button variant="primary" onClick={() => setOpen(true)}>
          Abrir panel
        </Button>
        <SlideOver
          isOpen={open}
          fade={open ? 'in' : 'out'}
          size="partial"
          direction="rightSide"
          onDismiss={() => setOpen(false)}
          overlayProps={{ className: `section ${styles.overlay}` }}
        >
          <div data-info-slide-over-content>
            <h2>Panel de ejemplo</h2>
            <p>Úsalo para guías de tallas, condiciones de envío o ayuda.</p>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cerrar
            </Button>
          </div>
        </SlideOver>
      </div>
    </section>
  )
}

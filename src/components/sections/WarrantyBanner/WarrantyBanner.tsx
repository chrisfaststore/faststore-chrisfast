import { usePDP } from '@faststore/core'
import styles from './WarrantyBanner.module.scss'

export interface WarrantyBannerProps {
  title?: string
  text?: string
}

/**
 * NIVEL 1 · Sección nueva que lee el producto de la página.
 * El texto viene del CMS y el nombre viene de `usePDP()`: no hace falta otra
 * consulta. Fuera de la página de producto no hay contexto, y no se muestra.
 */
export default function WarrantyBanner({ title, text }: WarrantyBannerProps) {
  const product = usePDP()?.data?.product

  if (!product || !text) return null

  return (
    <section className={`section layout__content ${styles.warrantyBanner}`}>
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
        <small>Aplica para {product.isVariantOf.name}</small>
      </div>
    </section>
  )
}

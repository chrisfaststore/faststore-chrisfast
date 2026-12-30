import { CrossSellingShelfSection, ProductShelfSection } from '@faststore/core'
import type { ComponentProps, ComponentType } from 'react'
import styles from './ProductRecommendations.module.scss'

// El tipo de FastStore pide `inView`, pero la sección lo calcula sola para cargar
// los productos cuando se ven. Si lo pasas, anulas esa carga diferida.
const ManualShelf = ProductShelfSection as ComponentType<
  Omit<ComponentProps<typeof ProductShelfSection>, 'inView'>
>

export interface ProductRecommendationsProps {
  title?: string
  description?: string
  collectionId?: string
  manualTitle?: string
  crossSellingTitle?: string
  crossSellingKind?: 'buy' | 'view'
  numberOfItems?: number
  itemsPerPage?: number
}

/**
 * NIVEL 2 · Reutilizar secciones nativas dentro de una propia.
 *
 * Compara dos formas de recomendar productos en la página de producto:
 *  - manual: el equipo comercial elige una colección del catálogo
 *  - nativa: VTEX elige los productos con su cross selling
 *
 * La manual sirve cuando el negocio necesita decidir qué se muestra.
 */
export default function ProductRecommendations({
  title,
  description,
  collectionId,
  manualTitle = 'Te sugerimos',
  crossSellingTitle = 'Quienes lo compraron también llevaron',
  crossSellingKind = 'buy',
  numberOfItems = 8,
  itemsPerPage = 4,
}: ProductRecommendationsProps) {
  const collection = collectionId?.trim()

  return (
    <div className={styles.productRecommendations}>
      {(title || description) && (
        <header className="layout__content">
          {title && <h2>{title}</h2>}
          {description && <p>{description}</p>}
        </header>
      )}

      {collection && (
        <ManualShelf
          title={manualTitle}
          numberOfItems={numberOfItems}
          itemsPerPage={itemsPerPage}
          selectedFacets={[{ key: 'productClusterIds', value: collection }]}
        />
      )}

      <CrossSellingShelfSection
        title={crossSellingTitle}
        kind={crossSellingKind}
        numberOfItems={numberOfItems}
        itemsPerPage={itemsPerPage}
      />
    </div>
  )
}

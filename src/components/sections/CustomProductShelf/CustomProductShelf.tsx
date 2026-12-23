import { getOverriddenSection, ProductShelfSection } from '@faststore/core'
import ProductCardWithBuyButton from '../../ui/ProductCardWithBuyButton/ProductCardWithBuyButton'
import styles from './CustomProductShelf.module.scss'

/**
 * NIVEL 2 · Vitrina nativa con una tarjeta propia.
 * FastStore sigue haciendo la búsqueda, el carrusel y la analítica. La versión
 * anterior volvía a escribir la query `search` y una mutación de carrito con
 * datos fijos; las guías de FastStore piden no hacer eso.
 */
const CustomProductShelf = getOverriddenSection({
  Section: ProductShelfSection,
  className: styles.customProductShelf,
  components: {
    __experimentalProductCard: { Component: ProductCardWithBuyButton },
  },
})

export default CustomProductShelf

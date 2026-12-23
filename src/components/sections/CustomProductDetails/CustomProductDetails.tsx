import { getOverriddenSection, ProductDetailsSection } from '@faststore/core'
import BuyButtonWithInstallments from '../../ui/BuyButtonWithInstallments/BuyButtonWithInstallments'

/**
 * NIVEL 2 · Sobrescribir una pieza interna de una sección nativa.
 * Solo cambia el slot BuyButton; galería, precio, envío y demás siguen siendo
 * los de FastStore y reciben sus actualizaciones.
 */
const CustomProductDetails = getOverriddenSection({
  Section: ProductDetailsSection,
  components: {
    BuyButton: { Component: BuyButtonWithInstallments },
  },
})

export default CustomProductDetails

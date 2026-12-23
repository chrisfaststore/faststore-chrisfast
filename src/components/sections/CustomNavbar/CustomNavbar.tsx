import { getOverriddenSection, NavbarSection } from '@faststore/core'
import styles from './CustomNavbar.module.scss'

/**
 * NIVEL 2 · Sobrescribir solo estilos: basta con className.
 * No está activo. Para usarlo en toda la tienda, registra en index.tsx:
 *   Navbar: CustomNavbar
 */
const CustomNavbar = getOverriddenSection({
  Section: NavbarSection,
  className: styles.customNavbar,
})

export default CustomNavbar

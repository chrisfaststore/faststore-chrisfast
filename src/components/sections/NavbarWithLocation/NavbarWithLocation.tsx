import type { ComponentProps } from 'react'
import { getOverriddenSection, NavbarSection } from '@faststore/core'
import { NavbarLinksList, NavbarLinksListItem } from '@faststore/ui'
import AddressLocation from '../../ui/AddressLocation/AddressLocation'

/**
 * La lista nativa de enlaces, con el botón de ubicación al final.
 * "[Lat,Lon]" lo distingue del botón nativo, que solo pide código postal.
 */
function LinksWithLocation({
  children,
  ...props
}: ComponentProps<typeof NavbarLinksList>) {
  return (
    <NavbarLinksList {...props}>
      {children}
      <NavbarLinksListItem>
        <AddressLocation appearance="link" title="Mi dirección [Lat,Lon]" />
      </NavbarLinksListItem>
    </NavbarLinksList>
  )
}

/**
 * NIVEL 2 · Encabezado nativo con una sola pieza reemplazada.
 * El logo, la búsqueda, el carrito y el menú siguen saliendo del CMS.
 */
const NavbarWithLocation = getOverriddenSection({
  Section: NavbarSection,
  components: {
    NavbarLinksList: { Component: LinksWithLocation },
  },
})

export default NavbarWithLocation

import AddressLocation from '../../ui/AddressLocation/AddressLocation'

export interface GeolocationModalProps {
  title?: string
  description?: string
  closeButtonAriaLabel?: string
  State?: string
  City?: string
  address?: string
}

/**
 * NIVEL 4 · El mismo componente del encabezado, editable desde el CMS.
 * La lógica está en ui/AddressLocation.
 */
export default function GeolocationModal({
  State,
  City,
  address,
  ...texts
}: GeolocationModalProps) {
  return (
    <section className="section layout__section">
      <div className="layout__content">
        <AddressLocation
          {...texts}
          defaultState={State}
          defaultCity={City}
          defaultAddress={address}
        />
      </div>
    </section>
  )
}

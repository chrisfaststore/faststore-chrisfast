import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Button,
  InputField,
  Modal,
  ModalBody,
  ModalHeader,
} from '@faststore/ui'
import { gql } from '@faststore/core/api'
import type {
  GeocodeAddressQuery,
  GeocodeAddressQueryVariables,
} from '@faststore/core/api'
import {
  sessionStore_unstable as sessionStore,
  useLazyQuery_unstable as useLazyQuery,
  useSession_unstable as useSession,
} from '@faststore/core/experimental'
import styles from './GeolocationModal.module.scss'

export const GEOCODE_ADDRESS = gql(`
  query GeocodeAddress($address: String!) {
    getGeocoding(address: $address) {
      status
      results {
        formatted_address
        geometry {
          location {
            lat
            lng
          }
        }
      }
    }
  }
`)

export interface GeolocationModalProps {
  title?: string
  description?: string
  closeButtonAriaLabel?: string
  State?: string
  City?: string
  address?: string
}

/**
 * NIVEL 4 · Dirección → coordenadas → sesión.
 * 1. El formulario llama a la extensión de API getGeocoding (la clave de Google
 *    vive en el servidor, nunca en el navegador).
 * 2. Las coordenadas se guardan en la sesión de FastStore.
 * 3. core valida la sesión y calcula la región; no hay que llamar APIs a mano.
 */
export default function GeolocationModal({
  title = 'Define tu ubicación',
  description = 'Precios y disponibilidad pueden cambiar según tu ubicación.',
  closeButtonAriaLabel = 'Cerrar',
  State = '',
  City = '',
  address: defaultAddress = '',
}: GeolocationModalProps) {
  const session = useSession()
  const [open, setOpen] = useState(false)
  const [state, setState] = useState(State)
  const [city, setCity] = useState(City)
  const [address, setAddress] = useState(defaultAddress)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [geocode] = useLazyQuery<
    GeocodeAddressQuery,
    GeocodeAddressQueryVariables
  >(GEOCODE_ADDRESS, { address: '' })

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      // Se usa el valor que devuelve la llamada, no el estado `data`: este
      // último todavía tiene la respuesta anterior en este punto.
      const data = await geocode({ address: `${address}, ${city}, ${state}` })
      const result = data?.getGeocoding?.results?.[0]
      const location = result?.geometry?.location

      if (location?.lat == null || location?.lng == null) {
        setMessage('No encontramos esa dirección.')
        return
      }

      sessionStore.set({
        ...(sessionStore.read() ?? session),
        geoCoordinates: { latitude: location.lat, longitude: location.lng },
      })
      setMessage(`Ubicación guardada: ${result?.formatted_address}`)
    } catch {
      setMessage(
        'No se pudo consultar la dirección. Revisa GOOGLE_MAPS_API_KEY.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="section layout__section">
      <div className={`layout__content ${styles.geolocation}`}>
        <Button
          id="Geolocation"
          variant="secondary"
          onClick={() => setOpen(true)}
        >
          {title}
        </Button>

        <Modal
          isOpen={open}
          onDismiss={() => setOpen(false)}
          overlayProps={{ className: `section ${styles.modal}` }}
        >
          <ModalHeader
            title={title}
            description={description}
            onClose={() => setOpen(false)}
            closeBtnProps={{ 'aria-label': closeButtonAriaLabel }}
          />
          <ModalBody>
            <form onSubmit={onSubmit}>
              <InputField
                id="geo-state"
                label="Departamento"
                value={state}
                onChange={(e) => setState(e.target.value)}
              />
              <InputField
                id="geo-city"
                label="Ciudad"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <InputField
                id="geo-address"
                label="Dirección"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <Button
                type="submit"
                variant="primary"
                disabled={loading || !address || !city}
              >
                {loading ? 'Buscando…' : 'Guardar ubicación'}
              </Button>
              <p role="status">{message}</p>
            </form>
          </ModalBody>
        </Modal>
      </div>
    </section>
  )
}

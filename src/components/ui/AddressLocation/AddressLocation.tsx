import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Button,
  Icon,
  InputField,
  Modal,
  ModalBody,
  ModalHeader,
} from '@faststore/ui'
import { gql } from '@faststore/core/api'
import type {
  SetShippingLocationMutation,
  SetShippingLocationMutationVariables,
} from '@faststore/core/api'
import {
  sessionStore_unstable as sessionStore,
  useLazyQuery_unstable as useLazyQuery,
  useSession_unstable as useSession,
  validateSession_unstable as validateSession,
} from '@faststore/core/experimental'
import styles from './AddressLocation.module.scss'

export const SET_SHIPPING_LOCATION = gql(`
  mutation SetShippingLocation($input: ShippingLocationInput!) {
    setShippingLocation(input: $input) {
      status
      formattedAddress
      postalCode
      city
      latitude
      longitude
      sellers
    }
  }
`)

const GENERIC_ERROR =
  'No pudimos guardar la ubicación. Intenta de nuevo en un momento.'

const ERRORS: Record<string, string> = {
  CITY_NOT_FOUND:
    'No reconocemos esa ciudad. Revisa el departamento y el municipio.',
  ADDRESS_NOT_FOUND: 'No encontramos esa dirección en la ciudad indicada.',
}

export interface AddressLocationProps {
  title?: string
  description?: string
  closeButtonAriaLabel?: string
  /** Valores iniciales del formulario. */
  defaultState?: string
  defaultCity?: string
  defaultAddress?: string
  /** `link`: discreto, para el encabezado. */
  appearance?: 'button' | 'link'
}

/**
 * NIVEL 4 · Dirección → coordenadas → región → precio → carrito.
 * 1. La mutation (en el servidor) ubica la dirección, revisa qué sellers la
 *    cubren y la deja completa en el orderForm.
 * 2. Aquí se guardan en la sesión la ciudad, el código y las coordenadas, los
 *    TRES juntos. VTEX suma la cobertura del código y la del punto: con un
 *    código de otra ciudad respondería la tienda equivocada.
 * 3. core valida la sesión, calcula la región y vuelve a pedir los precios.
 */
export default function AddressLocation({
  title = 'Define tu ubicación',
  description = 'Precios y disponibilidad pueden cambiar según tu ubicación.',
  closeButtonAriaLabel = 'Cerrar',
  defaultState = '',
  defaultCity = '',
  defaultAddress = '',
  appearance = 'button',
}: AddressLocationProps) {
  const id = useId()
  const session = useSession()
  const [open, setOpen] = useState(false)
  const [state, setState] = useState(defaultState)
  const [city, setCity] = useState(defaultCity)
  const [address, setAddress] = useState(defaultAddress)
  const [complement, setComplement] = useState('')
  const [receiverName, setReceiverName] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [setShippingLocation] = useLazyQuery<
    SetShippingLocationMutation,
    SetShippingLocationMutationVariables
  >(SET_SHIPPING_LOCATION, {
    input: {
      state: '',
      city: '',
      street: '',
      complement: null,
      receiverName: null,
    },
  })

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      // Se usa el valor que devuelve la llamada, no el estado `data`: este
      // último todavía tiene la respuesta anterior en este punto.
      const data = await setShippingLocation({
        input: { state, city, street: address, complement, receiverName },
      })
      const location = data?.setShippingLocation

      if (location?.status !== 'OK') {
        setMessage(ERRORS[location?.status ?? ''] ?? GENERIC_ERROR)
        return
      }

      // Se parte de lo guardado y no de useSession(), que además trae estado de
      // pantalla (isValidating…) que no debe ir a la sesión.
      const { isValidating, isSessionReady, hasValidated, ...current } = session
      const newSession = {
        ...(sessionStore.read() ?? current),
        city: location.city ?? null,
        postalCode: location.postalCode ?? null,
        geoCoordinates: {
          latitude: location.latitude ?? 0,
          longitude: location.longitude ?? 0,
        },
      }

      // Devuelve null cuando no hay nada que corregir.
      const validated = await validateSession(newSession)
      sessionStore.set(validated ?? newSession)

      setMessage(
        location.sellers.length > 0
          ? `Entregamos en ${location.formattedAddress}. Te atiende: ${location.sellers.join(', ')}.`
          : `Guardamos ${location.formattedAddress}, pero ninguna tienda entrega ahí todavía.`
      )
    } catch {
      setMessage(GENERIC_ERROR)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.location}>
      <Button
        variant={appearance === 'link' ? 'tertiary' : 'secondary'}
        icon={<Icon name="MapPin" width={18} height={18} />}
        iconPosition="left"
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
              id={`${id}-state`}
              label="Departamento"
              value={state}
              onChange={(e) => setState(e.target.value)}
            />
            <InputField
              id={`${id}-city`}
              label="Ciudad"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <InputField
              id={`${id}-address`}
              label="Dirección"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <InputField
              id={`${id}-complement`}
              label="Apto o torre (opcional)"
              value={complement}
              onChange={(e) => setComplement(e.target.value)}
            />
            <InputField
              id={`${id}-receiver`}
              label="Quién recibe (opcional)"
              value={receiverName}
              onChange={(e) => setReceiverName(e.target.value)}
            />
            <Button
              type="submit"
              variant="primary"
              disabled={loading || !address || !city || !state}
            >
              {loading ? 'Buscando…' : 'Guardar ubicación'}
            </Button>
            <p role="status">{message}</p>
          </form>
        </ModalBody>
      </Modal>
    </div>
  )
}

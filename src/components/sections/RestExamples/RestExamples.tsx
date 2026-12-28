import { useEffect, useState } from 'react'
import { gql } from '@faststore/core/api'
import type {
  MyClientProfileQuery,
  MyClientProfileQueryVariables,
  TrmTodayQuery,
  TrmTodayQueryVariables,
} from '@faststore/core/api'
import { useLazyQuery_unstable as useLazyQuery } from '@faststore/core/experimental'
import styles from './RestExamples.module.scss'

export const MY_CLIENT_PROFILE = gql(`
  query MyClientProfile {
    getMyClientProfile {
      found
      firstName
      isNewsletterOptIn
    }
  }
`)

export const TRM_TODAY = gql(`
  query TrmToday {
    getTrm {
      value
      validFrom
    }
  }
`)

const formatCop = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 2,
})

/** Interno: navegador → GraphQL → resolver con App Key → Master Data. */
function InternalService() {
  const [failed, setFailed] = useState(false)
  const [load, { data }] = useLazyQuery<
    MyClientProfileQuery,
    MyClientProfileQueryVariables
  >(MY_CLIENT_PROFILE, {})

  useEffect(() => {
    // useLazyQuery no guarda el fallo de `load` en su `error`: hay que
    // capturarlo aquí o la tarjeta se queda en "Cargando…" para siempre.
    load({}).catch(() => setFailed(true))
  }, [load])

  const profile = data?.getMyClientProfile

  return (
    <article>
      <h3>Interno: Master Data</h3>
      {failed && <p role="alert">No se pudo consultar Master Data.</p>}
      {!data && !failed && <p>Cargando…</p>}
      {data && !profile && <p>Inicia sesión para ver tus datos.</p>}
      {profile && !profile.found && (
        <p>Hay sesión, pero ese correo no está en Master Data (CL).</p>
      )}
      {profile?.found && (
        <p>
          Hola, <strong>{profile.firstName ?? 'cliente'}</strong>.{' '}
          {profile.isNewsletterOptIn
            ? 'Recibes nuestras novedades.'
            : 'Aún no recibes nuestras novedades.'}
        </p>
      )}
    </article>
  )
}

/** Externo: navegador → GraphQL → resolver sin clave → datos.gov.co. */
function ExternalService() {
  const [failed, setFailed] = useState(false)
  const [load, { data }] = useLazyQuery<
    TrmTodayQuery,
    TrmTodayQueryVariables
  >(TRM_TODAY, {})

  useEffect(() => {
    load({}).catch(() => setFailed(true))
  }, [load])

  const trm = data?.getTrm

  return (
    <article>
      <h3>Externo: TRM oficial</h3>
      {failed && <p role="alert">No se pudo consultar la TRM.</p>}
      {!data && !failed && <p>Cargando…</p>}
      {data && !trm && <p>No hay TRM disponible.</p>}
      {trm && (
        <p>
          1 dólar = <strong>{formatCop.format(trm.value)}</strong>, vigente
          desde el {trm.validFrom.split('-').reverse().join('/')}.
        </p>
      )}
    </article>
  )
}

export interface RestExamplesProps {
  title?: string
}

/**
 * NIVEL 3 · REST interno y REST externo, lado a lado.
 * Este componente no sabe cuál es cuál: para él todo es GraphQL. La diferencia
 * (dominio, credenciales y permisos) está en cada resolver. Cada tarjeta tiene
 * su propia query para que, si un servicio falla, el otro se siga viendo.
 */
export default function RestExamples({
  title = 'Un servicio interno y uno externo',
}: RestExamplesProps) {
  return (
    <section className="section layout__section">
      <div className={`layout__content ${styles.restExamples}`}>
        <h2>{title}</h2>
        <div data-rest-cards>
          <InternalService />
          <ExternalService />
        </div>
      </div>
    </section>
  )
}

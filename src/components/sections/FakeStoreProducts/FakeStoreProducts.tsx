import { useEffect } from 'react'
import { gql } from '@faststore/core/api'
import type {
  FakeStoreProductsQuery,
  FakeStoreProductsQueryVariables,
} from '@faststore/core/api'
import { useLazyQuery_unstable as useLazyQuery } from '@faststore/core/experimental'
import styles from './FakeStoreProducts.module.scss'

// gql va a nivel de módulo: el build lo extrae para generar tipos y persistir
// la query. El nombre de la operación debe ser único en todo el proyecto.
export const FAKE_STORE_PRODUCTS = gql(`
  query FakeStoreProducts {
    getProducts {
      id
      title
      price
      description
      image
      rating {
        rate
        count
      }
    }
  }
`)

/**
 * NIVEL 3 · Consumir desde el navegador una extensión de API de terceros.
 * Camino: este componente → GraphQL de FastStore → resolver → fakestoreapi.com
 */
export default function FakeStoreProducts() {
  const [getProducts, { data, error }] = useLazyQuery<
    FakeStoreProductsQuery,
    FakeStoreProductsQueryVariables
  >(FAKE_STORE_PRODUCTS, {})

  useEffect(() => {
    // El error ya queda disponible abajo; se captura para no dejar la promesa suelta.
    getProducts({}).catch(() => undefined)
  }, [getProducts])

  const products = data?.getProducts ?? []

  return (
    <section className="section layout__section">
      <div className={`layout__content ${styles.fakeStoreProducts}`}>
        <h2>Productos desde una API externa</h2>
        {error && <p role="alert">No se pudieron cargar los productos.</p>}
        {!data && !error && <p>Cargando…</p>}
        <ul>
          {products.map((product) => (
            <li key={product.id}>
              {/* Dominio externo: no pasa por el optimizador de imágenes de VTEX. */}
              <img src={product.image} alt="" loading="lazy" />
              <h3>{product.title}</h3>
              <p>USD {product.price}</p>
              {product.rating && (
                <p>
                  ★ {product.rating.rate} ({product.rating.count})
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

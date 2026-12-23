import { useDynamicContent } from '@faststore/core'
import type { LandingProduct } from '../../../dynamicContent'
import styles from './ProductHero.module.scss'

/**
 * NIVEL 3 · Contenido dinámico resuelto en el servidor.
 * Los datos los trae src/dynamicContent/index.ts al generar la página, así que
 * llegan en el HTML (bueno para SEO). Compáralo con FakeStoreProducts, que los
 * pide desde el navegador.
 */
export default function ProductHero() {
  const { data } = useDynamicContent<LandingProduct[]>()

  if (!Array.isArray(data) || !data.length) return null

  return (
    <section className="section layout__section">
      <div className={`layout__content ${styles.productHero}`}>
        {data.map((item) => (
          <article key={item.id}>
            <img src={item.image} alt="" loading="lazy" />
            <div>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

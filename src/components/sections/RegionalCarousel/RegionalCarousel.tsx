import { Carousel, Hero, HeroHeader, HeroImage } from '@faststore/ui'
import {
  Image_unstable as Image,
  sessionStore_unstable as sessionStore,
  useSession_unstable as useSession,
} from '@faststore/core/experimental'
import type { ImageItem } from '../ImageHero/ImageHero'
import styles from './RegionalCarousel.module.scss'

export interface RegionalCarouselProps {
  title?: string
  ubigeo?: string
  image?: ImageItem[]
}

/**
 * NIVEL 2 · Contenido según la ubicación del comprador.
 * Muestra el carrusel solo si el `ubigeo` configurado en el CMS coincide con
 * el código postal de la sesión.
 *
 * La versión anterior hacía createSessionStore() dentro del componente: eso
 * crea un store paralelo que el resto de la tienda no ve. Hay que usar siempre
 * useSession / sessionStore de core.
 */
export default function RegionalCarousel({
  title,
  ubigeo,
  image = [],
}: RegionalCarouselProps) {
  const session = useSession()
  const items = image.filter((item) => item?.src)

  if (!ubigeo || !items.length) return null

  if (session.postalCode !== ubigeo) {
    // Ayuda para aprender: solo existe en `yarn dev`, nunca en producción.
    return process.env.NODE_ENV === 'development' ? (
      <div className="layout__content">
        <button
          type="button"
          onClick={() =>
            sessionStore.set({ ...sessionStore.read(), postalCode: ubigeo })
          }
        >
          [dev] Simular ubicación {ubigeo} para ver «{title}»
        </button>
      </div>
    ) : null
  }

  return (
    <section className="section layout__section">
      <div className={`layout__content ${styles.regionalCarousel}`}>
        {title && <h2>{title}</h2>}
        <Carousel
          id={`regional-${ubigeo}`}
          itemsPerPage={1}
          infiniteMode={false}
          controls="complete"
        >
          {items.map((item) => (
            <Hero key={item.src} variant="secondary">
              <HeroImage>
                <Image
                  src={item.src}
                  alt={item.alt ?? ''}
                  width={720}
                  height={480}
                />
              </HeroImage>
              <HeroHeader
                title={item.link?.text ?? item.alt ?? ''}
                subtitle=""
                link={item.link?.url}
                linkText={item.link?.url ? 'Ver más' : undefined}
                linkTargetBlank={item.link?.linkTargetBlank}
              />
            </Hero>
          ))}
        </Carousel>
      </div>
    </section>
  )
}

import { Hero, HeroHeader, HeroImage } from '@faststore/ui'
import { Image_unstable as Image } from '@faststore/core/experimental'
import styles from './ImageHero.module.scss'

export interface ImageItem {
  src: string
  alt: string
  link?: { text?: string; url?: string; linkTargetBlank?: boolean }
}

export interface ImageHeroProps {
  title?: string
  Mensaje?: string
  image?: ImageItem[]
}

/**
 * NIVEL 1 · Composición de componentes de @faststore/ui con datos del CMS.
 *
 * Unifica tres copias casi idénticas de los proyectos anteriores. En index.tsx
 * se registra con los nombres que ya usa el CMS, así el contenido existente
 * sigue funcionando sin mantener el código repetido.
 */
export default function ImageHero({ title, Mensaje, image }: ImageHeroProps) {
  const item = image?.[0]

  // El contenido del CMS puede venir incompleto: nunca asumir image[0].
  if (!item?.src) return null

  return (
    <section className={`section layout__section ${styles.imageHero}`}>
      <Hero variant="secondary">
        <HeroImage>
          <Image src={item.src} alt={item.alt ?? ''} width={720} height={480} />
        </HeroImage>
        <HeroHeader
          title={Mensaje ?? title ?? ''}
          subtitle={item.link?.text ?? ''}
          link={item.link?.url}
          linkText={item.link?.url ? 'Ver más' : undefined}
          linkTargetBlank={item.link?.linkTargetBlank}
        />
      </Hero>
    </section>
  )
}

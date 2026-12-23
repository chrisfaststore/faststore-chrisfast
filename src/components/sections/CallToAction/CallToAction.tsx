import styles from './CallToAction.module.scss'

export interface CallToActionProps {
  title: string
  link: { text: string; url: string }
}

/**
 * NIVEL 1 · Sección nueva mínima.
 * Las props son exactamente los campos del esquema en cms/faststore/sections.json.
 */
export default function CallToAction({ title, link }: CallToActionProps) {
  return (
    <section className={`section layout__section ${styles.callToAction}`}>
      <div className="layout__content">
        <h2>{title}</h2>
        {link?.url && <a href={link.url}>{link.text}</a>}
      </div>
    </section>
  )
}

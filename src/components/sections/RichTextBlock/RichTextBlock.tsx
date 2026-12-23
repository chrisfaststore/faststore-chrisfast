import { RichText } from '@faststore/core'
import styles from './RichTextBlock.module.scss'

export interface RichTextBlockProps {
  TextSection?: string
}

/**
 * NIVEL 1 · Texto enriquecido del CMS.
 * El widget guarda un JSON (Draft.js); RichText de core lo convierte a HTML.
 */
export default function RichTextBlock({ TextSection }: RichTextBlockProps) {
  if (!TextSection) return null

  return (
    <section className="section layout__section">
      <div className={`layout__content ${styles.richTextBlock}`}>
        <RichText content={TextSection} />
      </div>
    </section>
  )
}

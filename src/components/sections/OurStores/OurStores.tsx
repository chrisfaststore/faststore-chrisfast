import { useState } from 'react'
import { Button, SelectField } from '@faststore/ui'
import styles from './OurStores.module.scss'

export interface OurStoresProps {
  title: string
  description: string
}

type Store = { name: string; address: string }

// Datos de ejemplo. En un proyecto real vendrían del CMS o de una extensión de API.
const STORES: Record<string, Record<string, Store[]>> = {
  Antioquia: {
    Medellín: [{ name: 'Tienda El Poblado', address: 'Calle 10 # 43-12' }],
    'La Estrella': [{ name: 'Tienda Sur', address: 'Parque principal' }],
  },
  Cundinamarca: {
    Bogotá: [
      { name: 'Tienda Chapinero', address: 'Carrera 13 # 60-20' },
      { name: 'Tienda Usaquén', address: 'Calle 119 # 6-15' },
    ],
  },
}

const toOptions = (values: string[]) =>
  Object.fromEntries(['', ...values].map((v) => [v, v || 'Selecciona…']))

/** NIVEL 1 · Sección nueva con estado: dos selectores dependientes. */
export default function OurStores({ title, description }: OurStoresProps) {
  const [state, setState] = useState('')
  const [city, setCity] = useState('')
  const [results, setResults] = useState<Store[]>([])

  return (
    <section className="section layout__section">
      <div className={`layout__content ${styles.ourStores}`}>
        <h2>{title}</h2>
        <p>{description}</p>

        <div data-our-stores-form>
          <SelectField
            id="our-stores-state"
            label="Departamento"
            options={toOptions(Object.keys(STORES))}
            value={state}
            onChange={(e) => {
              setState(e.target.value)
              setCity('')
              setResults([])
            }}
          />
          <SelectField
            id="our-stores-city"
            label="Ciudad"
            options={toOptions(Object.keys(STORES[state] ?? {}))}
            value={city}
            disabled={!state}
            onChange={(e) => setCity(e.target.value)}
          />
          <Button
            variant="secondary"
            disabled={!city}
            onClick={() => setResults(STORES[state]?.[city] ?? [])}
          >
            Buscar tienda
          </Button>
        </div>

        <ul aria-live="polite">
          {results.map((store) => (
            <li key={store.name}>
              <strong>{store.name}</strong> · {store.address}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

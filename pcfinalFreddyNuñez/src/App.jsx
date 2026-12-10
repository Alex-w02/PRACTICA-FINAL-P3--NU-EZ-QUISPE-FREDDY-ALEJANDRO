import { useEffect, useMemo, useState } from 'react'
import FALLBACK_UNIVERSITIES from './universidades-peru.json'
import './App.css'

const UNIVERSITIES_API =
  'http://universities.hipolabs.com/search?country=Peru'

function normalizeText(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.2 4.2" />
    </svg>
  )
}

function UniversityIcon() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="m4 15 16-9 16 9-16 9-16-9Z" />
      <path d="M10 19v9c5.8 4.7 14.2 4.7 20 0v-9M36 15v11" />
    </svg>
  )
}

function App() {
  const [universities, setUniversities] = useState(FALLBACK_UNIVERSITIES)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [isSampleData, setIsSampleData] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadUniversities() {
      setLoading(true)

      try {
        const response = await fetch(UNIVERSITIES_API, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`La API respondió con el estado ${response.status}.`)
        }

        const data = await response.json()

        if (!Array.isArray(data)) {
          throw new Error('La respuesta de la API no tiene el formato esperado.')
        }

        setUniversities(data)
        setIsSampleData(false)
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setUniversities(FALLBACK_UNIVERSITIES)
          setIsSampleData(true)
          console.error('No se pudo consultar la API de universidades.', requestError)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadUniversities()

    return () => controller.abort()
  }, [reloadKey])

  const filteredUniversities = useMemo(() => {
    const term = normalizeText(search.trim())
    const indexedUniversities = universities.map((university, index) => ({
      university,
      index,
    }))

    if (!term) return indexedUniversities

    return indexedUniversities.filter(({ university }) => {
      const searchableFields = [
        university.name,
        university.country,
        university['state-province'],
        ...(university.domains ?? []),
        ...(university.web_pages ?? []),
      ]

      return searchableFields.some((field) =>
        normalizeText(field ?? '').includes(term),
      )
    })
  }, [search, universities])

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="UniPerú, inicio">
          <span className="brand-mark">
            <UniversityIcon />
          </span>
          <span>Uni<span className="brand-accent">Perú</span></span>
        </a>
        <span className="topbar-label">Directorio universitario</span>
      </header>

      <main>
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <span className="eyebrow"><span className="status-dot" /> EXPLORA · COMPARA · ELIGE</span>
            <h1 id="page-title">
              Encuentra tu lugar
              <br />
              <span>en la universidad.</span>
            </h1>
            <p className="hero-description">
              Explora universidades del Perú y descubre opciones para tu
              próximo gran paso.
            </p>
          </div>
        </section>

        <section className="search-section" aria-label="Buscar universidades">
          <label className="search-label" htmlFor="university-search">
            ¿Qué universidad estás buscando?
          </label>
          <div className="search-box">
            <SearchIcon />
            <input
              id="university-search"
              type="search"
              placeholder="Escribe un nombre, ciudad o dominio..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              autoComplete="off"
            />
            {search && (
              <button
                className="clear-search"
                type="button"
                onClick={() => setSearch('')}
                aria-label="Limpiar búsqueda"
              >
                Limpiar
              </button>
            )}
          </div>
          <p className="search-hint">
            Prueba con el nombre de una universidad o una palabra clave.
          </p>
        </section>

        <section className="results-section" aria-labelledby="results-title">
          <div className="results-heading">
            <div>
              <p className="section-kicker">DIRECTORIO DE PERÚ</p>
              <h2 id="results-title">Universidades</h2>
            </div>
            <div className="results-meta">
              {!loading && isSampleData && (
                <button
                  className="retry-button"
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                >
                  Actualizar lista
                </button>
              )}
              {!loading && filteredUniversities.length > 0 && (
                <span className="results-count" aria-live="polite">
                  {search
                    ? `${filteredUniversities.length} de ${universities.length}`
                    : `${universities.length} instituciones`}
                </span>
              )}
            </div>
          </div>

          {loading && (
            <div className="message-card loading-card" role="status">
              <span className="loader" />
              <span>
                {isSampleData
                  ? 'Mostrando el directorio local mientras consultamos la API...'
                  : 'Actualizando universidades...'}
              </span>
            </div>
          )}

          {!loading && filteredUniversities.length === 0 && (
            <div className="message-card empty-card" role="status">
              <span className="empty-icon"><SearchIcon /></span>
              <div>
                <strong>
                  {universities.length === 0
                    ? 'No hay universidades para mostrar'
                    : 'No encontramos resultados'}
                </strong>
                <p>
                  {universities.length === 0
                    ? 'La API no devolvió instituciones en esta consulta.'
                    : 'Prueba con otro nombre o revisa la búsqueda.'}
                </p>
              </div>
            </div>
          )}

          {filteredUniversities.length > 0 && (
            <div className="university-grid">
              {filteredUniversities.map(({ university, index }) => {
                const website = university.web_pages?.[0]
                const domain = university.domains?.[0]
                const stableId =
                  domain || website || `${university.name}-${index}`

                return (
                  <article
                    className="university-card"
                    key={`${university.name}-${stableId}`}
                  >
                    <div className="card-topline">
                      <span className="card-icon"><UniversityIcon /></span>
                      <span className="country-tag">{university.country}</span>
                    </div>
                    <h3>{university.name}</h3>
                    <p className="university-location">
                      {university['state-province'] || 'Perú'}
                    </p>
                    {website ? (
                      <a
                        className="website-link"
                        href={website}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Visitar sitio web <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <span className="website-unavailable">Sitio web no disponible</span>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </section>

      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#" aria-label="UniPerú, inicio">
          <span className="brand-mark"><UniversityIcon /></span>
          <span>Uni<span className="brand-accent">Perú</span></span>
        </a>
        <p>Datos proporcionados por Universities API · Proyecto frontend</p>
      </footer>
    </div>
  )
}

export default App

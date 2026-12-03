import { AnimatePresence, motion } from 'framer-motion'
import { AboutPlace } from './components/AboutPlace'
import { ActivityGrid } from './components/ActivityGrid'
import { Hero } from './components/Hero'
import { ReviewsPanel } from './components/ReviewsPanel'
import { WeatherPanel } from './components/WeatherPanel'
import { useVacationExplorer } from './hooks/useVacationExplorer'

function App() {
  const {
    query,
    setQuery,
    suggestions,
    suggestionsLoading,
    place,
    weather,
    about,
    activities,
    reviews,
    explore,
    exploreByName,
    reset,
  } = useVacationExplorer()

  const heroImage = about.data?.imageUrl
  const isExploring = place !== null

  return (
    <div className="min-h-screen bg-paper">
      <Hero
        query={query}
        onQueryChange={setQuery}
        suggestions={suggestions}
        suggestionsLoading={suggestionsLoading}
        onSelect={explore}
        onInspire={exploreByName}
        heroImage={heroImage}
        isExploring={isExploring}
        placeName={place ? `${place.name}, ${place.country}` : undefined}
      />

      <AnimatePresence>
        {isExploring && (
          <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="mx-auto flex max-w-5xl justify-end px-6 pt-6">
              <button
                onClick={reset}
                className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 px-4 py-2 text-sm font-medium text-ink/60 transition hover:border-ink/25 hover:text-ink"
              >
                ← Search another place
              </button>
            </div>

            <WeatherPanel status={weather.status} data={weather.data} error={weather.error} />
            <AboutPlace status={about.status} data={about.data} />
            <ActivityGrid status={activities.status} data={activities.data} />
            <ReviewsPanel reviews={reviews} />

            <Footer />
          </motion.main>
        )}
      </AnimatePresence>

      {!isExploring && <Footer />}
    </div>
  )
}

function Footer() {
  return (
    <footer className="mx-auto max-w-5xl px-6 py-10 text-center text-xs text-ink/40">
      <p>
        100% static — no server, no API keys, no database. Data from{' '}
        <a className="underline hover:text-ink/60" href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Open-Meteo
        </a>
        ,{' '}
        <a className="underline hover:text-ink/60" href="https://www.wikipedia.org/" target="_blank" rel="noreferrer">
          Wikipedia
        </a>{' '}
        and{' '}
        <a
          className="underline hover:text-ink/60"
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          OpenStreetMap
        </a>
        , fetched straight from your browser.
      </p>
    </footer>
  )
}

export default App

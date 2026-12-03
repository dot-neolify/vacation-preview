import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { describePlace, type GeoResult } from '../lib/geocoding'

const INSPIRATION = ['Lisbon', 'Kyoto', 'Reykjavik', 'Cape Town', 'Banff', 'Marrakech']

interface HeroProps {
  query: string
  onQueryChange: (q: string) => void
  suggestions: GeoResult[]
  suggestionsLoading: boolean
  onSelect: (place: GeoResult) => void
  onInspire: (name: string) => void
  heroImage?: string
  isExploring: boolean
  placeName?: string
}

export function Hero({
  query,
  onQueryChange,
  suggestions,
  suggestionsLoading,
  onSelect,
  onInspire,
  heroImage,
  isExploring,
  placeName,
}: HeroProps) {
  const [focused, setFocused] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const showSuggestions = focused && suggestions.length > 0

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <section
      className={`relative overflow-hidden transition-[min-height] duration-700 ease-out ${
        isExploring ? 'min-h-[52vh]' : 'min-h-[88vh]'
      }`}
    >
      {/* background */}
      <div className="absolute inset-0 bg-ink">
        <AnimatePresence mode="wait">
          {heroImage ? (
            <motion.img
              key={heroImage}
              src={heroImage}
              alt=""
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              className="h-full w-full object-cover"
            />
          ) : (
            <motion.div
              key="gradient"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full w-full bg-[radial-gradient(ellipse_at_top_left,_var(--color-sunset)_0%,_transparent_55%),radial-gradient(ellipse_at_bottom_right,_var(--color-lagoon)_0%,_transparent_50%),var(--color-ink)]"
            />
          )}
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/40 to-ink/90" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
      </div>

      {/* floating decorative blobs for the idle state */}
      {!heroImage && (
        <>
          <div className="animate-float absolute -left-16 top-24 h-72 w-72 rounded-full bg-sunset/20 blur-3xl" />
          <div
            className="animate-float absolute -right-10 bottom-10 h-80 w-80 rounded-full bg-lagoon/20 blur-3xl"
            style={{ animationDelay: '1.5s' }}
          />
        </>
      )}

      <div className="relative z-10 mx-auto flex h-full max-w-4xl flex-col items-center justify-center px-6 pb-10 pt-24 text-center">
        <AnimatePresence mode="wait">
          {!isExploring ? (
            <motion.div
              key="idle-copy"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium text-white/90 backdrop-blur-sm">
                ✨ Live weather · real places to go · zero backend
              </span>
              <h1 className="mt-6 font-display text-5xl font-medium leading-[1.05] text-white sm:text-7xl">
                Where to next?
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-balance text-lg text-white/75">
                Type any city, region, or country. We'll pull live weather, real things to do
                nearby, and traveler impressions — straight from public APIs, no server in sight.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="result-copy"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-medium uppercase tracking-wider text-white/80 backdrop-blur-sm">
                Vacation preview
              </span>
              <h1 className="mt-4 font-display text-4xl font-medium text-white sm:text-6xl">
                {placeName}
              </h1>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={containerRef} className="relative mt-8 w-full max-w-xl">
          <div className="flex items-center gap-2 rounded-2xl border border-white/20 bg-white/95 p-2 shadow-2xl shadow-black/30 backdrop-blur">
            <svg
              className="ml-2 h-5 w-5 flex-shrink-0 text-ink/40"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-5.2-5.2m1.7-5.3a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onFocus={() => setFocused(true)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return
                if (suggestions[0]) onSelect(suggestions[0])
                else if (query.trim()) onInspire(query.trim())
              }}
              placeholder="Try Lisbon, Kyoto, Banff…"
              className="w-full bg-transparent py-2 text-base text-ink placeholder:text-ink/40 focus:outline-none"
            />
            {suggestionsLoading && (
              <div className="mr-2 h-4 w-4 flex-shrink-0 animate-spin rounded-full border-2 border-ink/20 border-t-sunset" />
            )}
          </div>

          <AnimatePresence>
            {showSuggestions && (
              <motion.ul
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-black/5 bg-white text-left shadow-2xl"
              >
                {suggestions.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(s)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-paper-soft"
                    >
                      <span className="text-lg">📍</span>
                      <span>
                        <span className="block font-medium text-ink">{s.name}</span>
                        <span className="block text-sm text-ink/55">{describePlace(s)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        {!isExploring && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm text-white/60">
            <span>Try:</span>
            {INSPIRATION.map((place) => (
              <button
                key={place}
                onClick={() => onInspire(place)}
                className="rounded-full border border-white/15 px-3 py-1 text-white/80 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
              >
                {place}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

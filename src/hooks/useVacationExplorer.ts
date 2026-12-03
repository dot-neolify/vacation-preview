import { useCallback, useEffect, useRef, useState } from 'react'
import { type Activity, fetchActivities } from '../lib/activities'
import { type GeoResult, searchPlaces } from '../lib/geocoding'
import { generateDemoReviews } from '../lib/reviews'
import { type PlaceSummary, fetchPlaceSummary } from '../lib/wikipedia'
import { type WeatherData, fetchWeather } from '../lib/weather'

export type SectionStatus = 'idle' | 'loading' | 'success' | 'error'

interface Section<T> {
  status: SectionStatus
  data?: T
  error?: string
}

const idleSection: Section<never> = { status: 'idle' }

export function useVacationExplorer() {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<GeoResult[]>([])
  const [suggestionsLoading, setSuggestionsLoading] = useState(false)

  const [place, setPlace] = useState<GeoResult | null>(null)
  const [weather, setWeather] = useState<Section<WeatherData>>(idleSection)
  const [about, setAbout] = useState<Section<PlaceSummary | null>>(idleSection)
  const [activities, setActivities] = useState<Section<Activity[]>>(idleSection)
  const [reviews, setReviews] = useState<ReturnType<typeof generateDemoReviews>>([])

  const suggestAbort = useRef<AbortController | null>(null)
  const destinationAbort = useRef<AbortController | null>(null)

  // debounced autocomplete
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([])
      setSuggestionsLoading(false)
      return
    }
    setSuggestionsLoading(true)
    const timer = setTimeout(() => {
      suggestAbort.current?.abort()
      const controller = new AbortController()
      suggestAbort.current = controller
      searchPlaces(query, controller.signal)
        .then((results) => {
          setSuggestions(results)
          setSuggestionsLoading(false)
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return
          setSuggestions([])
          setSuggestionsLoading(false)
        })
    }, 350)
    return () => clearTimeout(timer)
  }, [query])

  const explore = useCallback((selected: GeoResult) => {
    destinationAbort.current?.abort()
    const controller = new AbortController()
    destinationAbort.current = controller
    const { signal } = controller

    setPlace(selected)
    setSuggestions([])
    setQuery(`${selected.name}${selected.country ? `, ${selected.country}` : ''}`)

    setWeather({ status: 'loading' })
    setAbout({ status: 'loading' })
    setActivities({ status: 'loading' })
    setReviews(generateDemoReviews(selected.name))

    fetchWeather(selected.latitude, selected.longitude, selected.timezone, signal)
      .then((data) => setWeather({ status: 'success', data }))
      .catch((err) => {
        if (err?.name === 'AbortError') return
        setWeather({ status: 'error', error: err.message ?? 'Weather failed to load.' })
      })

    fetchPlaceSummary(`${selected.name} ${selected.country ?? ''}`.trim(), signal)
      .then((data) => setAbout({ status: 'success', data }))
      .catch((err) => {
        if (err?.name === 'AbortError') return
        setAbout({ status: 'error', error: 'No overview found for this place.' })
      })

    fetchActivities(selected.latitude, selected.longitude, signal)
      .then((data) => setActivities({ status: 'success', data }))
      .catch((err) => {
        if (err?.name === 'AbortError') return
        setActivities({ status: 'error', error: err.message ?? 'Activities failed to load.' })
      })
  }, [])

  const exploreByName = useCallback(
    async (name: string) => {
      setQuery(name)
      try {
        const results = await searchPlaces(name)
        if (results[0]) explore(results[0])
      } catch {
        // ignore — user can still type manually
      }
    },
    [explore],
  )

  const reset = useCallback(() => {
    destinationAbort.current?.abort()
    setPlace(null)
    setQuery('')
    setSuggestions([])
    setWeather(idleSection)
    setAbout(idleSection)
    setActivities(idleSection)
    setReviews([])
  }, [])

  return {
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
  }
}

export interface GeoResult {
  id: number
  name: string
  country: string
  countryCode?: string
  admin1?: string
  latitude: number
  longitude: number
  timezone: string
  population?: number
}

interface RawGeoResult {
  id: number
  name: string
  country?: string
  country_code?: string
  admin1?: string
  latitude: number
  longitude: number
  timezone: string
  population?: number
}

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<GeoResult[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
  url.searchParams.set('name', trimmed)
  url.searchParams.set('count', '6')
  url.searchParams.set('language', 'en')
  url.searchParams.set('format', 'json')

  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error('Could not look up that place right now.')
  const data = await res.json()

  const results: RawGeoResult[] = data.results ?? []
  return results.map((r) => ({
    id: r.id,
    name: r.name,
    country: r.country ?? '',
    countryCode: r.country_code,
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
    timezone: r.timezone,
    population: r.population,
  }))
}

export function describePlace(place: GeoResult): string {
  const parts = [place.admin1, place.country].filter(
    (p): p is string => Boolean(p) && p !== place.name,
  )
  return parts.join(', ')
}

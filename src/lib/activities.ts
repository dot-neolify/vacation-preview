export interface Activity {
  id: number
  name: string
  category: ActivityCategory
  distanceKm: number
}

export type ActivityCategory =
  | 'museum'
  | 'viewpoint'
  | 'historic'
  | 'nature'
  | 'landmark'
  | 'beach'
  | 'other'

const CATEGORY_META: Record<ActivityCategory, { emoji: string; label: string }> = {
  museum: { emoji: '🖼️', label: 'Museum & culture' },
  viewpoint: { emoji: '🔭', label: 'Viewpoint' },
  historic: { emoji: '🏛️', label: 'Historic site' },
  nature: { emoji: '🌳', label: 'Park & nature' },
  landmark: { emoji: '📍', label: 'Landmark' },
  beach: { emoji: '🏖️', label: 'Beach & coast' },
  other: { emoji: '✨', label: 'Worth a look' },
}

export function activityMeta(category: ActivityCategory) {
  return CATEGORY_META[category]
}

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.openstreetmap.ru/api/interpreter',
]

function buildQuery(lat: number, lon: number, radiusMeters: number): string {
  const around = `around:${radiusMeters},${lat},${lon}`
  return `
    [out:json][timeout:20];
    (
      node["tourism"~"^(attraction|museum|viewpoint|gallery|zoo|theme_park|artwork)$"](${around});
      node["historic"](${around});
      node["leisure"~"^(park|garden|nature_reserve)$"](${around});
      node["natural"~"^(beach|peak|waterfall)$"](${around});
    );
    out center 60;
  `.trim()
}

function categorize(tags: Record<string, string>): ActivityCategory {
  if (tags.tourism === 'museum' || tags.tourism === 'gallery') return 'museum'
  if (tags.tourism === 'viewpoint') return 'viewpoint'
  if (tags.historic) return 'historic'
  if (tags.natural === 'beach') return 'beach'
  if (tags.leisure || tags.natural === 'peak' || tags.natural === 'waterfall') return 'nature'
  if (tags.tourism === 'attraction' || tags.tourism === 'artwork' || tags.tourism === 'zoo' || tags.tourism === 'theme_park')
    return 'landmark'
  return 'other'
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.asin(Math.sqrt(a))
}

interface OverpassElement {
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

async function queryOverpass(query: string, signal?: AbortSignal): Promise<OverpassElement[]> {
  let lastError: unknown
  for (const endpoint of OVERPASS_ENDPOINTS) {
    const timeoutSignal = AbortSignal.timeout(9000)
    const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: combinedSignal,
      })
      if (!res.ok) throw new Error(`Overpass mirror responded with ${res.status}`)
      const data = await res.json()
      return data.elements ?? []
    } catch (err) {
      if (signal?.aborted) throw err
      lastError = err
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Could not load nearby activities right now.')
}

export async function fetchActivities(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<Activity[]> {
  // widen the search radius once if a tight radius comes back empty (rural areas)
  for (const radius of [15000, 40000]) {
    const query = buildQuery(latitude, longitude, radius)
    const elements = await queryOverpass(query, signal)

    const seen = new Set<string>()
    const activities: Activity[] = []
    for (const el of elements) {
      const name = el.tags?.name
      if (!name || seen.has(name)) continue
      const lat = el.lat ?? el.center?.lat
      const lon = el.lon ?? el.center?.lon
      if (lat === undefined || lon === undefined) continue
      seen.add(name)
      activities.push({
        id: el.id,
        name,
        category: categorize(el.tags ?? {}),
        distanceKm: haversineKm(latitude, longitude, lat, lon),
      })
    }

    if (activities.length > 0) {
      return activities.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 12)
    }
  }
  return []
}

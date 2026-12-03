export interface PlaceSummary {
  title: string
  extract: string
  imageUrl?: string
  pageUrl?: string
}

async function findTitle(query: string, signal?: AbortSignal): Promise<string | null> {
  const url = new URL('https://en.wikipedia.org/w/api.php')
  url.searchParams.set('action', 'query')
  url.searchParams.set('list', 'search')
  url.searchParams.set('srsearch', query)
  url.searchParams.set('srlimit', '1')
  url.searchParams.set('format', 'json')
  url.searchParams.set('origin', '*')

  const res = await fetch(url, { signal })
  if (!res.ok) return null
  const data = await res.json()
  return data?.query?.search?.[0]?.title ?? null
}

export async function fetchPlaceSummary(
  query: string,
  signal?: AbortSignal,
): Promise<PlaceSummary | null> {
  const title = await findTitle(query, signal)
  if (!title) return null

  const res = await fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
    { signal },
  )
  if (!res.ok) return null
  const data = await res.json()
  if (data.type === 'disambiguation' || !data.extract) return null

  return {
    title: data.title,
    extract: data.extract,
    imageUrl: data.originalimage?.source ?? data.thumbnail?.source,
    pageUrl: data.content_urls?.desktop?.page,
  }
}

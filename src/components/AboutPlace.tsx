import type { SectionStatus } from '../hooks/useVacationExplorer'
import type { PlaceSummary } from '../lib/wikipedia'
import { ErrorNote, SectionShell, SkeletonBlock } from './SectionShell'

interface AboutPlaceProps {
  status: SectionStatus
  data?: PlaceSummary | null
}

export function AboutPlace({ status, data }: AboutPlaceProps) {
  return (
    <SectionShell icon="📖" title="About this place" subtitle="Summarized from Wikipedia" delay={0.05}>
      {status === 'loading' && (
        <div className="space-y-3">
          <SkeletonBlock className="h-4 w-full" />
          <SkeletonBlock className="h-4 w-full" />
          <SkeletonBlock className="h-4 w-2/3" />
        </div>
      )}

      {status === 'error' && (
        <ErrorNote message="Could not reach Wikipedia right now." />
      )}

      {status === 'success' && !data && (
        <ErrorNote message="No Wikipedia overview matched this place — try a more specific name." />
      )}

      {status === 'success' && data && (
        <div>
          <p className="text-lg leading-relaxed text-ink/80">{data.extract}</p>
          {data.pageUrl && (
            <a
              href={data.pageUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-sunset hover:underline"
            >
              Read more on Wikipedia ↗
            </a>
          )}
        </div>
      )}
    </SectionShell>
  )
}

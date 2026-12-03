import { motion } from 'framer-motion'
import { activityMeta, type Activity } from '../lib/activities'
import type { SectionStatus } from '../hooks/useVacationExplorer'
import { ErrorNote, SectionShell, SkeletonBlock } from './SectionShell'

interface ActivityGridProps {
  status: SectionStatus
  data?: Activity[]
}

export function ActivityGrid({ status, data }: ActivityGridProps) {
  return (
    <SectionShell
      icon="🧭"
      title="Things to do nearby"
      subtitle="Real points of interest from OpenStreetMap"
      delay={0.1}
    >
      {status === 'loading' && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-28" />
          ))}
        </div>
      )}

      {status === 'error' && (
        <ErrorNote message="Could not load nearby activities — OpenStreetMap's Overpass API may be busy. Try again shortly." />
      )}

      {status === 'success' && data && data.length === 0 && (
        <ErrorNote message="No tagged points of interest found nearby in OpenStreetMap for this exact spot." />
      )}

      {status === 'success' && data && data.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {data.map((activity, i) => {
            const meta = activityMeta(activity.category)
            return (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.04, 0.4) }}
                className="flex flex-col gap-2 rounded-2xl border border-ink/5 bg-white p-4 shadow-sm shadow-ink/5 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="text-2xl">{meta.emoji}</span>
                <span className="font-medium leading-snug text-ink">{activity.name}</span>
                <span className="text-xs text-ink/50">
                  {meta.label} · {activity.distanceKm < 1
                    ? `${Math.round(activity.distanceKm * 1000)} m`
                    : `${activity.distanceKm.toFixed(1)} km`}{' '}
                  away
                </span>
              </motion.div>
            )
          })}
        </div>
      )}
    </SectionShell>
  )
}

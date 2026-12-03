import { motion } from 'framer-motion'
import type { SectionStatus } from '../hooks/useVacationExplorer'
import { describeWeatherCode, formatDay, type WeatherData } from '../lib/weather'
import { ErrorNote, SectionShell, SkeletonBlock } from './SectionShell'

interface WeatherPanelProps {
  status: SectionStatus
  data?: WeatherData
  error?: string
}

export function WeatherPanel({ status, data, error }: WeatherPanelProps) {
  return (
    <SectionShell icon="🌦️" title="Weather right now" subtitle="Live from Open-Meteo, updated per request">
      {status === 'loading' && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
          <SkeletonBlock className="col-span-2 h-40 sm:col-span-2" />
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-40" />
          ))}
        </div>
      )}

      {status === 'error' && <ErrorNote message={error ?? 'Weather is unavailable right now.'} />}

      {status === 'success' && data && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
          <CurrentCard data={data} />
          {data.daily.slice(1, 6).map((day, i) => {
            const style = describeWeatherCode(day.weatherCode)
            return (
              <motion.div
                key={day.date}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-ink/5 bg-white px-3 py-5 text-center shadow-sm shadow-ink/5"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-ink/45">
                  {formatDay(day.date, i + 1)}
                </span>
                <span className="text-3xl">{style.emoji}</span>
                <span className="text-sm font-medium text-ink">
                  {Math.round(day.max)}°{' '}
                  <span className="text-ink/40">{Math.round(day.min)}°</span>
                </span>
                {day.precipitationProbability > 20 && (
                  <span className="text-xs text-lagoon-dark">
                    💧 {Math.round(day.precipitationProbability)}%
                  </span>
                )}
              </motion.div>
            )
          })}
        </div>
      )}
    </SectionShell>
  )
}

function CurrentCard({ data }: { data: WeatherData }) {
  const style = describeWeatherCode(data.current.weatherCode)
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="col-span-2 flex flex-col justify-between rounded-2xl bg-gradient-to-br from-ink to-ink-soft px-5 py-5 text-white shadow-lg shadow-ink/20 sm:col-span-2"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-white/60">Now</p>
        <p className="mt-1 text-sm text-white/75">{style.label}</p>
      </div>
      <div className="mt-4 flex items-end justify-between">
        <span className="font-display text-5xl font-medium">
          {Math.round(data.current.temperature)}°
        </span>
        <span className="text-3xl">{style.emoji}</span>
      </div>
      <p className="mt-2 text-xs text-white/60">
        Wind {Math.round(data.current.windSpeed)} km/h · {data.current.isDay ? 'Daytime' : 'Night'}
      </p>
    </motion.div>
  )
}

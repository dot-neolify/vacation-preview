import { motion } from 'framer-motion'
import type { DemoReview } from '../lib/reviews'
import { SectionShell } from './SectionShell'

interface ReviewsPanelProps {
  reviews: DemoReview[]
}

export function ReviewsPanel({ reviews }: ReviewsPanelProps) {
  if (reviews.length === 0) return null

  return (
    <SectionShell icon="💬" title="Traveler impressions" delay={0.15}>
      <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-amber/15 px-4 py-1.5 text-sm font-medium text-ink/70">
        <span>⚠️</span> Sample content — illustrative demo reviews, not real traveler data
      </div>
      <div className="rail -mx-6 flex snap-x gap-4 overflow-x-auto px-6 pb-4">
        {reviews.map((review, i) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="w-72 flex-shrink-0 snap-start rounded-2xl border border-ink/5 bg-white p-5 shadow-sm shadow-ink/5"
          >
            <div className="flex items-center gap-3">
              <img
                src={`https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(review.avatarSeed)}&backgroundColor=ffe8d6,ffd8a8,caf0f8`}
                alt=""
                className="h-10 w-10 flex-shrink-0 rounded-full bg-paper-soft"
              />
              <div>
                <p className="font-medium text-ink">{review.name}</p>
                <p className="text-xs text-ink/45">{review.daysAgo} days ago</p>
              </div>
            </div>
            <Stars rating={review.rating} />
            <p className="mt-2 text-sm leading-relaxed text-ink/70">{review.text}</p>
          </motion.div>
        ))}
      </div>
    </SectionShell>
  )
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="mt-3 flex gap-0.5 text-amber">
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < rating ? 'opacity-100' : 'opacity-20'}>
          ★
        </span>
      ))}
    </div>
  )
}

import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

interface SectionShellProps {
  icon: string
  title: string
  subtitle?: string
  children: ReactNode
  delay?: number
}

export function SectionShell({ icon, title, subtitle, children, delay = 0 }: SectionShellProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay }}
      className="mx-auto w-full max-w-5xl px-6 py-10"
    >
      <div className="mb-6 flex items-start gap-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <h2 className="font-display text-2xl font-medium text-ink sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-1 text-ink/55">{subtitle}</p>}
        </div>
      </div>
      {children}
    </motion.section>
  )
}

export function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div className={`skeleton-light rounded-2xl ${className}`} />
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink/15 bg-paper-soft/60 px-5 py-4 text-sm text-ink/60">
      {message}
    </div>
  )
}

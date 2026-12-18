import { motion } from 'framer-motion'

/** Animated isometric building. `color` is any CSS color. */
export default function IsoBlock({
  floors = 4,
  color = 'var(--primary)',
  activeFloor,
  className,
}: {
  floors?: number
  color?: string
  activeFloor?: number
  className?: string
}) {
  const fh = 22
  const step = 26
  const baseY = 170
  const cx = 100

  return (
    <svg viewBox="0 0 200 220" className={className} style={{ color }} aria-hidden>
      <ellipse cx={cx} cy={baseY + 52} rx="78" ry="16" fill="currentColor" opacity="0.12" />
      {Array.from({ length: floors }).map((_, i) => {
        const y = baseY - i * step
        const isActive = activeFloor === i
        return (
          <motion.g
            key={i}
            initial={{ y: -60, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 110, damping: 13, delay: i * 0.14 }}
          >
            <path d={`M${cx - 60} ${y} L${cx} ${y + 30} L${cx} ${y + 30 + fh} L${cx - 60} ${y + fh} Z`} fill="currentColor" fillOpacity="0.55" />
            <path d={`M${cx + 60} ${y} L${cx} ${y + 30} L${cx} ${y + 30 + fh} L${cx + 60} ${y + fh} Z`} fill="currentColor" fillOpacity="0.3" />
            <motion.path
              d={`M${cx} ${y - 30} L${cx + 60} ${y} L${cx} ${y + 30} L${cx - 60} ${y} Z`}
              fill="currentColor"
              fillOpacity={isActive ? 1 : 0.85}
              animate={isActive ? { fillOpacity: [1, 0.55, 1] } : undefined}
              transition={isActive ? { duration: 1.8, repeat: Infinity } : undefined}
            />
            {[-40, -22, -4].map((dx) => (
              <rect key={dx} x={cx + dx - 6} y={y + 12 + (dx + 40) * 0.5} width="7" height="9" rx="1.5" fill="white" fillOpacity="0.55" transform={`skewY(26)`} style={{ transformOrigin: `${cx}px ${y}px` }} />
            ))}
          </motion.g>
        )
      })}
    </svg>
  )
}
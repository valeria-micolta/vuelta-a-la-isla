/**
 * Format a number as Colombian Peso: $1.200.000
 */
export function formatCOP(amount) {
  if (amount == null) return '$0'
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `$${formatted}`
}

/**
 * Compact format for dashboard: $1.2M or $450K
 */
export function formatCOPCompact(amount) {
  if (amount == null) return '$0'
  if (amount >= 1_000_000) {
    const m = amount / 1_000_000
    return `$${m % 1 === 0 ? m : m.toFixed(1)}M`
  }
  if (amount >= 1_000) {
    const k = amount / 1_000
    return `$${k % 1 === 0 ? k : k.toFixed(0)}K`
  }
  return formatCOP(amount)
}

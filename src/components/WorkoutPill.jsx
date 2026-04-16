const WORKOUT_STYLES = {
  'Long run':     { bg: '#7DA4DB', text: '#fff' },
  'Short run':    { bg: '#7DA4DB', text: '#fff' },
  'Intervalos':   { bg: '#6B8FCC', text: '#fff' },
  'Fuerza':       { bg: '#A7C47C', text: '#fff' },
  'Funcional':    { bg: '#A7C47C', text: '#fff' },
  'Barre pilates':{ bg: '#BF91A3', text: '#fff' },
  'Descanso':     { bg: '#D6BCA2', text: '#fff' },
}

export default function WorkoutPill({ type, detail }) {
  const style = WORKOUT_STYLES[type] || { bg: '#D6BCA2', text: '#fff' }
  const label = detail ? `${type} · ${detail}` : type
  return (
    <span
      className="inline-flex items-center px-3 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap"
      style={{ background: style.bg, color: style.text }}
    >
      {label}
    </span>
  )
}

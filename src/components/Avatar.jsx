const AVATAR_DARK = {
  '#E8C0D0': '#7A2E4A',
  '#B8C8E0': '#1A3A6B',
  '#C8D8B0': '#3A5A20',
  '#EDD96A': '#5A4200',
}

export default function Avatar({ name, color, size = 42 }) {
  const initial = name ? name[0].toUpperCase() : '?'
  const textColor = AVATAR_DARK[color] || '#1A1612'
  return (
    <div
      className="flex items-center justify-center rounded-full shrink-0 font-semibold"
      style={{
        width: size,
        height: size,
        background: color || '#E8C0D0',
        color: textColor,
        fontSize: size * 0.38,
      }}
    >
      {initial}
    </div>
  )
}

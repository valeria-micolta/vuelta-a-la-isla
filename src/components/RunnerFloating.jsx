export default function RunnerFloating({ width = 180, style, className }) {
  return (
    <svg
      width={width}
      viewBox="0 0 220 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ pointerEvents: 'none', ...style }}
      className={className}
    >
      {/* Large organic blob behind runner */}
      <ellipse cx="95" cy="148" rx="82" ry="38" transform="rotate(-22 95 148)" fill="#E8C0D0" />

      {/* Oversized floating sneaker - upper left */}
      <path d="M8 72 Q5 58 18 52 L38 45 Q55 40 72 44 L92 42 Q105 43 106 55 L104 68 Q95 76 78 80 L32 84 Q12 82 8 72Z" fill="#E8C0D0" stroke="#1A1612" strokeWidth="1.8" />
      {/* Sole line */}
      <path d="M12 74 L98 66" stroke="#1A1612" strokeWidth="1.2" />
      {/* Laces */}
      <path d="M22 70 L68 60" stroke="#EDD96A" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M24 77 L60 68" stroke="#EDD96A" strokeWidth="2" strokeLinecap="round" />
      {/* Toe cap circle accent */}
      <circle cx="100" cy="56" r="6" fill="#EDD96A" stroke="#1A1612" strokeWidth="1.5" />

      {/* Runner head */}
      <circle cx="148" cy="68" r="15" fill="#E8C9B0" stroke="#1A1612" strokeWidth="1.8" />
      {/* Hair – short dark */}
      <path d="M133 64 Q135 50 150 52 Q162 54 161 65 L157 60 Q149 53 139 55 Q133 58 134 64Z" fill="#1A1612" />

      {/* Torso – terracotta */}
      <path d="M135 83 L138 118 L155 116 L152 83 Q147 78 142 79Z" fill="#C85C3E" stroke="#1A1612" strokeWidth="1.5" strokeLinejoin="round" />

      {/* Right arm – raised, holding something */}
      <line x1="151" y1="90" x2="168" y2="62" stroke="#E8C9B0" strokeWidth="8" strokeLinecap="round" />
      <line x1="151" y1="90" x2="168" y2="62" stroke="#1A1612" strokeWidth="1.5" strokeLinecap="round" />
      {/* Left arm – swinging back */}
      <line x1="138" y1="90" x2="120" y2="106" stroke="#E8C9B0" strokeWidth="8" strokeLinecap="round" />
      <line x1="138" y1="90" x2="120" y2="106" stroke="#1A1612" strokeWidth="1.5" strokeLinecap="round" />

      {/* Left leg – forward */}
      <path d="M141 115 Q130 132 118 140 Q114 148 108 152" stroke="#D0C0A8" strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M141 115 Q130 132 118 140 Q114 148 108 152" stroke="#1A1612" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      {/* Left shoe */}
      <path d="M108 152 Q101 158 97 154 Q94 151 100 148Z" fill="#1A1612" />

      {/* Right leg – back */}
      <path d="M149 115 Q160 132 166 148 Q168 155 172 158" stroke="#D0C0A8" strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M149 115 Q160 132 166 148 Q168 155 172 158" stroke="#1A1612" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      {/* Right shoe */}
      <path d="M172 158 Q178 162 182 158 Q183 154 176 153Z" fill="#1A1612" />

      {/* Floating small box – right */}
      <rect x="184" y="93" width="28" height="28" rx="3" fill="#EDD96A" stroke="#1A1612" strokeWidth="1.8" />
      <line x1="184" y1="107" x2="212" y2="107" stroke="#1A1612" strokeWidth="1.2" />
      <line x1="198" y1="93" x2="198" y2="121" stroke="#1A1612" strokeWidth="1.2" />

      {/* Small floating accent dots */}
      <circle cx="174" cy="40" r="4.5" fill="#EDD96A" />
      <circle cx="186" cy="54" r="3" fill="#C85C3E" />
      <circle cx="115" cy="38" r="2.5" fill="#1A1612" opacity="0.3" />
    </svg>
  )
}

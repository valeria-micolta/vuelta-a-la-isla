export default function RunnerHome({ width = 120, style, className }) {
  return (
    <svg
      width={width}
      viewBox="0 0 260 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ pointerEvents: 'none', ...style }}
      className={className}
    >
      {/* Large soft circle blob behind scene */}
      <circle cx="158" cy="128" r="88" fill="#E8C0D0" opacity="0.45" />

      {/* Clouds */}
      <path d="M28 52 Q28 42 38 42 Q40 34 50 36 Q54 30 62 32 Q70 28 74 36 Q82 34 84 42 Q90 42 90 50 Q90 58 82 58 L36 58 Q28 58 28 52Z" fill="#FAF7F4" stroke="#1A1612" strokeWidth="1.4" />
      <path d="M183 36 Q184 28 192 28 Q194 22 202 24 Q210 20 214 28 Q220 26 222 34 Q227 35 226 41 Q226 47 220 47 L188 47 Q182 47 183 36Z" fill="#FAF7F4" stroke="#1A1612" strokeWidth="1.4" />

      {/* House – body */}
      <rect x="92" y="118" width="102" height="72" rx="4" fill="#D8CFC4" stroke="#1A1612" strokeWidth="1.8" />
      {/* Roof */}
      <path d="M86 122 L143 90 L200 122Z" fill="#C85C3E" stroke="#1A1612" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Chimney */}
      <rect x="152" y="93" width="13" height="22" fill="#1A1612" rx="1" />
      {/* Window */}
      <rect x="114" y="130" width="30" height="30" rx="3" fill="#EDD96A" stroke="#1A1612" strokeWidth="1.5" />
      <line x1="114" y1="145" x2="144" y2="145" stroke="#1A1612" strokeWidth="1.2" />
      <line x1="129" y1="130" x2="129" y2="160" stroke="#1A1612" strokeWidth="1.2" />
      {/* Door */}
      <rect x="160" y="148" width="24" height="42" rx="3" fill="#1A1612" />
      <circle cx="178" cy="170" r="3" fill="#EDD96A" />

      {/* Bushes */}
      <ellipse cx="88" cy="188" rx="22" ry="15" fill="#6B7C5C" stroke="#1A1612" strokeWidth="1.5" />
      <ellipse cx="106" cy="186" rx="18" ry="14" fill="#5A6B4B" stroke="#1A1612" strokeWidth="1.5" />
      <ellipse cx="200" cy="188" rx="20" ry="14" fill="#6B7C5C" stroke="#1A1612" strokeWidth="1.5" />
      <ellipse cx="217" cy="186" rx="16" ry="13" fill="#5A6B4B" stroke="#1A1612" strokeWidth="1.5" />

      {/* Runner – leaping over house */}
      {/* Head */}
      <circle cx="148" cy="42" r="14" fill="#E8C9B0" stroke="#1A1612" strokeWidth="1.8" />
      {/* Hair + flowing scarf */}
      <path d="M134 38 Q128 26 140 21 Q152 19 158 27 L155 37" fill="#1A1612" />
      <path d="M134 38 Q122 42 114 50 Q118 53 126 46" fill="#1A1612" />

      {/* Torso – terracotta */}
      <path d="M136 56 L138 86 L154 84 L152 56 Q147 51 144 52Z" fill="#C85C3E" stroke="#1A1612" strokeWidth="1.5" strokeLinejoin="round" />

      {/* Right arm – forward-up */}
      <line x1="152" y1="63" x2="170" y2="50" stroke="#E8C9B0" strokeWidth="8" strokeLinecap="round" />
      <line x1="152" y1="63" x2="170" y2="50" stroke="#1A1612" strokeWidth="1.5" strokeLinecap="round" />
      {/* Left arm – back */}
      <line x1="138" y1="63" x2="120" y2="73" stroke="#E8C9B0" strokeWidth="8" strokeLinecap="round" />
      <line x1="138" y1="63" x2="120" y2="73" stroke="#1A1612" strokeWidth="1.5" strokeLinecap="round" />

      {/* Left leg – forward extended */}
      <path d="M140 84 Q124 97 107 106" stroke="#D0C0A8" strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M140 84 Q124 97 107 106" stroke="#1A1612" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M107 106 Q100 112 96 108 Q94 104 100 101Z" fill="#1A1612" />

      {/* Right leg – back, kicked up */}
      <path d="M150 84 Q163 90 172 84 Q178 77 175 68" stroke="#D0C0A8" strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M150 84 Q163 90 172 84 Q178 77 175 68" stroke="#1A1612" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M175 68 Q181 62 187 66 Q189 70 183 72Z" fill="#1A1612" />
    </svg>
  )
}

export default function RunnerNature({ width = 140, style, className }) {
  return (
    <svg
      width={width}
      viewBox="0 0 240 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ pointerEvents: 'none', ...style }}
      className={className}
    >
      {/* Ground line */}
      <path d="M0 158 Q60 153 120 156 Q180 159 240 155" stroke="#1A1612" strokeWidth="2" fill="none" />

      {/* Rock left */}
      <path d="M18 157 Q13 132 28 120 Q44 112 60 120 Q72 128 70 157Z" fill="#D0C4B4" stroke="#1A1612" strokeWidth="1.5" />
      <path d="M44 157 Q40 138 54 128 Q68 122 80 130 Q90 138 88 157Z" fill="#C4B8A8" stroke="#1A1612" strokeWidth="1.5" />
      {/* Rock shadow detail */}
      <path d="M28 145 Q38 140 55 148" stroke="#1A1612" strokeWidth="1" opacity="0.3" />

      {/* Spiky plants – left */}
      <path d="M8 158 Q3 142 14 134 Q18 144 8 158Z" fill="#6B7C5C" />
      <path d="M18 158 Q12 140 24 131 Q27 143 18 158Z" fill="#6B7C5C" />
      <path d="M13 158 Q6 143 17 133 Q20 144 13 158Z" fill="#C85C3E" opacity="0.65" />

      {/* Big mushroom tree – right */}
      <circle cx="196" cy="97" r="38" fill="#D0C4B4" stroke="#1A1612" strokeWidth="1.5" />
      <rect x="188" y="132" width="14" height="26" rx="3" fill="#C4B8A8" stroke="#1A1612" strokeWidth="1.5" />
      {/* Small mushroom – far right */}
      <circle cx="226" cy="110" r="21" fill="#E8C0D0" stroke="#1A1612" strokeWidth="1.5" />
      <rect x="221" y="129" width="10" height="18" rx="2" fill="#D0BFB0" stroke="#1A1612" strokeWidth="1.5" />

      {/* Right plants */}
      <path d="M210 158 Q204 141 216 132 Q220 144 210 158Z" fill="#6B7C5C" />
      <path d="M222 158 Q216 142 228 134 Q231 146 222 158Z" fill="#6B7C5C" />

      {/* Runner – center, heading right */}
      {/* Head */}
      <circle cx="118" cy="72" r="14" fill="#E8C9B0" stroke="#1A1612" strokeWidth="1.8" />
      {/* Ponytail flying back */}
      <path d="M132 68 Q142 63 150 70 Q142 78 134 74Z" fill="#1A1612" />
      {/* Hair top */}
      <path d="M104 68 Q106 56 119 56 Q129 57 131 66" fill="#1A1612" />

      {/* Torso – terracotta */}
      <path d="M106 86 L108 118 L124 116 L122 86 Q117 81 114 82Z" fill="#C85C3E" stroke="#1A1612" strokeWidth="1.5" strokeLinejoin="round" />

      {/* Right arm – forward */}
      <line x1="122" y1="93" x2="140" y2="105" stroke="#E8C9B0" strokeWidth="8" strokeLinecap="round" />
      <line x1="122" y1="93" x2="140" y2="105" stroke="#1A1612" strokeWidth="1.5" strokeLinecap="round" />
      {/* Left arm – back with floating disc */}
      <line x1="108" y1="93" x2="90" y2="103" stroke="#E8C9B0" strokeWidth="8" strokeLinecap="round" />
      <line x1="108" y1="93" x2="90" y2="103" stroke="#1A1612" strokeWidth="1.5" strokeLinecap="round" />
      {/* Disc / frisbee */}
      <ellipse cx="80" cy="106" rx="14" ry="5.5" fill="#EDD96A" stroke="#1A1612" strokeWidth="1.5" transform="rotate(-8 80 106)" />

      {/* Left leg – forward */}
      <path d="M110 116 Q97 132 84 143 Q80 150 76 154" stroke="#D0C0A8" strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M110 116 Q97 132 84 143 Q80 150 76 154" stroke="#1A1612" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M76 154 Q70 160 66 156 Q64 153 70 150Z" fill="#1A1612" />

      {/* Right leg – back */}
      <path d="M122 116 Q132 132 138 148 Q140 154 144 158" stroke="#D0C0A8" strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M122 116 Q132 132 138 148 Q140 154 144 158" stroke="#1A1612" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M144 158 Q150 162 154 158 Q156 154 149 152Z" fill="#1A1612" />
    </svg>
  )
}

export default function SegmentedControl({ options, value, onChange }) {
  return (
    <div className="flex bg-[#F0EDE8] rounded-2xl p-1 gap-1">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className="flex-1 py-2 px-3 rounded-xl text-[13px] font-medium transition-all duration-150"
          style={
            value === opt.value
              ? { background: '#EDD96A', color: '#1A1612' }
              : { background: 'transparent', color: 'rgba(26,22,18,0.5)' }
          }
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

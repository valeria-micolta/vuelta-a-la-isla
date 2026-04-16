import { NavLink } from 'react-router-dom'

const TABS = [
  { path: '/', label: 'Inicio', icon: HomeIcon },
  { path: '/entreno', label: 'Entreno', icon: ActivityIcon },
  { path: '/itinerario', label: 'Itinerario', icon: CalendarIcon },
  { path: '/gastos', label: 'Gastos', icon: CreditCardIcon },
  { path: '/maleta', label: 'Maleta', icon: BriefcaseIcon },
]

export default function BottomNav() {
  return (
    <div className="bottom-nav">
      <div
        className="mx-2 mb-2 flex items-stretch rounded-2xl overflow-hidden"
        style={{
          background: 'rgba(241,240,245,0.92)',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
        }}
      >
        {TABS.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className="flex flex-1 flex-col items-center justify-center py-2 px-1 transition-all duration-150 relative"
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <div
                    className="absolute inset-x-1 inset-y-1 rounded-xl"
                    style={{ background: '#EDD96A' }}
                  />
                )}
                <div className="relative z-10 flex flex-col items-center gap-0.5 py-1">
                  <Icon
                    className="w-5 h-5"
                    style={{ color: isActive ? '#1A1612' : 'rgba(26,22,18,0.45)' }}
                  />
                  <span
                    className="text-[10px] leading-none"
                    style={{
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? '#1A1612' : 'rgba(26,22,18,0.45)',
                    }}
                  >
                    {label}
                  </span>
                </div>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </div>
  )
}

function HomeIcon({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  )
}

function ActivityIcon({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  )
}

function CalendarIcon({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  )
}

function CreditCardIcon({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
      <line x1="1" y1="10" x2="23" y2="10"/>
    </svg>
  )
}

function BriefcaseIcon({ className, style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
    </svg>
  )
}

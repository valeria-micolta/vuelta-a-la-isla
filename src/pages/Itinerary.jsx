import { useState, useEffect } from 'react'
import { collection, getDocs, query, orderBy } from 'firebase/firestore'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { db } from '../firebase'

const TRIP_DAYS = [
  { date: '2025-04-24', label: 'Jueves 24', sub: 'Llegada a San Andrés' },
  { date: '2025-04-25', label: 'Viernes 25', sub: 'Preparación carrera' },
  { date: '2025-04-26', label: 'Sábado 26 🏃', sub: '¡Día de carrera!' },
  { date: '2025-04-27', label: 'Domingo 27', sub: 'Regreso' },
]

const DEFAULT_PINS = [
  {
    id: 'hotel',
    title: 'Hotel',
    lat: 12.5440,
    lng: -81.7185,
    pinType: 'hotel',
    notes: 'Alojamiento del grupo',
  },
  {
    id: 'start',
    title: 'Salida carrera',
    lat: 12.5350,
    lng: -81.7200,
    pinType: 'race',
    notes: 'Vuelta a la Isla 32K',
  },
  {
    id: 'airport',
    title: 'Aeropuerto',
    lat: 12.5836,
    lng: -81.7113,
    pinType: 'airport',
    notes: 'Gustavo Rojas Pinilla',
  },
]

const PIN_COLORS = {
  hotel: '#EDD96A',
  race: '#EB7D62',
  airport: '#B8C8E0',
  default: '#A8D4CC',
}

function makeIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="
      width:28px;height:28px;border-radius:50% 50% 50% 0;
      background:${color};transform:rotate(-45deg);
      border:2px solid rgba(0,0,0,0.15);
      box-shadow:0 2px 6px rgba(0,0,0,0.2);
    "></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  })
}

export default function Itinerary() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState('2025-04-26')

  useEffect(() => { loadEntries() }, [])

  async function loadEntries() {
    setLoading(true)
    try {
      const snap = await getDocs(
        query(collection(db, 'itinerary'), orderBy('day'), orderBy('time'))
      )
      const data = []
      snap.forEach((d) => data.push({ id: d.id, ...d.data() }))
      setEntries(data)
    } finally {
      setLoading(false)
    }
  }

  const entriesByDay = {}
  entries.forEach((e) => {
    if (!entriesByDay[e.day]) entriesByDay[e.day] = []
    entriesByDay[e.day].push(e)
  })

  // Map pins from entries + defaults
  const mapPins = [...DEFAULT_PINS]
  entries.forEach((e) => {
    if (e.lat && e.lng) {
      mapPins.push({
        id: e.id,
        title: e.title,
        lat: e.lat,
        lng: e.lng,
        pinType: e.pinType || 'default',
        notes: e.notes,
      })
    }
  })

  return (
    <div className="scrollable-content">
      <div className="px-5 pt-12 pb-4">
        <h1 className="text-[28px] font-semibold text-dark">Itinerario</h1>
        <p className="text-[13px] text-[rgba(26,22,18,0.5)] mt-1">
          San Andrés Island · 24–27 Abril
        </p>
      </div>

      {/* Map */}
      <div className="mx-5 mb-5 rounded-3xl overflow-hidden" style={{ height: 220, zIndex: 1 }}>
        <MapContainer
          center={[12.55, -81.72]}
          zoom={13}
          style={{ width: '100%', height: '100%' }}
          zoomControl={false}
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {mapPins.map((pin) => (
            <Marker
              key={pin.id}
              position={[pin.lat, pin.lng]}
              icon={makeIcon(PIN_COLORS[pin.pinType] || PIN_COLORS.default)}
            >
              <Popup>
                <strong>{pin.title}</strong>
                {pin.notes && <><br /><span style={{ fontSize: 12 }}>{pin.notes}</span></>}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Map legend */}
      <div className="px-5 mb-5 flex gap-3 flex-wrap">
        {[
          { type: 'hotel', label: 'Hotel' },
          { type: 'race', label: 'Carrera' },
          { type: 'airport', label: 'Aeropuerto' },
        ].map(({ type, label }) => (
          <div key={type} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ background: PIN_COLORS[type] }} />
            <span className="text-[12px] text-[rgba(26,22,18,0.6)]">{label}</span>
          </div>
        ))}
      </div>

      {/* Day cards */}
      <div className="px-5 flex flex-col gap-3 pb-4">
        {TRIP_DAYS.map(({ date, label, sub }) => {
          const dayEntries = entriesByDay[date] || []
          const isExpanded = expanded === date
          return (
            <div key={date} className="bg-[#F1F0F5] rounded-3xl overflow-hidden">
              <button
                className="w-full flex items-center justify-between p-4"
                onClick={() => setExpanded(isExpanded ? null : date)}
              >
                <div className="text-left">
                  <p className="font-semibold text-[15px] text-dark">{label}</p>
                  <p className="text-[12px] text-[rgba(26,22,18,0.5)]">{sub}</p>
                </div>
                <div className="flex items-center gap-2">
                  {dayEntries.length > 0 && (
                    <span
                      className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                      style={{ background: '#EDD96A', color: '#1A1612' }}
                    >
                      {dayEntries.length}
                    </span>
                  )}
                  <svg
                    width="20" height="20" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2.5"
                    style={{
                      transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 200ms',
                      color: 'rgba(26,22,18,0.4)',
                    }}
                  >
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 flex flex-col gap-2">
                  {loading ? (
                    <div className="h-12 bg-[#E8E4DE] rounded-2xl animate-pulse" />
                  ) : dayEntries.length === 0 ? (
                    <div className="text-center py-4 text-[rgba(26,22,18,0.4)] text-[13px]">
                      Sin eventos para este día
                    </div>
                  ) : (
                    dayEntries.map((entry) => (
                      <div key={entry.id} className="flex gap-3 bg-white rounded-2xl p-3">
                        <div className="flex flex-col items-center pt-0.5">
                          <span className="text-[12px] font-medium text-[rgba(26,22,18,0.5)] whitespace-nowrap">
                            {entry.time}
                          </span>
                          <div className="flex-1 w-px bg-[#E8E4DE] mt-1" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-[14px] text-dark">{entry.title}</p>
                          {entry.location && (
                            <p className="text-[12px] text-[rgba(26,22,18,0.5)] flex items-center gap-1 mt-0.5">
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                                <circle cx="12" cy="10" r="3"/>
                              </svg>
                              {entry.location}
                            </p>
                          )}
                          {entry.notes && (
                            <p className="text-[12px] text-[rgba(26,22,18,0.4)] mt-1 italic">{entry.notes}</p>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

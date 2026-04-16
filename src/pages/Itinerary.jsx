import { useState, useEffect } from 'react'
import { collection, getDocs, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { db } from '../firebase'

const TRIP_DAYS = [
  { date: '2026-04-24', label: 'Viernes 24', sub: 'Llegada a San Andrés' },
  { date: '2026-04-25', label: 'Sábado 25', sub: 'Preparación carrera' },
  { date: '2026-04-26', label: 'Domingo 26 🏃', sub: '¡Día de carrera!' },
  { date: '2026-04-27', label: 'Lunes 27', sub: 'Regreso' },
]

const DEFAULT_PINS = [
  { id: 'hotel', title: '🏨 Hotel', lat: 12.5440, lng: -81.7185, pinType: 'hotel', notes: 'Alojamiento del grupo' },
  { id: 'start', title: '🏁 Salida carrera', lat: 12.5350, lng: -81.7200, pinType: 'race', notes: 'Vuelta a la Isla 32K' },
  { id: 'airport', title: '✈️ Aeropuerto', lat: 12.5836, lng: -81.7113, pinType: 'airport', notes: 'Gustavo Rojas Pinilla' },
]

const PIN_COLORS = {
  hotel:   '#F4A0C0',  // pink
  race:    '#EDD96A',  // yellow
  airport: '#7DA4DB',  // blue
  food:    '#6BBF6B',  // green
  other:   '#B0B0B0',  // gray
}

const PIN_EMOJIS = { hotel: '🏨', race: '🏁', airport: '✈️', food: '🍽️', other: '📍' }

function makeIcon(color, emoji) {
  return L.divIcon({
    className: '',
    html: `<div style="
      width:34px;height:34px;border-radius:50%;
      background:${color};
      border:2.5px solid rgba(0,0,0,0.18);
      box-shadow:0 2px 8px rgba(0,0,0,0.22);
      display:flex;align-items:center;justify-content:center;
      font-size:16px;line-height:1;
    ">${emoji}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -36],
  })
}

const EMPTY_FORM = { day: '2026-04-26', time: '', title: '', location: '', notes: '', lat: '', lng: '', pinType: 'other' }

export default function Itinerary() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState('2026-04-26')
  const [showAddForm, setShowAddForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { loadEntries() }, [])

  async function loadEntries() {
    setLoading(true)
    try {
      const snap = await getDocs(collection(db, 'itinerary'))
      const data = []
      snap.forEach((d) => data.push({ id: d.id, ...d.data() }))
      // Sort client-side to avoid composite index requirement
      data.sort((a, b) => {
        if (a.day !== b.day) return a.day.localeCompare(b.day)
        return (a.time || '').localeCompare(b.time || '')
      })
      setEntries(data)
    } catch (err) {
      console.error('loadEntries', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleDeleteEntry(id) {
    if (!window.confirm('¿Eliminar este evento?')) return
    await deleteDoc(doc(db, 'itinerary', id))
    setEntries(prev => prev.filter(e => e.id !== id))
  }

  async function handleAddEvent(e) {
    e.preventDefault()
    if (!form.title.trim() || !form.time) return
    setSubmitting(true)
    try {
      await addDoc(collection(db, 'itinerary'), {
        day: form.day,
        time: form.time,
        title: form.title.trim(),
        location: form.location.trim() || null,
        notes: form.notes.trim() || null,
        lat: form.lat ? parseFloat(form.lat) : null,
        lng: form.lng ? parseFloat(form.lng) : null,
        pinType: form.pinType,
        createdAt: serverTimestamp(),
      })
      setForm(EMPTY_FORM)
      setShowAddForm(false)
      await loadEntries()
    } finally {
      setSubmitting(false)
    }
  }

  const entriesByDay = {}
  entries.forEach((e) => {
    if (!entriesByDay[e.day]) entriesByDay[e.day] = []
    entriesByDay[e.day].push(e)
  })

  const mapPins = [...DEFAULT_PINS]
  entries.forEach((e) => {
    if (e.lat && e.lng) {
      mapPins.push({ id: e.id, title: `${PIN_EMOJIS[e.pinType] || '📍'} ${e.title}`, lat: e.lat, lng: e.lng, pinType: e.pinType || 'other', notes: e.notes })
    }
  })

  return (
    <div className="scrollable-content">
      <div className="px-5 pt-12 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-extrabold text-dark">Itinerario</h1>
          <p className="text-[13px] text-[rgba(26,22,18,0.5)] mt-1">San Andrés Island · 24–27 Abril 2026</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl font-semibold text-[13px] text-dark"
          style={{ background: '#EDD96A' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Agregar
        </button>
      </div>

      {/* Map */}
      <div className="mx-5 mb-4 rounded-3xl overflow-hidden" style={{ height: 220, zIndex: 1 }}>
        <MapContainer center={[12.55, -81.72]} zoom={13} style={{ width: '100%', height: '100%' }} zoomControl={false} scrollWheelZoom={false}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            subdomains="abcd"
          />
          {mapPins.map((pin) => (
            <Marker key={pin.id} position={[pin.lat, pin.lng]} icon={makeIcon(PIN_COLORS[pin.pinType] || PIN_COLORS.other, PIN_EMOJIS[pin.pinType] || '📍')}>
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
          { type: 'hotel', label: '🏨 Hotel' },
          { type: 'race', label: '🏁 Carrera' },
          { type: 'airport', label: '✈️ Aeropuerto' },
          { type: 'food', label: '🍽️ Comida' },
          { type: 'other', label: '📍 Otro' },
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
                  <p className="font-bold text-[15px] text-dark">{label}</p>
                  <p className="text-[12px] text-[rgba(26,22,18,0.5)]">{sub}</p>
                </div>
                <div className="flex items-center gap-2">
                  {dayEntries.length > 0 && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: '#EDD96A', color: '#1A1612' }}>
                      {dayEntries.length}
                    </span>
                  )}
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                    style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 200ms', color: 'rgba(26,22,18,0.4)' }}>
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 flex flex-col gap-2">
                  {loading ? (
                    <div className="h-12 bg-[#E8E4DE] rounded-2xl animate-pulse" />
                  ) : dayEntries.length === 0 ? (
                    <div className="text-center py-4 text-[rgba(26,22,18,0.4)] text-[13px]">Sin eventos para este día</div>
                  ) : (
                    dayEntries.map((entry) => (
                      <div key={entry.id} className="relative flex gap-3 bg-white rounded-2xl p-3">
                        <div className="flex flex-col items-center pt-0.5">
                          <span className="text-[12px] font-semibold text-[rgba(26,22,18,0.5)] whitespace-nowrap">{entry.time}</span>
                          <div className="flex-1 w-px bg-[#E8E4DE] mt-1" />
                        </div>
                        <div className="flex-1 min-w-0 pr-7">
                          <div className="flex items-center gap-1.5">
                            <span>{PIN_EMOJIS[entry.pinType] || '📍'}</span>
                            <p className="font-semibold text-[14px] text-dark">{entry.title}</p>
                          </div>
                          {entry.location && (
                            <p className="text-[12px] text-[rgba(26,22,18,0.5)] flex items-center gap-1 mt-0.5">
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                              </svg>
                              {entry.location}
                            </p>
                          )}
                          {entry.notes && <p className="text-[12px] text-[rgba(26,22,18,0.4)] mt-1 italic">{entry.notes}</p>}
                        </div>
                        <button
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center"
                          style={{ background: '#FEE2E2' }}
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2.5">
                            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
                          </svg>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Add event fullscreen form */}
      {showAddForm && (
        <div
          className="fixed z-[60] bg-[#FAF7F4] flex flex-col"
          style={{ top: 0, left: '50%', right: 'auto', bottom: 0, transform: 'translateX(-50%)', width: '100%', maxWidth: 430 }}
        >
          <div className="flex items-center justify-between px-5 pt-14 pb-4 border-b border-[#E8E4DE] shrink-0">
            <div>
              <h2 className="text-[22px] font-bold text-dark">Nuevo evento</h2>
              <p className="text-[13px] text-[rgba(26,22,18,0.5)] mt-0.5">San Andrés 2026</p>
            </div>
            <button onClick={() => setShowAddForm(false)} className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: '#F1F0F5' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-5 pb-10">
            <form onSubmit={handleAddEvent} className="flex flex-col gap-4">
              {/* Day */}
              <div>
                <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-2 uppercase tracking-wide">Día</label>
                <div className="flex gap-2 flex-wrap">
                  {TRIP_DAYS.map(({ date, label }) => (
                    <button key={date} type="button"
                      onClick={() => setForm(f => ({ ...f, day: date }))}
                      className="px-3 py-2 rounded-2xl text-[13px] font-semibold transition-all"
                      style={{ background: form.day === date ? '#EDD96A' : '#F1F0F5', color: '#1A1612' }}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time */}
              <div>
                <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-1.5 uppercase tracking-wide">Hora</label>
                <input type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} required
                  className="w-full px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A]" />
              </div>

              {/* Title */}
              <div>
                <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-1.5 uppercase tracking-wide">Título</label>
                <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required
                  placeholder="Check-in hotel, Expo carrera…"
                  className="w-full px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A]" />
              </div>

              {/* Location */}
              <div>
                <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-1.5 uppercase tracking-wide">Lugar</label>
                <input type="text" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                  placeholder="Nombre del lugar"
                  className="w-full px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A]" />
              </div>

              {/* Type */}
              <div>
                <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-2 uppercase tracking-wide">Tipo de pin</label>
                <div className="flex gap-2 flex-wrap">
                  {Object.entries(PIN_EMOJIS).map(([type, emoji]) => (
                    <button key={type} type="button"
                      onClick={() => setForm(f => ({ ...f, pinType: type }))}
                      className="px-3 py-2 rounded-2xl text-[13px] font-semibold transition-all flex items-center gap-1"
                      style={{ background: form.pinType === type ? PIN_COLORS[type] : '#F1F0F5', color: '#1A1612' }}>
                      {emoji} {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-1.5 uppercase tracking-wide">Notas (opcional)</label>
                <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="Detalles adicionales…" rows={2}
                  className="w-full px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A] resize-none" />
              </div>

              {/* Lat/Lng */}
              <div>
                <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-2 uppercase tracking-wide">Coordenadas (opcional)</label>
                <div className="flex gap-2">
                  <input type="number" step="any" value={form.lat} onChange={e => setForm(f => ({ ...f, lat: e.target.value }))}
                    placeholder="Lat 12.54…"
                    className="flex-1 px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[14px] outline-none focus:ring-2 focus:ring-[#EDD96A]" />
                  <input type="number" step="any" value={form.lng} onChange={e => setForm(f => ({ ...f, lng: e.target.value }))}
                    placeholder="Lng -81.72…"
                    className="flex-1 px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[14px] outline-none focus:ring-2 focus:ring-[#EDD96A]" />
                </div>
              </div>

              <button type="submit" disabled={submitting}
                className="w-full py-4 rounded-2xl font-bold text-[16px] text-dark"
                style={{ background: '#EDD96A', opacity: submitting ? 0.6 : 1 }}>
                {submitting ? 'Guardando…' : 'Guardar evento'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

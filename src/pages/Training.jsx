import { useState, useEffect } from 'react'
import {
  collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp
} from 'firebase/firestore'
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import SegmentedControl from '../components/SegmentedControl'
import Avatar from '../components/Avatar'
import WorkoutPill from '../components/WorkoutPill'

const TABS = [
  { label: 'Mi plan', value: 'plan' },
  { label: 'Grupo', value: 'grupo' },
  { label: 'Historial', value: 'historial' },
]

const WORKOUT_TYPES = [
  'Long run', 'Short run', 'Intervalos', 'Fuerza',
  'Funcional', 'Barre pilates', 'Descanso',
]

const EFFORT_LABELS = ['', 'Muy fácil', 'Fácil', 'Moderado', 'Duro', 'Máximo']

const EMPTY_FORM = { type: 'Long run', durationMin: '', actualKm: '', effort: 3, notes: '' }

export default function Training() {
  const { user } = useAuth()
  const [tab, setTab] = useState('plan')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [myWorkouts, setMyWorkouts] = useState([])
  const [groupWorkouts, setGroupWorkouts] = useState([])
  const [groupUsers, setGroupUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingWorkout, setEditingWorkout] = useState(null) // null = new entry
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  useEffect(() => { loadData() }, [])

  async function loadData() {
    setLoading(true)
    try {
      const [mySnap, usersSnap, allWkSnap] = await Promise.all([
        getDocs(query(collection(db, 'workouts'), where('userId', '==', user.uid))),
        getDocs(collection(db, 'users')),
        getDocs(query(collection(db, 'workouts'), where('date', '==', format(new Date(), 'yyyy-MM-dd')))),
      ])

      const my = []
      mySnap.forEach((d) => my.push({ id: d.id, ...d.data() }))
      my.sort((a, b) => b.date.localeCompare(a.date))
      setMyWorkouts(my)

      const users = []
      usersSnap.forEach((d) => users.push({ uid: d.id, ...d.data() }))
      setGroupUsers(users)

      const group = {}
      allWkSnap.forEach((d) => { const w = d.data(); group[w.userId] = { id: d.id, ...w } })
      setGroupWorkouts(group)
    } catch (err) {
      console.error('loadData', err)
    } finally {
      setLoading(false)
    }
  }

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const selectedStr = format(selectedDate, 'yyyy-MM-dd')
  // All workouts for the currently selected day (allows multiples)
  const selectedDayWorkouts = myWorkouts.filter((w) => w.date === selectedStr)

  const isRunType = ['Long run', 'Short run', 'Intervalos'].includes(form.type)

  function openNewForm() {
    setForm(EMPTY_FORM)
    setEditingWorkout(null)
    setShowForm(true)
  }

  function openEditForm(workout) {
    setForm({
      type: workout.type || 'Long run',
      durationMin: workout.durationMin?.toString() || '',
      actualKm: workout.actualKm?.toString() || '',
      effort: workout.effort ?? 3,
      notes: workout.notes || '',
    })
    setEditingWorkout(workout)
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingWorkout(null)
    setForm(EMPTY_FORM)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const payload = {
        type: form.type,
        durationMin: form.durationMin ? Number(form.durationMin) : null,
        actualKm: isRunType && form.actualKm ? Number(form.actualKm) : null,
        effort: Number(form.effort),
        notes: form.notes || null,
      }

      if (editingWorkout) {
        // Edit existing — no duplicate created
        await updateDoc(doc(db, 'workouts', editingWorkout.id), payload)
      } else {
        // New entry
        await addDoc(collection(db, 'workouts'), {
          ...payload,
          userId: user.uid,
          date: selectedStr,
          loggedAt: serverTimestamp(),
        })
      }

      closeForm()
      await loadData()
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDeleteWorkout(workout) {
    if (!window.confirm('¿Eliminar este entreno?')) return
    await deleteDoc(doc(db, 'workouts', workout.id))
    setMyWorkouts((prev) => prev.filter((w) => w.id !== workout.id))
  }

  return (
    <div className="scrollable-content">
      <div className="px-5 pt-12 pb-4">
        <h1 className="text-[28px] font-semibold text-dark">Entreno</h1>
      </div>

      <div className="px-5 mb-5">
        <SegmentedControl options={TABS} value={tab} onChange={setTab} />
      </div>

      {tab === 'plan' && (
        <PlanTab
          weekDays={weekDays}
          selectedDate={selectedDate}
          onSelect={setSelectedDate}
          myWorkouts={myWorkouts}
          selectedDayWorkouts={selectedDayWorkouts}
          todayStr={todayStr}
          loading={loading}
          onLog={openNewForm}
          onEdit={openEditForm}
          onDelete={handleDeleteWorkout}
        />
      )}
      {tab === 'grupo' && (
        <GrupoTab groupUsers={groupUsers} groupWorkouts={groupWorkouts} currentUid={user.uid} loading={loading} />
      )}
      {tab === 'historial' && (
        <HistorialTab
          workouts={myWorkouts}
          loading={loading}
          onEdit={openEditForm}
          onDelete={handleDeleteWorkout}
        />
      )}

      {showForm && (
        <WorkoutFormSheet
          form={form}
          onChange={setForm}
          onSubmit={handleSubmit}
          onClose={closeForm}
          submitting={submitting}
          isRunType={isRunType}
          isEditing={!!editingWorkout}
          dateLabel={
            editingWorkout
              ? format(parseISO(editingWorkout.date), "EEEE d 'de' MMMM", { locale: es })
              : format(selectedDate, "EEEE d 'de' MMMM", { locale: es })
          }
        />
      )}
    </div>
  )
}

function PlanTab({ weekDays, selectedDate, onSelect, myWorkouts, selectedDayWorkouts, todayStr, loading, onLog, onEdit, onDelete }) {
  const workoutDates = new Set(myWorkouts.map((w) => w.date))

  return (
    <div className="px-5">
      {/* Weekly strip */}
      <div className="flex gap-1 mb-5 overflow-x-auto no-scrollbar pb-1">
        {weekDays.map((day) => {
          const dayStr = format(day, 'yyyy-MM-dd')
          const isToday = dayStr === format(new Date(), 'yyyy-MM-dd')
          const isSelected = isSameDay(day, selectedDate)
          const hasDone = workoutDates.has(dayStr)
          return (
            <button
              key={dayStr}
              onClick={() => onSelect(day)}
              className="flex flex-col items-center gap-1.5 py-2.5 px-3 rounded-2xl min-w-[44px] transition-all"
              style={{ background: isSelected ? '#EDD96A' : isToday ? '#F1F0F5' : 'transparent' }}
            >
              <span className="text-[11px] uppercase text-[rgba(26,22,18,0.5)] font-medium">
                {format(day, 'EEE', { locale: es }).slice(0, 2)}
              </span>
              <span className="text-[15px] font-semibold text-dark">{format(day, 'd')}</span>
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: hasDone ? '#6BBF6B' : isToday ? '#EDD96A' : 'rgba(26,22,18,0.15)' }}
              />
            </button>
          )
        })}
      </div>

      {/* Selected day content */}
      {loading ? (
        <div className="h-40 bg-[#F1F0F5] rounded-3xl animate-pulse mb-4" />
      ) : selectedDayWorkouts.length > 0 ? (
        <div className="flex flex-col gap-2 mb-4">
          <p className="text-[13px] text-[rgba(26,22,18,0.5)] mb-1">
            {format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
          </p>
          {selectedDayWorkouts.map((w) => (
            <div key={w.id} className="bg-[#F1F0F5] rounded-3xl p-4">
              <div className="flex items-start justify-between mb-2">
                <WorkoutPill
                  type={w.type}
                  detail={w.actualKm ? `${w.actualKm}km` : w.durationMin ? `${w.durationMin}m` : null}
                />
                <div className="flex items-center gap-1.5">
                  <div className="flex gap-1 mr-1">
                    {[1,2,3,4,5].map((n) => (
                      <div key={n} className="w-2 h-2 rounded-full" style={{ background: n <= w.effort ? '#EDD96A' : 'rgba(26,22,18,0.15)' }} />
                    ))}
                  </div>
                  <IconBtn onClick={() => onEdit(w)} title="Editar">
                    <PencilIcon />
                  </IconBtn>
                  <IconBtn onClick={() => onDelete(w)} title="Eliminar" danger>
                    <TrashIcon />
                  </IconBtn>
                </div>
              </div>
              {w.notes && <p className="text-[13px] text-[rgba(26,22,18,0.6)] italic">"{w.notes}"</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#F1F0F5] rounded-3xl p-5 flex flex-col items-center gap-3 text-center mb-4">
          <p className="text-[13px] text-[rgba(26,22,18,0.5)]">
            {format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
          </p>
          <p className="text-[rgba(26,22,18,0.4)]">Sin entreno registrado</p>
        </div>
      )}

      {/* Always-visible log button */}
      <button
        onClick={onLog}
        className="w-full py-4 rounded-2xl font-semibold text-[15px] text-dark"
        style={{ background: '#EDD96A' }}
      >
        + Registrar entreno
      </button>
    </div>
  )
}

function GrupoTab({ groupUsers, groupWorkouts, currentUid, loading }) {
  if (loading) return (
    <div className="px-5 flex flex-col gap-2">
      {[1,2,3,4].map(i => <div key={i} className="h-16 bg-[#F1F0F5] rounded-2xl animate-pulse" />)}
    </div>
  )

  return (
    <div className="px-5 flex flex-col gap-2">
      {groupUsers.map((u) => {
        const workout = groupWorkouts[u.uid]
        const isDone = workout?.actualKm || workout?.durationMin
        const dotColor = !workout ? 'rgba(26,22,18,0.2)' : workout.type === 'Descanso' ? '#C8D8B0' : isDone ? '#6BBF6B' : '#EDD96A'
        const detail = workout
          ? workout.actualKm ? `${workout.actualKm}km` : workout.durationMin ? `${workout.durationMin}m` : null
          : null
        return (
          <div
            key={u.uid}
            className="flex items-center justify-between p-3 rounded-2xl"
            style={{
              background: u.uid === currentUid ? '#FFFAED' : '#F1F0F5',
              border: u.uid === currentUid ? '1.5px solid #EDD96A' : '1.5px solid transparent',
            }}
          >
            <div className="flex items-center gap-2.5">
              <Avatar name={u.name} color={u.avatarColor} size={40} />
              <span className="font-medium text-[15px] text-dark">{u.name}</span>
            </div>
            <div className="flex items-center gap-2">
              {workout ? <WorkoutPill type={workout.type} detail={detail} /> : (
                <span className="text-[13px] text-[rgba(26,22,18,0.4)]">Sin plan</span>
              )}
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: dotColor }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

function HistorialTab({ workouts, loading, onEdit, onDelete }) {
  if (loading) return (
    <div className="px-5 flex flex-col gap-2">
      {[1,2,3].map(i => <div key={i} className="h-16 bg-[#F1F0F5] rounded-2xl animate-pulse" />)}
    </div>
  )

  const past = workouts.filter((w) => w.date <= format(new Date(), 'yyyy-MM-dd'))

  if (past.length === 0) return (
    <div className="px-5 text-center py-12 text-[rgba(26,22,18,0.4)]">Sin entrenamientos registrados</div>
  )

  // Group by date
  const byDate = {}
  past.forEach((w) => {
    if (!byDate[w.date]) byDate[w.date] = []
    byDate[w.date].push(w)
  })
  const dates = Object.keys(byDate).sort((a, b) => b.localeCompare(a))

  return (
    <div className="px-5 flex flex-col gap-4">
      {dates.map((date) => (
        <div key={date}>
          <p className="text-[12px] font-semibold text-[rgba(26,22,18,0.45)] uppercase tracking-wider mb-2">
            {format(parseISO(date), "EEEE d 'de' MMMM", { locale: es })}
          </p>
          <div className="flex flex-col gap-2">
            {byDate[date].map((w) => (
              <div key={w.id} className="bg-[#F1F0F5] rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <WorkoutPill
                    type={w.type}
                    detail={w.actualKm ? `${w.actualKm}km` : w.durationMin ? `${w.durationMin}m` : null}
                  />
                  <div className="flex gap-1 shrink-0">
                    {[1,2,3,4,5].map((n) => (
                      <div key={n} className="w-2 h-2 rounded-full" style={{ background: n <= w.effort ? '#EDD96A' : 'rgba(26,22,18,0.15)' }} />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  <IconBtn onClick={() => onEdit(w)} title="Editar">
                    <PencilIcon />
                  </IconBtn>
                  <IconBtn onClick={() => onDelete(w)} title="Eliminar" danger>
                    <TrashIcon />
                  </IconBtn>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Small icon button ──────────────────────────────────────────────
function IconBtn({ onClick, title, danger = false, children }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="w-8 h-8 rounded-full flex items-center justify-center transition-opacity hover:opacity-70"
      style={{ background: danger ? '#FEE2E2' : '#E8E4DE' }}
    >
      {children}
    </button>
  )
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C85C3E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"/>
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
      <path d="M10 11v6M14 11v6"/>
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
    </svg>
  )
}

function PencilIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(26,22,18,0.6)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  )
}

// ── Workout form (fullscreen) ──────────────────────────────────────
const TYPE_PILL_COLORS = {
  'Long run':      { bg: '#4A86E8', text: '#fff' },
  'Short run':     { bg: '#4A86E8', text: '#fff' },
  'Intervalos':    { bg: '#2563C4', text: '#fff' },
  'Fuerza':        { bg: '#3DAD5A', text: '#fff' },
  'Funcional':     { bg: '#1AADA0', text: '#fff' },
  'Barre pilates': { bg: '#E879A8', text: '#fff' },
  'Descanso':      { bg: '#8E8E8E', text: '#fff' },
}

function WorkoutFormSheet({ form, onChange, onSubmit, onClose, submitting, isRunType, isEditing, dateLabel }) {
  return (
    <div
      className="fixed z-[60] bg-[#FAF7F4] flex flex-col"
      style={{ top: 0, left: '50%', right: 'auto', bottom: 0, transform: 'translateX(-50%)', width: '100%', maxWidth: 430 }}
    >
      <div className="flex items-center justify-between px-5 pt-14 pb-4 shrink-0 border-b border-[#E8E4DE]">
        <div>
          <h2 className="text-[22px] font-bold text-dark">
            {isEditing ? 'Editar entreno' : 'Registrar entreno'}
          </h2>
          <p className="text-[13px] text-[rgba(26,22,18,0.5)] mt-0.5">{dateLabel}</p>
        </div>
        <button onClick={onClose} className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: '#F1F0F5' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-5 pb-10">
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-2 uppercase tracking-wide">Tipo</label>
            <div className="flex flex-wrap gap-2">
              {WORKOUT_TYPES.map((t) => {
                const active = form.type === t
                const colors = TYPE_PILL_COLORS[t] || { bg: '#8E8E8E', text: '#fff' }
                return (
                  <button
                    key={t} type="button"
                    onClick={() => onChange({ ...form, type: t })}
                    className="px-4 py-2 rounded-2xl text-[13px] font-semibold transition-all"
                    style={{ background: active ? colors.bg : '#F1F0F5', color: active ? colors.text : 'rgba(26,22,18,0.6)' }}
                  >
                    {t}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-1.5 uppercase tracking-wide">Duración real (min)</label>
            <input
              type="number" value={form.durationMin}
              onChange={(e) => onChange({ ...form, durationMin: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A]"
              placeholder="45"
            />
          </div>

          {isRunType && (
            <div>
              <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-1.5 uppercase tracking-wide">Distancia real (km)</label>
              <input
                type="number" step="0.1" value={form.actualKm}
                onChange={(e) => onChange({ ...form, actualKm: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A]"
                placeholder="12.0"
              />
            </div>
          )}

          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-2 uppercase tracking-wide">
              Esfuerzo — {EFFORT_LABELS[form.effort]}
            </label>
            <div className="flex gap-2">
              {[1,2,3,4,5].map((n) => (
                <button
                  key={n} type="button"
                  onClick={() => onChange({ ...form, effort: n })}
                  className="flex-1 py-3 rounded-2xl text-[15px] font-bold transition-all"
                  style={{ background: n <= form.effort ? '#EDD96A' : '#F1F0F5', color: n <= form.effort ? '#1A1612' : 'rgba(26,22,18,0.3)' }}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-1.5 uppercase tracking-wide">Notas (opcional)</label>
            <textarea
              value={form.notes}
              onChange={(e) => onChange({ ...form, notes: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A] resize-none"
              rows={3} placeholder="¿Cómo te sentiste?"
            />
          </div>

          <button
            type="submit" disabled={submitting}
            className="w-full py-4 rounded-2xl font-bold text-[16px] text-dark"
            style={{ background: '#EDD96A', opacity: submitting ? 0.6 : 1 }}
          >
            {submitting ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Guardar entreno'}
          </button>
        </form>
      </div>
    </div>
  )
}

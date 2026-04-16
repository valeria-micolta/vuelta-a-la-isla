import { useState, useEffect } from 'react'
import {
  collection, query, where, getDocs, addDoc, serverTimestamp
} from 'firebase/firestore'
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import SegmentedControl from '../components/SegmentedControl'
import Avatar from '../components/Avatar'
import WorkoutPill from '../components/WorkoutPill'
import RunnerNature from '../components/RunnerNature'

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

export default function Training() {
  const { user, profile } = useAuth()
  const [tab, setTab] = useState('plan')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [myWorkouts, setMyWorkouts] = useState([])
  const [groupWorkouts, setGroupWorkouts] = useState([])
  const [groupUsers, setGroupUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    type: 'Long run', durationMin: '', actualKm: '', effort: 3, notes: '',
  })

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  useEffect(() => { loadData() }, [])

  async function loadData() {
    setLoading(true)
    try {
      const [mySnap, usersSnap, allWkSnap] = await Promise.all([
        // No orderBy to avoid composite index requirement — sort client-side
        getDocs(query(
          collection(db, 'workouts'),
          where('userId', '==', user.uid)
        )),
        getDocs(collection(db, 'users')),
        getDocs(query(
          collection(db, 'workouts'),
          where('date', '==', format(new Date(), 'yyyy-MM-dd'))
        )),
      ])
      const my = []
      mySnap.forEach((d) => my.push({ id: d.id, ...d.data() }))
      // Sort descending by date client-side
      my.sort((a, b) => b.date.localeCompare(a.date))
      setMyWorkouts(my)

      const users = []
      usersSnap.forEach((d) => users.push({ uid: d.id, ...d.data() }))
      setGroupUsers(users)

      const group = {}
      allWkSnap.forEach((d) => {
        const w = d.data()
        group[w.userId] = { id: d.id, ...w }
      })
      setGroupWorkouts(group)
    } finally {
      setLoading(false)
    }
  }

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const selectedStr = format(selectedDate, 'yyyy-MM-dd')
  const selectedWorkout = myWorkouts.find((w) => w.date === selectedStr)

  const isRunType = ['Long run', 'Short run', 'Intervalos'].includes(form.type)

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await addDoc(collection(db, 'workouts'), {
        userId: user.uid,
        date: selectedStr,
        type: form.type,
        durationMin: form.durationMin ? Number(form.durationMin) : null,
        actualKm: isRunType && form.actualKm ? Number(form.actualKm) : null,
        effort: Number(form.effort),
        notes: form.notes || null,
        loggedAt: serverTimestamp(),
      })
      setShowForm(false)
      setForm({ type: 'Long run', durationMin: '', actualKm: '', effort: 3, notes: '' })
      await loadData()
    } finally {
      setSubmitting(false)
    }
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
          selectedWorkout={selectedWorkout}
          todayStr={todayStr}
          loading={loading}
          onLog={() => setShowForm(true)}
        />
      )}
      {tab === 'grupo' && (
        <GrupoTab groupUsers={groupUsers} groupWorkouts={groupWorkouts} currentUid={user.uid} loading={loading} />
      )}
      {tab === 'historial' && (
        <HistorialTab workouts={myWorkouts} loading={loading} />
      )}

      {showForm && (
        <WorkoutFormSheet
          form={form}
          onChange={setForm}
          onSubmit={handleSubmit}
          onClose={() => setShowForm(false)}
          submitting={submitting}
          isRunType={isRunType}
          dateLabel={format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
        />
      )}
    </div>
  )
}

function PlanTab({ weekDays, selectedDate, onSelect, myWorkouts, selectedWorkout, todayStr, loading, onLog }) {
  const workoutDates = new Set(myWorkouts.map((w) => w.date))

  return (
    <div className="px-5 relative">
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
              style={{
                background: isSelected ? '#EDD96A' : isToday ? '#F1F0F5' : 'transparent',
              }}
            >
              <span className="text-[11px] uppercase text-[rgba(26,22,18,0.5)] font-medium">
                {format(day, 'EEE', { locale: es }).slice(0, 2)}
              </span>
              <span className="text-[15px] font-semibold text-dark">{format(day, 'd')}</span>
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  background: hasDone ? '#6BBF6B' : isToday ? '#EDD96A' : 'rgba(26,22,18,0.15)',
                }}
              />
            </button>
          )
        })}
      </div>

      {/* RunnerNature – decorative, right side */}
      <div className="absolute top-10 right-0 pointer-events-none z-0" style={{ opacity: 0.88 }}>
        <RunnerNature width={130} />
      </div>

      {/* Selected day card */}
      {loading ? (
        <div className="h-40 bg-[#F1F0F5] rounded-3xl animate-pulse" />
      ) : selectedWorkout ? (
        <div className="bg-[#F1F0F5] rounded-3xl p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-[13px] text-[rgba(26,22,18,0.5)] mb-1">
                {format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
              </p>
              <WorkoutPill
                type={selectedWorkout.type}
                detail={selectedWorkout.actualKm ? `${selectedWorkout.actualKm}km` : selectedWorkout.durationMin ? `${selectedWorkout.durationMin}m` : null}
              />
            </div>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className="w-2 h-2 rounded-full"
                  style={{ background: n <= selectedWorkout.effort ? '#EDD96A' : 'rgba(26,22,18,0.15)' }}
                />
              ))}
            </div>
          </div>
          {selectedWorkout.notes && (
            <p className="text-[13px] text-[rgba(26,22,18,0.6)] italic">"{selectedWorkout.notes}"</p>
          )}
        </div>
      ) : (
        <div className="bg-[#F1F0F5] rounded-3xl p-5 flex flex-col items-center gap-3 text-center">
          <p className="text-[13px] text-[rgba(26,22,18,0.5)]">
            {format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
          </p>
          <p className="text-[rgba(26,22,18,0.4)]">Sin entreno registrado</p>
          <button
            onClick={onLog}
            className="mt-1 px-6 py-3 rounded-2xl font-semibold text-[14px] text-dark"
            style={{ background: '#EDD96A' }}
          >
            Registrar entreno
          </button>
        </div>
      )}

      {!selectedWorkout && (
        <button
          onClick={onLog}
          className="mt-4 w-full py-4 rounded-2xl font-semibold text-[15px] text-dark"
          style={{ background: '#EDD96A' }}
        >
          + Registrar entreno
        </button>
      )}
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
              {workout ? (
                <WorkoutPill type={workout.type} detail={detail} />
              ) : (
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

function HistorialTab({ workouts, loading }) {
  if (loading) return (
    <div className="px-5 flex flex-col gap-2">
      {[1,2,3].map(i => <div key={i} className="h-16 bg-[#F1F0F5] rounded-2xl animate-pulse" />)}
    </div>
  )

  const past = workouts.filter((w) => w.date <= format(new Date(), 'yyyy-MM-dd'))

  if (past.length === 0) return (
    <div className="px-5 text-center py-12 text-[rgba(26,22,18,0.4)]">Sin entrenamientos registrados</div>
  )

  return (
    <div className="px-5 flex flex-col gap-2">
      {past.map((w) => (
        <div key={w.id} className="bg-[#F1F0F5] rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-[13px] text-[rgba(26,22,18,0.5)] mb-1">
              {format(parseISO(w.date), "d MMM", { locale: es })}
            </p>
            <WorkoutPill
              type={w.type}
              detail={w.actualKm ? `${w.actualKm}km` : w.durationMin ? `${w.durationMin}m` : null}
            />
          </div>
          <div className="flex gap-1">
            {[1,2,3,4,5].map((n) => (
              <div
                key={n}
                className="w-2 h-2 rounded-full"
                style={{ background: n <= w.effort ? '#EDD96A' : 'rgba(26,22,18,0.15)' }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

const TYPE_PILL_COLORS = {
  'Long run':      { bg: '#4A86E8', text: '#fff' },
  'Short run':     { bg: '#4A86E8', text: '#fff' },
  'Intervalos':    { bg: '#2563C4', text: '#fff' },
  'Fuerza':        { bg: '#3DAD5A', text: '#fff' },
  'Funcional':     { bg: '#1AADA0', text: '#fff' },
  'Barre pilates': { bg: '#E879A8', text: '#fff' },
  'Descanso':      { bg: '#8E8E8E', text: '#fff' },
}

function WorkoutFormSheet({ form, onChange, onSubmit, onClose, submitting, isRunType, dateLabel }) {
  return (
    <div
      className="fixed z-[60] bg-[#FAF7F4] flex flex-col"
      style={{ top: 0, left: '50%', right: 'auto', bottom: 0, transform: 'translateX(-50%)', width: '100%', maxWidth: 430 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-14 pb-4 shrink-0 border-b border-[#E8E4DE]">
        <div>
          <h2 className="text-[22px] font-bold text-dark">Registrar entreno</h2>
          <p className="text-[13px] text-[rgba(26,22,18,0.5)] mt-0.5">{dateLabel}</p>
        </div>
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ background: '#F1F0F5' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      {/* Scrollable form body */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-5 pb-10">
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          {/* Type */}
          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-2 uppercase tracking-wide">Tipo</label>
            <div className="flex flex-wrap gap-2">
              {WORKOUT_TYPES.map((t) => {
                const active = form.type === t
                const colors = TYPE_PILL_COLORS[t] || { bg: '#8E8E8E', text: '#fff' }
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onChange({ ...form, type: t })}
                    className="px-4 py-2 rounded-2xl text-[13px] font-semibold transition-all"
                    style={{
                      background: active ? colors.bg : '#F1F0F5',
                      color: active ? colors.text : 'rgba(26,22,18,0.6)',
                    }}
                  >
                    {t}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-1.5 uppercase tracking-wide">
              Duración real (min)
            </label>
            <input
              type="number"
              value={form.durationMin}
              onChange={(e) => onChange({ ...form, durationMin: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A]"
              placeholder="45"
            />
          </div>

          {/* Distance (run only) */}
          {isRunType && (
            <div>
              <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-1.5 uppercase tracking-wide">
                Distancia real (km)
              </label>
              <input
                type="number"
                step="0.1"
                value={form.actualKm}
                onChange={(e) => onChange({ ...form, actualKm: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A]"
                placeholder="12.0"
              />
            </div>
          )}

          {/* Effort */}
          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-2 uppercase tracking-wide">
              Esfuerzo — {EFFORT_LABELS[form.effort]}
            </label>
            <div className="flex gap-2">
              {[1,2,3,4,5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onChange({ ...form, effort: n })}
                  className="flex-1 py-3 rounded-2xl text-[15px] font-bold transition-all"
                  style={{
                    background: n <= form.effort ? '#EDD96A' : '#F1F0F5',
                    color: n <= form.effort ? '#1A1612' : 'rgba(26,22,18,0.3)',
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-1.5 uppercase tracking-wide">
              Notas (opcional)
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => onChange({ ...form, notes: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A] resize-none"
              rows={3}
              placeholder="¿Cómo te sentiste?"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-2xl font-bold text-[16px] text-dark"
            style={{ background: '#EDD96A', opacity: submitting ? 0.6 : 1 }}
          >
            {submitting ? 'Guardando…' : 'Guardar entreno'}
          </button>
        </form>
      </div>
    </div>
  )
}

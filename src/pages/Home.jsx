import { useEffect, useState } from 'react'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { format, startOfWeek, endOfWeek } from 'date-fns'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import { formatCOPCompact } from '../utils/formatCOP'
import Avatar from '../components/Avatar'
import WorkoutPill from '../components/WorkoutPill'
import { CardSkeleton } from '../components/Skeleton'
import RunnerHome from '../components/RunnerHome'
import { useNavigate } from 'react-router-dom'

const RACE_DATE = new Date('2026-04-26T05:00:00-05:00')

function useCountdown() {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft())
  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getTimeLeft()), 1000)
    return () => clearInterval(id)
  }, [])
  return timeLeft
}

function getTimeLeft() {
  const diff = RACE_DATE - Date.now()
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 }
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  const minutes = Math.floor((diff % 3600000) / 60000)
  const seconds = Math.floor((diff % 60000) / 1000)
  return { days, hours, minutes, seconds }
}

function pad(n) { return String(n).padStart(2, '0') }

export default function Home() {
  const { user, profile, logout } = useAuth()
  const countdown = useCountdown()
  const [stats, setStats] = useState(null)
  const [todayWorkouts, setTodayWorkouts] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return 'Buenos días'
    if (h < 18) return 'Buenas tardes'
    return 'Buenas noches'
  })()

  useEffect(() => {
    loadStats()
    loadTodayWorkouts()
  }, [])

  async function loadStats() {
    try {
      const expSnap = await getDocs(collection(db, 'expenses'))
      let totalCop = 0
      expSnap.forEach((d) => (totalCop += d.data().amountCop || 0))

      const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
      const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 })
      const wkSnap = await getDocs(
        query(
          collection(db, 'workouts'),
          where('userId', '==', user.uid),
          where('date', '>=', format(weekStart, 'yyyy-MM-dd')),
          where('date', '<=', format(weekEnd, 'yyyy-MM-dd'))
        )
      )
      const doneWorkouts = wkSnap.size

      const pkSnap = await getDocs(
        query(collection(db, 'packingItems'), where('userId', '==', user.uid))
      )
      let total = 0, checked = 0
      pkSnap.forEach((d) => { total++; if (d.data().isChecked) checked++ })
      const packPct = total > 0 ? Math.round((checked / total) * 100) : 0

      setStats({ totalCop, doneWorkouts, packPct })
    } catch (err) {
      console.error('loadStats', err)
    }
  }

  async function loadTodayWorkouts() {
    try {
      const today = format(new Date(), 'yyyy-MM-dd')
      const usersSnap = await getDocs(collection(db, 'users'))
      const users = []
      usersSnap.forEach((d) => users.push({ uid: d.id, ...d.data() }))

      const wkSnap = await getDocs(
        query(collection(db, 'workouts'), where('date', '==', today))
      )
      const workoutsByUser = {}
      wkSnap.forEach((d) => { const w = d.data(); workoutsByUser[w.userId] = w })

      setTodayWorkouts(users.map((u) => ({ user: u, workout: workoutsByUser[u.uid] || null })))
    } catch (err) {
      console.error('loadTodayWorkouts', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    try {
      await logout()
      navigate('/login')
    } catch (err) {
      console.error('logout', err)
    }
  }

  const name = profile?.name || 'amiga'

  return (
    <div className="scrollable-content" style={{ background: '#E8C9B0' }}>
      {/* Unified hero card */}
      <div className="px-4 pt-8 pb-0">
        <div
          className="rounded-[20px] overflow-hidden relative"
          style={{ background: '#FAF7F4' }}
        >
          {/* RunnerHome illustration – decorative, bottom-right */}
          <div className="absolute bottom-0 right-0 z-0 pointer-events-none">
            <RunnerHome width={110} style={{ opacity: 0.65 }} />
          </div>

          {/* Greeting row */}
          <div className="relative z-10 px-5 pt-6 pb-2 flex items-start justify-between">
            <div>
              <p className="text-[13px] text-[rgba(26,22,18,0.5)] font-medium mb-1">{greeting}</p>
              <h1 className="text-[28px] leading-tight text-dark font-bold">
                Lista para correr,{' '}
                <span className="font-extrabold">{name}?</span>
              </h1>
            </div>
            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="mt-1 w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{ background: '#F1F0F5' }}
              title="Cerrar sesión"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'rgba(26,22,18,0.5)' }}>
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>

          {/* Countdown */}
          <div className="relative z-10 px-5 pb-4">
            <div
              className="rounded-[20px] px-4 py-5 flex flex-col items-center gap-2"
              style={{ background: '#EDD96A' }}
            >
              <p className="text-[13px] font-semibold text-[rgba(26,22,18,0.65)] text-center">
                Vuelta a la Isla · 32K
              </p>
              <div className="flex items-baseline gap-1 text-[56px] font-extrabold text-dark leading-none">
                <span>{pad(countdown.days)}</span>
                <span className="text-[rgba(26,22,18,0.35)] font-normal">:</span>
                <span>{pad(countdown.hours)}</span>
                <span className="text-[rgba(26,22,18,0.35)] font-normal">:</span>
                <span>{pad(countdown.minutes)}</span>
                <span className="text-[rgba(26,22,18,0.35)] font-normal text-[36px]">:</span>
                <span className="text-[36px]">{pad(countdown.seconds)}</span>
              </div>
              <div className="flex gap-1 w-full text-[12px] text-[rgba(26,22,18,0.55)] text-center font-medium">
                <span className="flex-1">días</span>
                <span className="flex-1">horas</span>
                <span className="flex-1">min</span>
                <span className="flex-1">seg</span>
              </div>
              <p className="text-[12px] text-[rgba(26,22,18,0.5)] mt-0.5">
                Domingo 26 de Abril · 5:00 AM
              </p>
            </div>
          </div>

          {/* Stat cards */}
          <div className="relative z-10 px-5 pb-6">
            {loading ? (
              <div className="flex gap-2">
                <CardSkeleton /><CardSkeleton /><CardSkeleton />
              </div>
            ) : (
              <div className="flex gap-2">
                <StatCard
                  bg="#B8C8E0"
                  label="Gastos"
                  value={formatCOPCompact(stats?.totalCop || 0)}
                  sub="COP total"
                  onClick={() => navigate('/gastos')}
                />
                <StatCard
                  bg="#A8D4CC"
                  label="Entrenos"
                  value={<><span className="font-bold">{stats?.doneWorkouts || 0}</span><span className="text-xl font-normal">/7</span></>}
                  sub="esta semana"
                  onClick={() => navigate('/entreno')}
                />
                <StatCard
                  bg="#E8C0D0"
                  label="Maleta"
                  value={<><span className="font-bold">{stats?.packPct || 0}</span><span className="text-xl font-normal">%</span></>}
                  sub="empacado"
                  onClick={() => navigate('/maleta')}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Today's Workouts */}
      <div className="px-4 pt-5 pb-2">
        <div className="flex items-center justify-between mb-3">
          <p className="font-bold text-[16px] text-dark">Entrenamiento de hoy</p>
          <button
            onClick={() => navigate('/entreno')}
            className="flex items-center gap-1 text-[13px] font-semibold"
            style={{ color: '#C85C3E' }}
          >
            Ver todos
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {loading
            ? [1, 2, 3].map((i) => (
                <div key={i} className="h-[66px] bg-[#FAF7F4] rounded-2xl animate-pulse" />
              ))
            : todayWorkouts?.map(({ user: u, workout }) => (
                <WorkoutRow key={u.uid} user={u} workout={workout} isSelf={u.uid === user.uid} />
              ))}
        </div>
      </div>
    </div>
  )
}

function StatCard({ bg, label, value, sub, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex-1 flex flex-col items-center justify-center px-3 py-5 rounded-[20px] gap-1 min-w-0"
      style={{ background: bg }}
    >
      <p className="text-[12px] font-medium text-[rgba(26,22,18,0.65)] text-center">{label}</p>
      <p className="text-[26px] leading-tight text-dark text-center font-bold">{value}</p>
      <p className="text-[11px] text-[rgba(26,22,18,0.55)] text-center">{sub}</p>
    </button>
  )
}

function WorkoutRow({ user: u, workout, isSelf }) {
  const isDone = workout?.actualKm || workout?.durationMin
  const dotColor = !workout ? '#C8D8B0' : workout.type === 'Descanso' ? '#C8D8B0' : isDone ? '#6BBF6B' : '#EDD96A'
  const detail = workout
    ? workout.type === 'Descanso' ? null
    : workout.plannedKm ? `${workout.plannedKm}km`
    : workout.plannedDuration ? `${workout.plannedDuration}m`
    : null
    : null

  return (
    <div
      className="flex items-center justify-between p-3 rounded-2xl"
      style={{
        background: isSelf ? '#FFFAED' : '#FAF7F4',
        border: isSelf ? '1.5px solid #EDD96A' : '1.5px solid rgba(26,22,18,0.06)',
      }}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Avatar name={u.name} color={u.avatarColor} size={36} />
        <span className="font-medium text-[15px] text-dark truncate">{u.name}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {workout ? (
          <WorkoutPill type={workout.type} detail={detail} />
        ) : (
          <span className="text-[13px] text-[rgba(26,22,18,0.4)]">Sin plan</span>
        )}
        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: dotColor }} />
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore'
import { format, startOfWeek, endOfWeek } from 'date-fns'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import { formatCOPCompact } from '../utils/formatCOP'
import Avatar from '../components/Avatar'
import WorkoutPill from '../components/WorkoutPill'
import { CardSkeleton } from '../components/Skeleton'
import { useNavigate } from 'react-router-dom'

const RACE_DATE = new Date('2025-04-26T07:00:00-05:00')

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
  const { user, profile } = useAuth()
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
      // Expenses total
      const expSnap = await getDocs(collection(db, 'expenses'))
      let totalCop = 0
      expSnap.forEach((d) => (totalCop += d.data().amountCop || 0))

      // Workouts this week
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

      // Packing
      const pkSnap = await getDocs(
        query(collection(db, 'packingItems'), where('userId', '==', user.uid))
      )
      let total = 0, checked = 0
      pkSnap.forEach((d) => {
        total++
        if (d.data().isChecked) checked++
      })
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
      wkSnap.forEach((d) => {
        const w = d.data()
        workoutsByUser[w.userId] = w
      })

      const rows = users.map((u) => ({
        user: u,
        workout: workoutsByUser[u.uid] || null,
      }))
      setTodayWorkouts(rows)
    } catch (err) {
      console.error('loadTodayWorkouts', err)
    } finally {
      setLoading(false)
    }
  }

  const name = profile?.name || 'amiga'

  return (
    <div className="scrollable-content">
      <div className="px-5 pt-12 pb-4">
        <p className="text-[13px] text-[rgba(26,22,18,0.5)] font-medium mb-1">{greeting}</p>
        <h1 className="text-[32px] leading-tight text-dark">
          Lista para correr,{' '}
          <span className="font-semibold">{name}?</span>
        </h1>
      </div>

      {/* Countdown Card */}
      <div className="px-5 mb-4">
        <div
          className="rounded-[28px] px-4 py-6 flex flex-col items-center gap-2"
          style={{ background: '#EDD96A' }}
        >
          <p className="text-[15px] font-medium text-[rgba(26,22,18,0.7)] text-center">
            Vuelta a la Isla · 32K
          </p>
          <div className="flex items-baseline gap-1 text-[64px] font-medium text-dark leading-none">
            <span>{pad(countdown.days)}</span>
            <span className="text-[rgba(26,22,18,0.4)] font-normal">:</span>
            <span>{pad(countdown.hours)}</span>
            <span className="text-[rgba(26,22,18,0.4)] font-normal">:</span>
            <span>{pad(countdown.minutes)}</span>
            <span className="text-[rgba(26,22,18,0.4)] font-normal text-[40px]">:</span>
            <span className="text-[40px]">{pad(countdown.seconds)}</span>
          </div>
          <div className="flex gap-1 w-full text-[13px] text-[rgba(26,22,18,0.6)] text-center">
            <span className="flex-1">días</span>
            <span className="flex-1">horas</span>
            <span className="flex-1">min</span>
            <span className="flex-1">seg</span>
          </div>
          <p className="text-[13px] text-[rgba(26,22,18,0.6)] mt-1">
            Domingo 26 de Abril
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="px-5 mb-6">
        {loading ? (
          <div className="flex gap-2">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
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
              value={<><span className="font-semibold">{stats?.doneWorkouts || 0}</span><span className="text-xl font-normal">/7</span></>}
              sub="esta semana"
              onClick={() => navigate('/entreno')}
            />
            <StatCard
              bg="#E8C0D0"
              label="Maleta"
              value={<><span className="font-semibold">{stats?.packPct || 0}</span><span className="text-xl font-normal">%</span></>}
              sub="empacado"
              onClick={() => navigate('/maleta')}
            />
          </div>
        )}
      </div>

      {/* Today's Workouts */}
      <div className="px-5">
        <div className="flex items-center justify-between mb-3">
          <p className="font-medium text-[15px] text-dark">Entrenamiento de hoy</p>
          <button
            onClick={() => navigate('/entreno')}
            className="flex items-center gap-1 text-[13px] font-medium"
            style={{ color: '#EB7D62' }}
          >
            Ver Todos
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {loading
            ? [1, 2, 3].map((i) => (
                <div key={i} className="h-[66px] bg-[#F1F0F5] rounded-2xl animate-pulse" />
              ))
            : todayWorkouts?.map(({ user: u, workout }) => (
                <WorkoutRow
                  key={u.uid}
                  user={u}
                  workout={workout}
                  isSelf={u.uid === user.uid}
                />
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
      className="flex-1 flex flex-col items-center justify-center px-3 py-5 rounded-[28px] gap-1 min-w-0"
      style={{ background: bg }}
    >
      <p className="text-[12px] font-medium text-[rgba(26,22,18,0.7)] text-center">{label}</p>
      <p className="text-[28px] leading-tight text-dark text-center">{value}</p>
      <p className="text-[11px] text-[rgba(26,22,18,0.6)] text-center">{sub}</p>
    </button>
  )
}

function WorkoutRow({ user: u, workout, isSelf }) {
  const hasWorkout = workout && workout.type !== 'Descanso'
  const isDone = workout?.actualKm || workout?.durationMin
  const dotColor = !workout ? '#C8D8B0' : workout.type === 'Descanso' ? '#C8D8B0' : isDone ? '#6BBF6B' : '#EDD96A'

  const detail = workout
    ? workout.type === 'Descanso'
      ? null
      : workout.plannedKm
      ? `${workout.plannedKm}km`
      : workout.plannedDuration
      ? `${workout.plannedDuration}m`
      : null
    : null

  return (
    <div
      className="flex items-center justify-between p-3 rounded-2xl"
      style={{
        background: isSelf ? '#FFFAED' : '#F1F0F5',
        border: isSelf ? '1.5px solid #EDD96A' : '1.5px solid transparent',
      }}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <Avatar name={u.name} color={u.avatarColor} size={40} />
        <span className="font-medium text-[15px] text-dark truncate">{u.name}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {workout ? (
          <WorkoutPill type={workout.type} detail={detail} />
        ) : (
          <span className="text-[13px] text-[rgba(26,22,18,0.4)]">Sin plan</span>
        )}
        <div
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ background: dotColor }}
        />
      </div>
    </div>
  )
}

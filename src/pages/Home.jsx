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
      {/* Hero area with color wash */}
      <div className="relative overflow-hidden px-5 pt-12 pb-6 mb-2" style={{ background: 'linear-gradient(160deg, #F5E6D8 0%, #FAF7F4 100%)' }}>
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-30" style={{ background: '#EB7D62', transform: 'translate(40%, -40%)' }} />
        <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full opacity-20" style={{ background: '#EDD96A', transform: 'translate(-30%, 30%)' }} />

        <p className="relative text-[13px] text-[rgba(26,22,18,0.5)] font-semibold mb-1 uppercase tracking-wider">{greeting}</p>
        <h1 className="relative text-[34px] leading-tight text-dark font-extrabold">
          Lista para correr,{' '}
          <span className="text-[#C24E3A]">{name}?</span>
        </h1>
      </div>

      {/* Countdown Card */}
      <div className="px-5 mb-4">
        <div
          className="rounded-[28px] px-4 py-6 flex flex-col items-center gap-2 relative overflow-hidden"
          style={{ background: '#C24E3A' }}
        >
          {/* Decorative pill accent */}
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-10" style={{ background: '#fff', transform: 'translate(30%, -30%)' }} />
          <p className="relative text-[14px] font-bold text-white/80 text-center uppercase tracking-wider">
            Vuelta a la Isla · 32K
          </p>
          <div className="relative flex items-baseline gap-1 text-[64px] font-extrabold text-white leading-none">
            <span>{pad(countdown.days)}</span>
            <span className="text-white/40 font-normal">:</span>
            <span>{pad(countdown.hours)}</span>
            <span className="text-white/40 font-normal">:</span>
            <span>{pad(countdown.minutes)}</span>
            <span className="text-white/40 font-normal text-[40px]">:</span>
            <span className="text-[40px]">{pad(countdown.seconds)}</span>
          </div>
          <div className="relative flex gap-1 w-full text-[13px] text-white/60 text-center font-medium">
            <span className="flex-1">días</span>
            <span className="flex-1">horas</span>
            <span className="flex-1">min</span>
            <span className="flex-1">seg</span>
          </div>
          <p className="relative text-[13px] text-white/60 mt-1 font-medium">
            Domingo 26 de Abril, 2026 · 5:00 AM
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
              bg="#4A86E8"
              textColor="#fff"
              label="Gastos"
              value={formatCOPCompact(stats?.totalCop || 0)}
              sub="COP total"
              onClick={() => navigate('/gastos')}
            />
            <StatCard
              bg="#EB7D62"
              textColor="#fff"
              label="Entrenos"
              value={<><span className="font-extrabold">{stats?.doneWorkouts || 0}</span><span className="text-xl font-normal">/7</span></>}
              sub="esta semana"
              onClick={() => navigate('/entreno')}
            />
            <StatCard
              bg="#7B5EA7"
              textColor="#fff"
              label="Maleta"
              value={<><span className="font-extrabold">{stats?.packPct || 0}</span><span className="text-xl font-normal">%</span></>}
              sub="empacado"
              onClick={() => navigate('/maleta')}
            />
          </div>
        )}
      </div>

      {/* Today's Workouts */}
      <div className="px-5">
        <div className="flex items-center justify-between mb-3">
          <p className="font-bold text-[16px] text-dark">Entrenamiento de hoy</p>
          <button
            onClick={() => navigate('/entreno')}
            className="flex items-center gap-1 text-[13px] font-semibold"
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

function StatCard({ bg, textColor = '#1A1612', label, value, sub, onClick }) {
  const subColor = textColor === '#fff' ? 'rgba(255,255,255,0.65)' : 'rgba(26,22,18,0.6)'
  const labelColor = textColor === '#fff' ? 'rgba(255,255,255,0.75)' : 'rgba(26,22,18,0.7)'
  return (
    <button
      onClick={onClick}
      className="flex-1 flex flex-col items-center justify-center px-3 py-5 rounded-[28px] gap-1 min-w-0 relative overflow-hidden"
      style={{ background: bg }}
    >
      <div className="absolute top-0 right-0 w-16 h-16 rounded-full opacity-10" style={{ background: '#fff', transform: 'translate(30%, -30%)' }} />
      <p className="relative text-[12px] font-semibold text-center" style={{ color: labelColor }}>{label}</p>
      <p className="relative text-[28px] leading-tight text-center font-bold" style={{ color: textColor }}>{value}</p>
      <p className="relative text-[11px] text-center" style={{ color: subColor }}>{sub}</p>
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

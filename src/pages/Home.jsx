import { useEffect, useState } from 'react'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { format, startOfWeek, endOfWeek } from 'date-fns'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import { formatCOPCompact } from '../utils/formatCOP'
import Avatar from '../components/Avatar'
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
  const [teamMembers, setTeamMembers] = useState([])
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
    loadTeam()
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

  async function loadTeam() {
    try {
      const snap = await getDocs(collection(db, 'users'))
      const members = []
      snap.forEach((d) => members.push({ uid: d.id, ...d.data() }))
      setTeamMembers(members)
    } catch (err) {
      console.error('loadTeam', err)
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
      {/* ── Hero card ── */}
      <div className="px-4 pt-8 pb-0">
        <div className="rounded-[20px] overflow-hidden relative" style={{ background: '#FAF7F4' }}>
          <RunnerHome />

          {/* Greeting + logout */}
          <div className="relative z-10 px-5 pt-6 pb-2 flex items-start justify-between">
            <div>
              <p className="text-[13px] text-[rgba(26,22,18,0.5)] font-medium mb-1">{greeting}</p>
              <h1 className="text-[28px] leading-tight text-dark font-bold">
                Lista para correr,{' '}
                <span className="font-extrabold">{name}?</span>
              </h1>
            </div>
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
            <div className="rounded-[20px] px-4 py-5 flex flex-col items-center gap-2" style={{ background: '#EDD96A' }}>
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
              <div className="flex gap-2"><CardSkeleton /><CardSkeleton /><CardSkeleton /></div>
            ) : (
              <div className="flex gap-2">
                <StatCard bg="#B8C8E0" label="Gastos" value={formatCOPCompact(stats?.totalCop || 0)} sub="COP total" onClick={() => navigate('/gastos')} />
                <StatCard bg="#A8D4CC" label="Entrenos" value={<><span className="font-bold">{stats?.doneWorkouts || 0}</span><span className="text-xl font-normal">/7</span></>} sub="esta semana" onClick={() => navigate('/entreno')} />
                <StatCard bg="#E8C0D0" label="Maleta" value={<><span className="font-bold">{stats?.packPct || 0}</span><span className="text-xl font-normal">%</span></>} sub="empacado" onClick={() => navigate('/maleta')} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── El equipo ── */}
      <div className="px-4 pt-5">
        <p className="text-[13px] text-[rgba(26,22,18,0.5)] font-semibold uppercase tracking-wider mb-3">
          El equipo 🏃‍♀️
        </p>
        <div className="rounded-[20px] px-5 py-4" style={{ background: '#FAF7F4' }}>
          {loading ? (
            <div className="flex gap-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <div className="w-9 h-9 rounded-full bg-[#E8E4DE] animate-pulse" />
                  <div className="w-10 h-2.5 rounded bg-[#E8E4DE] animate-pulse" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex gap-5 flex-wrap">
              {teamMembers.map((u) => (
                <div key={u.uid} className="flex flex-col items-center gap-1.5">
                  <Avatar name={u.name} color={u.avatarColor} size={36} />
                  <span className="text-[11px] font-medium text-[rgba(26,22,18,0.65)] text-center leading-tight max-w-[48px] truncate">
                    {u.name?.split(' ')[0]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Vuelos ── */}
      <div className="px-4 pt-5 pb-6">
        <p className="text-[13px] text-[rgba(26,22,18,0.5)] font-semibold uppercase tracking-wider mb-3">
          Vuelos ✈️
        </p>
        <FlightCard />
      </div>
    </div>
  )
}

function FlightCard() {
  const [tab, setTab] = useState('ida')

  return (
    <div className="rounded-[20px] overflow-hidden" style={{ background: '#FAF7F4' }}>
      {/* Tabs */}
      <div className="flex p-1.5 gap-1" style={{ background: '#F1F0F5' }}>
        {['ida', 'vuelta'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="flex-1 py-2 rounded-[14px] text-[13px] font-semibold capitalize transition-all"
            style={{
              background: tab === t ? '#EDD96A' : 'transparent',
              color: tab === t ? '#1A1612' : 'rgba(26,22,18,0.45)',
            }}
          >
            {t === 'ida' ? 'Ida' : 'Vuelta'}
          </button>
        ))}
      </div>

      <div className="px-5 py-5">
        {tab === 'ida' ? <OutboundFlight /> : <ReturnFlight />}
      </div>
    </div>
  )
}

function OutboundFlight() {
  return (
    <div>
      {/* Route */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-center">
          <p className="text-[32px] font-extrabold text-dark leading-none">CLO</p>
          <p className="text-[11px] text-[rgba(26,22,18,0.5)] mt-0.5">Cali</p>
        </div>
        <div className="flex flex-col items-center gap-1 flex-1 px-3">
          <div className="flex items-center w-full gap-1">
            <div className="flex-1 h-px" style={{ background: 'rgba(26,22,18,0.15)' }} />
            <span className="text-[16px]">✈️</span>
            <div className="flex-1 h-px" style={{ background: 'rgba(26,22,18,0.15)' }} />
          </div>
          <p className="text-[10px] text-[rgba(26,22,18,0.4)] font-medium">LATAM</p>
        </div>
        <div className="text-center">
          <p className="text-[32px] font-extrabold text-dark leading-none">ADZ</p>
          <p className="text-[11px] text-[rgba(26,22,18,0.5)] mt-0.5">San Andrés</p>
        </div>
      </div>

      {/* Departure */}
      <div className="rounded-2xl p-3.5 mb-2" style={{ background: '#F1F0F5' }}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] font-semibold text-[rgba(26,22,18,0.4)] uppercase tracking-wider mb-0.5">Salida</p>
            <p className="text-[28px] font-extrabold text-dark leading-none">10:20 PM</p>
            <p className="text-[13px] text-[rgba(26,22,18,0.6)] mt-1">Jue 23 Abril · Cali (CLO)</p>
          </div>
          <div className="text-right">
            <span
              className="text-[12px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: '#EDD96A', color: '#1A1612' }}
            >
              LA4373
            </span>
          </div>
        </div>
      </div>

      {/* Layover */}
      <div className="flex items-center gap-2 px-1 py-2 mb-2">
        <div className="w-2 h-2 rounded-full shrink-0" style={{ background: '#E8C0D0', border: '1.5px solid rgba(26,22,18,0.2)' }} />
        <div className="flex-1 border-t border-dashed" style={{ borderColor: 'rgba(26,22,18,0.15)' }} />
        <div className="shrink-0 px-3 py-1.5 rounded-2xl text-center" style={{ background: '#E8C0D0' }}>
          <p className="text-[11px] font-bold text-dark">Escala CTG</p>
          <p className="text-[10px] text-[rgba(26,22,18,0.6)]">8h 18min · LA4365</p>
        </div>
        <div className="flex-1 border-t border-dashed" style={{ borderColor: 'rgba(26,22,18,0.15)' }} />
        <div className="w-2 h-2 rounded-full shrink-0" style={{ background: '#A8D4CC', border: '1.5px solid rgba(26,22,18,0.2)' }} />
      </div>

      {/* Arrival */}
      <div className="rounded-2xl p-3.5" style={{ background: '#F1F0F5' }}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] font-semibold text-[rgba(26,22,18,0.4)] uppercase tracking-wider mb-0.5">Llegada</p>
            <p className="text-[28px] font-extrabold text-dark leading-none">9:33 AM</p>
            <p className="text-[13px] text-[rgba(26,22,18,0.6)] mt-1">Vie 24 Abril · San Andrés (ADZ)</p>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-[rgba(26,22,18,0.4)] font-medium">+1 día</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function ReturnFlight() {
  return (
    <div>
      {/* Route */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-center">
          <p className="text-[32px] font-extrabold text-dark leading-none">ADZ</p>
          <p className="text-[11px] text-[rgba(26,22,18,0.5)] mt-0.5">San Andrés</p>
        </div>
        <div className="flex flex-col items-center gap-1 flex-1 px-3">
          <div className="flex items-center w-full gap-1">
            <div className="flex-1 h-px" style={{ background: 'rgba(26,22,18,0.15)' }} />
            <span className="text-[16px]">✈️</span>
            <div className="flex-1 h-px" style={{ background: 'rgba(26,22,18,0.15)' }} />
          </div>
          <p className="text-[10px] text-[rgba(26,22,18,0.4)] font-medium">LATAM</p>
        </div>
        <div className="text-center">
          <p className="text-[32px] font-extrabold text-dark leading-none">CLO</p>
          <p className="text-[11px] text-[rgba(26,22,18,0.5)] mt-0.5">Cali</p>
        </div>
      </div>

      {/* Departure */}
      <div className="rounded-2xl p-3.5 mb-2" style={{ background: '#F1F0F5' }}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] font-semibold text-[rgba(26,22,18,0.4)] uppercase tracking-wider mb-0.5">Salida</p>
            <p className="text-[28px] font-extrabold text-dark leading-none">9:28 PM</p>
            <p className="text-[13px] text-[rgba(26,22,18,0.6)] mt-1">Lun 27 Abril · San Andrés (ADZ)</p>
          </div>
          <div className="text-right">
            <span
              className="text-[12px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: '#EDD96A', color: '#1A1612' }}
            >
              LA4357
            </span>
          </div>
        </div>
      </div>

      {/* Arrival */}
      <div className="rounded-2xl p-3.5" style={{ background: '#F1F0F5' }}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] font-semibold text-[rgba(26,22,18,0.4)] uppercase tracking-wider mb-0.5">Llegada</p>
            <p className="text-[28px] font-extrabold text-dark leading-none">11:28 PM</p>
            <p className="text-[13px] text-[rgba(26,22,18,0.6)] mt-1">Lun 27 Abril · Cali (CLO)</p>
          </div>
          <div>
            <span className="text-[11px] text-[rgba(26,22,18,0.4)] font-medium">2h vuelo</span>
          </div>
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

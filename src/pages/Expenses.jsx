import { useState, useEffect } from 'react'
import {
  collection, getDocs, addDoc, updateDoc, doc, serverTimestamp, query, orderBy
} from 'firebase/firestore'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import { formatCOP } from '../utils/formatCOP'
import { computeBalances, minimizeDebts } from '../utils/splitwise'
import SegmentedControl from '../components/SegmentedControl'
import Avatar from '../components/Avatar'

const TABS = [
  { label: 'Balances', value: 'balances' },
  { label: 'Todos', value: 'todos' },
  { label: 'Categorías', value: 'categorias' },
]

const CATEGORIES = [
  { value: 'Alojamiento', icon: '🏠', color: '#B8C8E0' },
  { value: 'Alimentación', icon: '🍽️', color: '#A8D4CC' },
  { value: 'Carrera', icon: '🏃', color: '#EDD96A' },
  { value: 'Transporte', icon: '✈️', color: '#E8C0D0' },
  { value: 'Otro', icon: '📦', color: '#C8D8B0' },
]

export default function Expenses() {
  const { user } = useAuth()
  const [tab, setTab] = useState('balances')
  const [expenses, setExpenses] = useState([])
  const [settlements, setSettlements] = useState([])
  const [users, setUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadData() }, [])

  async function loadData() {
    setLoading(true)
    try {
      const [expSnap, userSnap, settleSnap] = await Promise.all([
        getDocs(query(collection(db, 'expenses'), orderBy('date', 'desc'))),
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'settlements')),
      ])
      const exps = []
      expSnap.forEach((d) => exps.push({ id: d.id, ...d.data() }))
      const usrs = []
      userSnap.forEach((d) => usrs.push({ uid: d.id, ...d.data() }))
      const setts = []
      settleSnap.forEach((d) => setts.push({ id: d.id, ...d.data() }))
      setExpenses(exps)
      setUsers(usrs)
      setSettlements(setts)
    } finally {
      setLoading(false)
    }
  }

  const userMap = Object.fromEntries(users.map((u) => [u.uid, u]))
  const userIds = users.map((u) => u.uid)
  const totalCop = expenses.reduce((s, e) => s + (e.amountCop || 0), 0)
  const fairShare = userIds.length > 0 ? totalCop / userIds.length : 0

  const balances = computeBalances(expenses, userIds)
  const debts = minimizeDebts(balances)

  async function handleSettle(debt) {
    await addDoc(collection(db, 'settlements'), {
      fromUserId: debt.from,
      toUserId: debt.to,
      amountCop: debt.amount,
      settled: true,
      createdAt: serverTimestamp(),
    })
    await loadData()
  }

  return (
    <div className="scrollable-content">
      <div className="px-5 pt-12 pb-4">
        <h1 className="text-[28px] font-semibold text-dark">Gastos</h1>
      </div>

      <div className="px-5 mb-5">
        <SegmentedControl options={TABS} value={tab} onChange={setTab} />
      </div>

      {tab === 'balances' && (
        <BalancesTab
          totalCop={totalCop}
          fairShare={fairShare}
          debts={debts}
          userMap={userMap}
          settlements={settlements}
          onSettle={handleSettle}
          loading={loading}
        />
      )}
      {tab === 'todos' && (
        <TodosTab expenses={expenses} userMap={userMap} loading={loading} />
      )}
      {tab === 'categorias' && (
        <CategoriasTab expenses={expenses} loading={loading} />
      )}

      {/* FAB */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-24 right-4 w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-lg z-40"
        style={{
          background: '#EDD96A',
          maxWidth: 'none',
          left: 'auto',
          right: 'max(16px, calc(50% - 215px + 16px))',
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>

      {showForm && (
        <ExpenseForm
          users={users}
          currentUid={user.uid}
          onClose={() => setShowForm(false)}
          onSaved={loadData}
        />
      )}
    </div>
  )
}

function BalancesTab({ totalCop, fairShare, debts, userMap, settlements, onSettle, loading }) {
  if (loading) return (
    <div className="px-5 flex flex-col gap-3">
      {[1,2,3].map(i => <div key={i} className="h-20 bg-[#F1F0F5] rounded-2xl animate-pulse" />)}
    </div>
  )

  const settledSet = new Set(
    settlements
      .filter(s => s.settled)
      .map(s => `${s.fromUserId}:${s.toUserId}:${s.amountCop}`)
  )

  return (
    <div className="px-5 flex flex-col gap-4">
      {/* Summary */}
      <div className="flex gap-2">
        <div className="flex-1 bg-[#B8C8E0] rounded-3xl p-4 flex flex-col gap-1">
          <p className="text-[12px] text-[rgba(26,22,18,0.6)]">Total viaje</p>
          <p className="text-[24px] font-semibold text-dark leading-tight">{formatCOP(totalCop)}</p>
        </div>
        <div className="flex-1 bg-[#A8D4CC] rounded-3xl p-4 flex flex-col gap-1">
          <p className="text-[12px] text-[rgba(26,22,18,0.6)]">Por persona</p>
          <p className="text-[24px] font-semibold text-dark leading-tight">{formatCOP(fairShare)}</p>
        </div>
      </div>

      {/* Debts */}
      <div>
        <p className="text-[13px] font-medium text-[rgba(26,22,18,0.5)] mb-2">Pagos pendientes</p>
        {debts.length === 0 ? (
          <div className="bg-[#F1F0F5] rounded-2xl p-4 text-center text-[rgba(26,22,18,0.4)] text-[14px]">
            ¡Todo equilibrado! 🎉
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {debts.map((debt, i) => {
              const key = `${debt.from}:${debt.to}:${debt.amount}`
              const settled = settledSet.has(key)
              const fromUser = userMap[debt.from]
              const toUser = userMap[debt.to]
              return (
                <div
                  key={i}
                  className="bg-[#F1F0F5] rounded-2xl p-4 flex items-center justify-between"
                  style={{ opacity: settled ? 0.4 : 1 }}
                >
                  <div className="flex items-center gap-2">
                    <Avatar name={fromUser?.name} color={fromUser?.avatarColor} size={32} />
                    <div className="flex flex-col">
                      <span className="text-[13px] font-medium text-dark" style={{ textDecoration: settled ? 'line-through' : 'none' }}>
                        {fromUser?.name} → {toUser?.name}
                      </span>
                      <span className="text-[12px] text-[rgba(26,22,18,0.5)]">{formatCOP(debt.amount)}</span>
                    </div>
                  </div>
                  {!settled && (
                    <button
                      onClick={() => onSettle(debt)}
                      className="px-3 py-1.5 rounded-xl text-[12px] font-medium"
                      style={{ background: '#EDD96A', color: '#1A1612' }}
                    >
                      Saldar
                    </button>
                  )}
                  {settled && (
                    <span className="text-[12px] text-[rgba(26,22,18,0.4)]">Saldado ✓</span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function TodosTab({ expenses, userMap, loading }) {
  if (loading) return (
    <div className="px-5 flex flex-col gap-2">
      {[1,2,3].map(i => <div key={i} className="h-20 bg-[#F1F0F5] rounded-2xl animate-pulse" />)}
    </div>
  )

  if (expenses.length === 0) return (
    <div className="px-5 text-center py-12 text-[rgba(26,22,18,0.4)]">Sin gastos registrados</div>
  )

  return (
    <div className="px-5 flex flex-col gap-2">
      {expenses.map((exp) => {
        const cat = CATEGORIES.find((c) => c.value === exp.category) || CATEGORIES[4]
        const paidBy = userMap[exp.paidByUserId]
        const perPerson = exp.splitBetween?.length > 0 ? exp.amountCop / exp.splitBetween.length : exp.amountCop
        return (
          <div key={exp.id} className="bg-[#F1F0F5] rounded-2xl p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-[16px]"
                  style={{ background: cat.color }}
                >
                  {cat.icon}
                </div>
                <div>
                  <p className="font-medium text-[14px] text-dark">{exp.name}</p>
                  <p className="text-[12px] text-[rgba(26,22,18,0.5)]">
                    Pagó {paidBy?.name} · {exp.date && format(new Date(exp.date), "d MMM", { locale: es })}
                  </p>
                </div>
              </div>
              <p className="font-semibold text-[15px] text-dark">{formatCOP(exp.amountCop)}</p>
            </div>
            <div className="flex gap-1 flex-wrap">
              {exp.splitBetween?.map((uid) => {
                const u = userMap[uid]
                return (
                  <div key={uid} className="flex items-center gap-1 bg-white rounded-xl px-2 py-1">
                    <Avatar name={u?.name} color={u?.avatarColor} size={18} />
                    <span className="text-[11px] text-[rgba(26,22,18,0.6)]">{formatCOP(perPerson)}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function CategoriasTab({ expenses, loading }) {
  if (loading) return (
    <div className="px-5 flex flex-col gap-3">
      {[1,2,3].map(i => <div key={i} className="h-16 bg-[#F1F0F5] rounded-2xl animate-pulse" />)}
    </div>
  )

  const totals = {}
  expenses.forEach((e) => {
    totals[e.category] = (totals[e.category] || 0) + e.amountCop
  })
  const grand = Object.values(totals).reduce((a, b) => a + b, 0)

  return (
    <div className="px-5 flex flex-col gap-3">
      {CATEGORIES.map((cat) => {
        const total = totals[cat.value] || 0
        const pct = grand > 0 ? (total / grand) * 100 : 0
        return (
          <div key={cat.value} className="bg-[#F1F0F5] rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-[14px]"
                  style={{ background: cat.color }}
                >
                  {cat.icon}
                </div>
                <span className="font-medium text-[14px] text-dark">{cat.value}</span>
              </div>
              <span className="font-semibold text-[14px] text-dark">{formatCOP(total)}</span>
            </div>
            <div className="w-full h-2 bg-[#E8E4DE] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, background: cat.color }}
              />
            </div>
            <p className="text-[11px] text-[rgba(26,22,18,0.4)] mt-1">{pct.toFixed(0)}% del total</p>
          </div>
        )
      })}
    </div>
  )
}

function ExpenseForm({ users, currentUid, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: '',
    amountCop: '',
    category: 'Alojamiento',
    paidByUserId: currentUid,
    splitBetween: users.map((u) => u.uid),
    date: format(new Date(), 'yyyy-MM-dd'),
  })
  const [submitting, setSubmitting] = useState(false)

  function toggleSplit(uid) {
    setForm((f) => ({
      ...f,
      splitBetween: f.splitBetween.includes(uid)
        ? f.splitBetween.filter((id) => id !== uid)
        : [...f.splitBetween, uid],
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name || !form.amountCop) return
    setSubmitting(true)
    try {
      await addDoc(collection(db, 'expenses'), {
        name: form.name,
        amountCop: Number(form.amountCop),
        category: form.category,
        paidByUserId: form.paidByUserId,
        splitBetween: form.splitBetween,
        date: form.date,
        createdAt: serverTimestamp(),
      })
      onSaved()
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  const perPerson = form.splitBetween.length > 0 && form.amountCop
    ? Number(form.amountCop) / form.splitBetween.length
    : 0

  return (
    <div
      className="fixed z-[60] bg-[#FAF7F4] flex flex-col"
      style={{ top: 0, left: '50%', right: 'auto', bottom: 0, transform: 'translateX(-50%)', width: '100%', maxWidth: 430 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-14 pb-4 border-b border-[#E8E4DE] shrink-0">
        <div>
          <h2 className="text-[22px] font-bold text-dark">Agregar gasto</h2>
          <p className="text-[13px] text-[rgba(26,22,18,0.5)] mt-0.5">San Andrés 2026</p>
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

      {/* Scrollable form */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-5 pb-10">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-1.5 uppercase tracking-wide">Descripción</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A]"
              placeholder="Ej. Hotel San Andrés"
              required
            />
          </div>

          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-1.5 uppercase tracking-wide">Monto (COP)</label>
            <input
              type="number"
              value={form.amountCop}
              onChange={(e) => setForm({ ...form, amountCop: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A]"
              placeholder="1200000"
              required
            />
            {perPerson > 0 && (
              <p className="text-[12px] text-[rgba(26,22,18,0.5)] mt-1">
                {formatCOP(perPerson)} por persona
              </p>
            )}
          </div>

          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-2 uppercase tracking-wide">Categoría</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setForm({ ...form, category: c.value })}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-2xl text-[13px] font-semibold"
                  style={{ background: form.category === c.value ? c.color : '#F1F0F5', color: '#1A1612' }}
                >
                  {c.icon} {c.value}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-2 uppercase tracking-wide">Pagó</label>
            <div className="flex gap-2 flex-wrap">
              {users.map((u) => (
                <button
                  key={u.uid}
                  type="button"
                  onClick={() => setForm({ ...form, paidByUserId: u.uid })}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-2xl text-[13px] font-semibold"
                  style={{ background: form.paidByUserId === u.uid ? u.avatarColor : '#F1F0F5', color: '#1A1612' }}
                >
                  <Avatar name={u.name} color={u.avatarColor} size={22} />
                  {u.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-2 uppercase tracking-wide">Dividir entre</label>
            <div className="flex gap-2 flex-wrap">
              {users.map((u) => (
                <button
                  key={u.uid}
                  type="button"
                  onClick={() => toggleSplit(u.uid)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-2xl text-[13px] font-semibold"
                  style={{
                    background: form.splitBetween.includes(u.uid) ? u.avatarColor : '#F1F0F5',
                    color: '#1A1612',
                    opacity: form.splitBetween.includes(u.uid) ? 1 : 0.5,
                  }}
                >
                  <Avatar name={u.name} color={u.avatarColor} size={22} />
                  {u.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[13px] font-semibold text-[rgba(26,22,18,0.7)] block mb-1.5 uppercase tracking-wide">Fecha</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-2xl font-bold text-[16px] text-dark"
            style={{ background: '#EDD96A', opacity: submitting ? 0.6 : 1 }}
          >
            {submitting ? 'Guardando…' : 'Agregar gasto'}
          </button>
        </form>
      </div>
    </div>
  )
}

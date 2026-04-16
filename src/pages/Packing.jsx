import { useState, useEffect } from 'react'
import {
  collection, getDocs, addDoc, updateDoc, deleteDoc, doc,
  query, where, serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import SegmentedControl from '../components/SegmentedControl'
import Avatar from '../components/Avatar'

const TABS = [
  { label: 'Mi lista', value: 'mia' },
  { label: 'Carrera', value: 'carrera' },
  { label: 'Grupo', value: 'grupo' },
]

const RACE_ESSENTIALS = [
  'Tenis de correr',
  'Número de carrera',
  'Geles energéticos',
  'Chaleco de hidratación',
  'Reloj GPS',
  'Bloqueador SPF50+',
  'Medias técnicas',
  'Crema anti-rozaduras',
]

export default function Packing() {
  const { user } = useAuth()
  const [tab, setTab] = useState('mia')
  const [myItems, setMyItems] = useState([])
  const [raceItems, setRaceItems] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [allItems, setAllItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [newItem, setNewItem] = useState('')
  const [adding, setAdding] = useState(false)

  useEffect(() => { loadData() }, [])

  async function loadData() {
    setLoading(true)
    try {
      const [itemsSnap, usersSnap] = await Promise.all([
        getDocs(collection(db, 'packingItems')),
        getDocs(collection(db, 'users')),
      ])
      const items = []
      itemsSnap.forEach((d) => items.push({ id: d.id, ...d.data() }))
      const users = []
      usersSnap.forEach((d) => users.push({ uid: d.id, ...d.data() }))

      setMyItems(items.filter((i) => i.userId === user.uid && !i.isShared))
      setRaceItems(items.filter((i) => i.isShared))
      setAllItems(items)
      setAllUsers(users)
    } finally {
      setLoading(false)
    }
  }

  async function toggleItem(item) {
    await updateDoc(doc(db, 'packingItems', item.id), {
      isChecked: !item.isChecked,
    })
    await loadData()
  }

  async function addItem() {
    if (!newItem.trim()) return
    setAdding(true)
    try {
      await addDoc(collection(db, 'packingItems'), {
        userId: user.uid,
        name: newItem.trim(),
        isChecked: false,
        isShared: false,
        category: 'personal',
        createdAt: serverTimestamp(),
      })
      setNewItem('')
      await loadData()
    } finally {
      setAdding(false)
    }
  }

  async function deleteItem(id) {
    await deleteDoc(doc(db, 'packingItems', id))
    await loadData()
  }

  async function createRaceItem(name) {
    await addDoc(collection(db, 'packingItems'), {
      userId: user.uid,
      name,
      isChecked: true,
      isShared: true,
      category: 'race',
      createdAt: serverTimestamp(),
    })
    await loadData()
  }

  // Overall progress for current user
  const myAll = allItems.filter((i) => i.userId === user.uid)
  const myChecked = myAll.filter((i) => i.isChecked).length
  const overallPct = myAll.length > 0 ? Math.round((myChecked / myAll.length) * 100) : 0

  return (
    <div className="scrollable-content">
      <div className="px-5 pt-12 pb-4">
        <h1 className="text-[28px] font-semibold text-dark">Maleta</h1>
      </div>

      {/* Overall progress */}
      <div className="px-5 mb-5">
        <div className="bg-[#F1F0F5] rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[13px] font-medium text-[rgba(26,22,18,0.7)]">Tu progreso</p>
            <p className="text-[13px] font-semibold text-dark">{overallPct}%</p>
          </div>
          <div className="w-full h-2.5 bg-[#E8E4DE] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${overallPct}%`, background: '#EDD96A' }}
            />
          </div>
          <p className="text-[11px] text-[rgba(26,22,18,0.4)] mt-1">
            {myChecked} de {myAll.length} items listos
          </p>
        </div>
      </div>

      <div className="px-5 mb-5">
        <SegmentedControl options={TABS} value={tab} onChange={setTab} />
      </div>

      {tab === 'mia' && (
        <MiListaTab
          items={myItems}
          loading={loading}
          newItem={newItem}
          onNewItem={setNewItem}
          onAdd={addItem}
          onToggle={toggleItem}
          onDelete={deleteItem}
          adding={adding}
        />
      )}
      {tab === 'carrera' && (
        <CarreraTab
          raceItems={raceItems}
          currentUid={user.uid}
          loading={loading}
          onToggle={toggleItem}
          onCreateAndToggle={createRaceItem}
        />
      )}
      {tab === 'grupo' && (
        <GrupoTab allUsers={allUsers} allItems={allItems} loading={loading} />
      )}
    </div>
  )
}

function MiListaTab({ items, loading, newItem, onNewItem, onAdd, onToggle, onDelete, adding }) {
  function handleKeyDown(e) {
    if (e.key === 'Enter') { e.preventDefault(); onAdd() }
  }

  return (
    <div className="px-5 flex flex-col gap-3">
      {/* Add item */}
      <div className="flex gap-2">
        <input
          type="text"
          value={newItem}
          onChange={(e) => onNewItem(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 px-4 py-3 rounded-2xl bg-[#F1F0F5] text-dark text-[14px] outline-none focus:ring-2 focus:ring-[#EDD96A]"
          placeholder="Agregar item…"
        />
        <button
          onClick={onAdd}
          disabled={adding || !newItem.trim()}
          className="px-4 py-3 rounded-2xl font-semibold text-[14px] text-dark"
          style={{ background: '#EDD96A', opacity: adding || !newItem.trim() ? 0.5 : 1 }}
        >
          +
        </button>
      </div>

      {loading ? (
        [1,2,3,4].map(i => <div key={i} className="h-12 bg-[#F1F0F5] rounded-2xl animate-pulse" />)
      ) : items.length === 0 ? (
        <div className="text-center py-8 text-[rgba(26,22,18,0.4)]">Tu lista está vacía</div>
      ) : (
        items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 bg-[#F1F0F5] rounded-2xl px-4 py-3"
          >
            <button
              onClick={() => onToggle(item)}
              className="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all"
              style={{
                borderColor: item.isChecked ? '#EDD96A' : 'rgba(26,22,18,0.2)',
                background: item.isChecked ? '#EDD96A' : 'transparent',
              }}
            >
              {item.isChecked && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1A1612" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              )}
            </button>
            <span
              className="flex-1 text-[14px] font-medium"
              style={{
                color: item.isChecked ? 'rgba(26,22,18,0.4)' : '#1A1612',
                textDecoration: item.isChecked ? 'line-through' : 'none',
              }}
            >
              {item.name}
            </span>
            <button
              onClick={() => onDelete(item.id)}
              className="text-[rgba(26,22,18,0.3)] p-1"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        ))
      )}
    </div>
  )
}

function CarreraTab({ raceItems, currentUid, loading, onToggle, onCreateAndToggle }) {
  if (loading) return (
    <div className="px-5 flex flex-col gap-2">
      {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="h-12 bg-[#F1F0F5] rounded-2xl animate-pulse" />)}
    </div>
  )

  function handleTap(name) {
    const myItem = raceItems.find((i) => i.userId === currentUid && i.name === name)
    if (myItem) {
      onToggle(myItem)
    } else {
      onCreateAndToggle(name)
    }
  }

  return (
    <div className="px-5 flex flex-col gap-2">
      <div className="bg-[#EDD96A] bg-opacity-30 rounded-2xl p-3 mb-1">
        <p className="text-[12px] text-[rgba(26,22,18,0.6)] text-center">
          Lista compartida. Marca tus propios items.
        </p>
      </div>
      {RACE_ESSENTIALS.map((name) => {
        const myItem = raceItems.find((i) => i.userId === currentUid && i.name === name)
        const isChecked = myItem?.isChecked || false
        return (
          <div
            key={name}
            className="flex items-center gap-3 bg-[#F1F0F5] rounded-2xl px-4 py-3"
          >
            <button
              onClick={() => handleTap(name)}
              className="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all"
              style={{
                borderColor: isChecked ? '#EDD96A' : 'rgba(26,22,18,0.2)',
                background: isChecked ? '#EDD96A' : 'transparent',
              }}
            >
              {isChecked && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1A1612" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              )}
            </button>
            <span
              className="flex-1 text-[14px] font-medium"
              style={{
                color: isChecked ? 'rgba(26,22,18,0.4)' : '#1A1612',
                textDecoration: isChecked ? 'line-through' : 'none',
              }}
            >
              {name}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function GrupoTab({ allUsers, allItems, loading }) {
  if (loading) return (
    <div className="px-5 flex flex-col gap-3">
      {[1,2,3,4].map(i => <div key={i} className="h-20 bg-[#F1F0F5] rounded-2xl animate-pulse" />)}
    </div>
  )

  return (
    <div className="px-5 flex flex-col gap-3">
      {allUsers.map((u) => {
        const userItems = allItems.filter((i) => i.userId === u.uid)
        const checked = userItems.filter((i) => i.isChecked).length
        const pct = userItems.length > 0 ? Math.round((checked / userItems.length) * 100) : 0
        return (
          <div key={u.uid} className="bg-[#F1F0F5] rounded-2xl p-4">
            <div className="flex items-center gap-3 mb-3">
              <Avatar name={u.name} color={u.avatarColor} size={36} />
              <div className="flex-1">
                <p className="font-medium text-[14px] text-dark">{u.name}</p>
                <p className="text-[12px] text-[rgba(26,22,18,0.5)]">
                  {checked}/{userItems.length} items
                </p>
              </div>
              <span className="text-[14px] font-semibold text-dark">{pct}%</span>
            </div>
            <div className="w-full h-2 bg-[#E8E4DE] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, background: u.avatarColor }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

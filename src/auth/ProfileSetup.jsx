import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { serverTimestamp } from 'firebase/firestore'

const AVATAR_COLORS = [
  { color: '#E8C0D0', label: 'Rosa' },
  { color: '#B8C8E0', label: 'Azul' },
  { color: '#C8D8B0', label: 'Oliva' },
  { color: '#EDD96A', label: 'Dorado' },
]

const AVATAR_DARK = {
  '#E8C0D0': '#7A2E4A',
  '#B8C8E0': '#1A3A6B',
  '#C8D8B0': '#3A5A20',
  '#EDD96A': '#5A4200',
}

export default function ProfileSetup() {
  const { user, saveProfile } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [avatarColor, setAvatarColor] = useState('#E8C0D0')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return setError('Ingresa tu nombre.')
    setError('')
    setLoading(true)
    try {
      await saveProfile(user.uid, {
        name: name.trim(),
        avatarColor,
        email: user.email,
        createdAt: serverTimestamp(),
      })
      navigate('/')
    } catch {
      setError('Error guardando perfil. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell">
      <div className="flex flex-col min-h-dvh px-6 pt-16 pb-10">
        <div className="mb-10">
          <p className="text-sm text-[rgba(26,22,18,0.5)] font-medium mb-1">Último paso</p>
          <h1 className="text-[32px] leading-tight font-normal text-dark">
            ¿Cómo te<br />
            <span className="font-semibold">llamamos?</span>
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6 flex-1">
          <div>
            <label className="block text-sm font-medium text-[rgba(26,22,18,0.7)] mb-1.5">
              Nombre
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl bg-[#F1F0F5] text-dark placeholder-[rgba(26,22,18,0.3)] text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A]"
              placeholder="Ej. Vally"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[rgba(26,22,18,0.7)] mb-3">
              Color de avatar
            </label>
            <div className="flex gap-3">
              {AVATAR_COLORS.map(({ color, label }) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAvatarColor(color)}
                  className="flex flex-col items-center gap-2 flex-1"
                >
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center transition-transform"
                    style={{
                      background: color,
                      transform: avatarColor === color ? 'scale(1.15)' : 'scale(1)',
                      boxShadow: avatarColor === color ? `0 0 0 3px #1A1612` : 'none',
                    }}
                  >
                    <span
                      className="text-lg font-semibold"
                      style={{ color: AVATAR_DARK[color] }}
                    >
                      {name ? name[0].toUpperCase() : '?'}
                    </span>
                  </div>
                  <span className="text-[11px] text-[rgba(26,22,18,0.5)]">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          {name && (
            <div className="bg-[#F1F0F5] rounded-2xl p-4 flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center font-semibold text-lg shrink-0"
                style={{ background: avatarColor, color: AVATAR_DARK[avatarColor] }}
              >
                {name[0].toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-dark">{name}</p>
                <p className="text-sm text-[rgba(26,22,18,0.5)]">{user?.email}</p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-2xl">
              {error}
            </div>
          )}

          <div className="mt-auto pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl font-semibold text-[15px] text-dark transition-opacity"
              style={{ background: '#EDD96A', opacity: loading ? 0.6 : 1 }}
            >
              {loading ? 'Guardando…' : '¡Listo, a correr!'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

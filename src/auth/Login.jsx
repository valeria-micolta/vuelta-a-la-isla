import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import RunnerFloating from '../components/RunnerFloating'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setError(errorMessage(err.code))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell" style={{ background: '#FAF7F4', position: 'relative', overflow: 'hidden' }}>
      {/* RunnerFloating illustration – bottom-right decorative */}
      <div className="absolute bottom-0 right-0 pointer-events-none z-0">
        <RunnerFloating width={160} style={{ opacity: 0.82 }} />
      </div>
      <div className="relative z-10 flex flex-col min-h-dvh px-6 pt-16 pb-10">
        <div className="mb-10">
          <p className="text-sm text-[rgba(26,22,18,0.5)] font-medium mb-1">Bienvenida 👋</p>
          <h1 className="text-[32px] leading-tight font-normal text-dark">
            Lista para<br />
            <span className="font-semibold">correr.</span>
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 flex-1">
          <div>
            <label className="block text-sm font-medium text-[rgba(26,22,18,0.7)] mb-1.5">
              Correo
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl bg-[#F1F0F5] text-dark placeholder-[rgba(26,22,18,0.3)] text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A]"
              placeholder="tu@correo.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[rgba(26,22,18,0.7)] mb-1.5">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl bg-[#F1F0F5] text-dark placeholder-[rgba(26,22,18,0.3)] text-[15px] outline-none focus:ring-2 focus:ring-[#EDD96A]"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-2xl">
              {error}
            </div>
          )}

          <div className="mt-auto pt-6">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl font-semibold text-[15px] text-dark transition-opacity"
              style={{ background: '#EDD96A', opacity: loading ? 0.6 : 1 }}
            >
              {loading ? 'Entrando…' : 'Entrar'}
            </button>
            <p className="text-center text-sm text-[rgba(26,22,18,0.5)] mt-4">
              ¿Sin cuenta?{' '}
              <Link to="/signup" className="font-semibold text-dark underline">
                Regístrate
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}

function errorMessage(code) {
  switch (code) {
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Correo o contraseña incorrectos.'
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Intenta más tarde.'
    default:
      return 'Ocurrió un error. Intenta de nuevo.'
  }
}

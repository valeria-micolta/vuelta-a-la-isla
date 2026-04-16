import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password.length < 6) {
      return setError('La contraseña debe tener al menos 6 caracteres.')
    }
    setLoading(true)
    try {
      await signup(email, password)
      navigate('/perfil')
    } catch (err) {
      setError(errorMessage(err.code))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell">
      <div className="flex flex-col min-h-dvh px-6 pt-16 pb-10">
        <div className="mb-10">
          <p className="text-sm text-[rgba(26,22,18,0.5)] font-medium mb-1">Nueva cuenta</p>
          <h1 className="text-[32px] leading-tight font-normal text-dark">
            Únete al<br />
            <span className="font-semibold">equipo.</span>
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
              placeholder="Mínimo 6 caracteres"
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
              {loading ? 'Creando cuenta…' : 'Crear cuenta'}
            </button>
            <p className="text-center text-sm text-[rgba(26,22,18,0.5)] mt-4">
              ¿Ya tienes cuenta?{' '}
              <Link to="/login" className="font-semibold text-dark underline">
                Inicia sesión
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
    case 'auth/email-already-in-use':
      return 'Ese correo ya está registrado.'
    case 'auth/invalid-email':
      return 'Correo inválido.'
    case 'auth/weak-password':
      return 'La contraseña es muy débil.'
    default:
      return 'Ocurrió un error. Intenta de nuevo.'
  }
}

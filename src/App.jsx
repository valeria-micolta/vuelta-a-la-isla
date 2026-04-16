import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './auth/Login'
import Signup from './auth/Signup'
import ProfileSetup from './auth/ProfileSetup'
import Home from './pages/Home'
import Training from './pages/Training'
import Itinerary from './pages/Itinerary'
import Expenses from './pages/Expenses'
import Packing from './pages/Packing'
import BottomNav from './components/BottomNav'

function AppShell() {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="app-shell flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#EDD96A] border-t-transparent animate-spin" />
          <p className="text-[13px] text-[rgba(26,22,18,0.5)]">Cargando…</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  if (!profile) {
    return (
      <Routes>
        <Route path="/perfil" element={<ProfileSetup />} />
        <Route path="*" element={<Navigate to="/perfil" replace />} />
      </Routes>
    )
  }

  return (
    <div className="app-shell">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/entreno" element={<Training />} />
        <Route path="/itinerario" element={<Itinerary />} />
        <Route path="/gastos" element={<Expenses />} />
        <Route path="/maleta" element={<Packing />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <BottomNav />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  )
}

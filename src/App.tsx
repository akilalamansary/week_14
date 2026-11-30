import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { FirebaseSetupBanner } from '@/components/FirebaseSetupBanner'
import { Navbar } from '@/components/Navbar'
import { PrivateRoute } from '@/components/PrivateRoute'
import { AuthProvider } from '@/context/AuthContext'
import { DashboardPage } from '@/pages/DashboardPage'
import { LandingPage } from '@/pages/LandingPage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { RegisterPage } from '@/pages/RegisterPage'

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
          <Navbar />
          <FirebaseSetupBanner />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route element={<PrivateRoute />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <footer className="border-t border-slate-900 py-5 text-center text-xs text-slate-500">
            StudyFlow • Week 14 Challenge (React + Vite + Tailwind CSS + Firebase Auth)
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App

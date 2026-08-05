import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAdminAuthStore } from '../stores/adminAuthStore'

function BootLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-50 dark:bg-zinc-950">
      <span className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">
        Softelle<span className="text-blush-dark dark:text-blush"> Admin</span>
      </span>
      <div className="flex gap-1.5">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="size-2 animate-bounce rounded-full bg-zinc-400 dark:bg-zinc-600"
            style={{ animationDelay: `${dot * 0.12}s` }}
          />
        ))}
      </div>
    </div>
  )
}

function AdminGuard() {
  const location = useLocation()
  const status = useAdminAuthStore((state) => state.status)
  const ensureSeeded = useAdminAuthStore((state) => state.ensureSeeded)
  const session = useAdminAuthStore((state) => state.session)
  const hasExpired = useAdminAuthStore((state) => state.hasExpiredSession)
  const logout = useAdminAuthStore((state) => state.logout)

  const expired = Boolean(session) && hasExpired()

  useEffect(() => {
    if (status !== 'ready') ensureSeeded()
  }, [status, ensureSeeded])

  useEffect(() => {
    if (expired) logout('auth.session_expired')
  }, [expired, logout])

  if (status !== 'ready') return <BootLoader />
  if (expired) return <Navigate to="/admin/login" replace />

  const isLogin = location.pathname === '/admin/login'

  if (!session && !isLogin) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }
  if (session && isLogin) return <Navigate to="/admin" replace />

  return <Outlet />
}

export default AdminGuard

import { Navigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"

export function ProtectedRoute({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isAuthLoading = useAuthStore((state) => state.isAuthLoading)

  if (isAuthLoading) {
    return (
      <div className="rounded-xl border bg-white p-6 text-center">
        <p className="text-gray-600">Проверяем авторизацию...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}
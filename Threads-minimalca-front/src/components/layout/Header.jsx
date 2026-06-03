import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  FaHome,
  FaUser,
  FaSignInAlt,
  FaUserPlus,
  FaSignOutAlt,
} from 'react-icons/fa'

const Header = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const navLinkClass = ({ isActive }) =>
    isActive
      ? 'group/link flex items-center gap-4 rounded-2xl bg-black px-4 py-3 text-white transition-all'
      : 'group/link flex items-center gap-4 rounded-2xl px-4 py-3 text-gray-500 transition-all hover:bg-gray-100 hover:text-black'

  return (
    <aside className="group fixed right-0 top-0 z-50 flex h-screen w-20 flex-col border-l border-gray-200 bg-white px-3 py-5 transition-all duration-300 hover:w-64">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black text-xl font-bold text-white">
          T
        </div>

        <div className="overflow-hidden opacity-0 transition-all duration-300 group-hover:opacity-100">
          <h1 className="whitespace-nowrap text-xl font-bold text-black">
            Threads
          </h1>
          <p className="whitespace-nowrap text-sm text-gray-500">
            Мини-соцсеть
          </p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-2">
        <NavLink to="/" className={navLinkClass}>
          <FaHome className="shrink-0 text-2xl" />
          <span className="whitespace-nowrap opacity-0 transition-all duration-300 group-hover:opacity-100">
            Лента
          </span>
        </NavLink>

        {!isAuthenticated && (
          <>
            <NavLink to="/login" className={navLinkClass}>
              <FaSignInAlt className="shrink-0 text-2xl" />
              <span className="whitespace-nowrap opacity-0 transition-all duration-300 group-hover:opacity-100">
                Вход
              </span>
            </NavLink>

            <NavLink to="/register" className={navLinkClass}>
              <FaUserPlus className="shrink-0 text-2xl" />
              <span className="whitespace-nowrap opacity-0 transition-all duration-300 group-hover:opacity-100">
                Регистрация
              </span>
            </NavLink>
          </>
        )}

        {isAuthenticated && (
          <NavLink to="/profile" className={navLinkClass}>
            <FaUser className="shrink-0 text-2xl" />
            <span className="whitespace-nowrap opacity-0 transition-all duration-300 group-hover:opacity-100">
              {user?.name || 'Профиль'}
            </span>
          </NavLink>
        )}
      </nav>

      {isAuthenticated && (
        <div className="border-t border-gray-200 pt-4">
          <Button
            variant="outline"
            onClick={handleLogout}
            className="flex w-full items-center justify-start gap-4 overflow-hidden rounded-2xl px-4 py-6"
          >
            <FaSignOutAlt className="shrink-0 text-2xl" />

            <span className="whitespace-nowrap opacity-0 transition-all duration-300 group-hover:opacity-100">
              Выйти
            </span>
          </Button>
        </div>
      )}
    </aside>
  )
}

export default Header
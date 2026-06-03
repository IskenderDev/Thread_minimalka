import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import Posts from './pages/Posts'
import Login from './pages/Login'
import Register from './pages/Register'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import ProfilePage from './pages/ProfilePage'
import { useAuthStore } from './store/authStore'

const App = () => {
  const checkAuth = useAuthStore((state) => state.checkAuth)
  useEffect(() => {
    checkAuth()
  }, [checkAuth])
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path='/' element={<Posts />} />
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />
        <Route path="/profile" element={
          <ProtectedRoute> 
            <ProfilePage />
          </ProtectedRoute>} />
      </Route>
    </Routes>
  )
}

export default App

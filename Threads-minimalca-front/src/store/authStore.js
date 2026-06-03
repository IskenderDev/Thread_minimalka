import { create } from "zustand"
import { getMe, loginUser, registerUser } from "@/api/authApi"

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isAuthLoading: true,

  checkAuth: async () => {
    const accessToken = localStorage.getItem("accessToken")
    console.log(accessToken);
    

    if (!accessToken) {
      set({
        user: null,
        isAuthenticated: false,
        isAuthLoading: false,
      })

      return
    }

    try {
      const currentUser = await getMe()

      set({
        user: currentUser,
        isAuthenticated: true,
        isAuthLoading: false,
      })
    } catch (err) {
      console.error(err)

      localStorage.removeItem("accessToken")
      localStorage.removeItem("refreshToken")

      set({
        user: null,
        isAuthenticated: false,
        isAuthLoading: false,
      })
    }
  },

  login: async (credentials) => {
    const tokenData = await loginUser(credentials)

    localStorage.setItem("accessToken", tokenData.access)
    localStorage.setItem("refreshToken", tokenData.refresh)

    const currentUser = await getMe()

    set({
      user: currentUser,
      isAuthenticated: true,
      isAuthLoading: false,
    })

    return currentUser
  },

  register: async (formData) => {
    const registerData = await registerUser(formData)

    if (registerData.access) {
      localStorage.setItem("accessToken", registerData.access)
    }

    if (registerData.refresh) {
      localStorage.setItem("refreshToken", registerData.refresh)
    }

    let currentUser = registerData.user

    if (!currentUser) {
      currentUser = await getMe()
    }

    set({
      user: currentUser,
      isAuthenticated: true,
      isAuthLoading: false,
    })

    return currentUser
  },

  logout: () => {
    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")

    set({
      user: null,
      isAuthenticated: false,
      isAuthLoading: false,
    })
  },
}))

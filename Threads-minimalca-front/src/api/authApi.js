import { apiClient } from "./client"

export async function registerUser(data) {
  const response = await apiClient.post("/auth/register/", data)
  return response.data
}

export async function loginUser(data) {
  const response = await apiClient.post("/auth/login/", data)
  return response.data
}

export async function getMe() {
  const response = await apiClient.get("/me/")
  return response.data
}

export async function createTelegramLinkCode() {
  const response = await apiClient.post("/telegram/link-code/")
  return response.data
}

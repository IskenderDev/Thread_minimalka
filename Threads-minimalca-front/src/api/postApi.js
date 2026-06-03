import { apiClient } from "./client"

export async function getPosts() {
  const response = await apiClient.get("/posts/")
  return response.data
}

export async function createPost(data) {
  const response = await apiClient.post("/posts/", data)
  return response.data
}

export async function like(id) {
  const response = await apiClient.post(`/posts/${id}/like/`)
  return response.data
}

export async function unlike(id) {
  const response = await apiClient.post(`/posts/${id}/unlike/`)
  return response.data
}

export async function getComments(postId) {
  const response = await apiClient.get(`/posts/${postId}/comments/`)
  return response.data
}

export async function createComment(postId, data) {
  const response = await apiClient.post(`/posts/${postId}/comments/`, data)
  return response.data
}

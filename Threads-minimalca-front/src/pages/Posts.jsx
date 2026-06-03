import { createPost, getPosts } from "@/api/postApi"
import { PostCard } from "@/components/post/Post"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useAuthStore } from "@/store/authStore"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

function normalizePosts(data) {
  if (Array.isArray(data)) {
    return data
  }

  if (Array.isArray(data.results)) {
    return data.results
  }

  return []
}

export default function Posts() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const [posts, setPosts] = useState([])
  const [text, setText] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")

  async function loadPosts() {
    try {
      setError("")
      const data = await getPosts()

      setPosts(normalizePosts(data))
    } catch (err) {
      console.error(err)
      setError("Не удалось загрузить посты. Проверь, что backend запущен.")
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const cleanText = text.trim()

    if (!cleanText) return

    try {
      setIsSaving(true)
      setError("")
      const newPost = await createPost({ text: cleanText })

      setPosts((prev) => [newPost, ...prev])
      setText("")
    } catch (err) {
      console.error(err)
      setError("Не удалось создать пост.")
    } finally {
      setIsSaving(false)
    }
  }

  useEffect(() => {
    let isMounted = true

    getPosts()
      .then((data) => {
        if (!isMounted) return
        setPosts(normalizePosts(data))
      })
      .catch((err) => {
        if (!isMounted) return
        console.error(err)
        setError("Не удалось загрузить посты. Проверь, что backend запущен.")
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Лента</h1>
      </div>

      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-gray-200 bg-white p-4">
          <Textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Что нового?"
            rows={3}
            maxLength={500}
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-gray-500">{text.length}/500</span>
            <Button type="submit" size="sm" disabled={isSaving || !text.trim()}>
              {isSaving ? "Публикуем..." : "Опубликовать"}
            </Button>
          </div>
        </form>
      ) : (
        <div className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-700">
          <Link to="/login" className="font-medium text-black hover:underline">Войди</Link>
          {" "}или{" "}
          <Link to="/register" className="font-medium text-black hover:underline">зарегистрируйся</Link>
          , чтобы писать посты, ставить лайки и оставлять комментарии.
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {isLoading && (
        <div className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-600">
          Загружаем посты...
        </div>
      )}

      {!isLoading && posts.length === 0 && (
        <div className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-600">
          Пока нет постов.
        </div>
      )}

      <div className="space-y-4">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} onPostChanged={loadPosts} />
        ))}
      </div>
    </section>
  )
}

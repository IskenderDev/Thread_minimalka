import { createComment, getComments, like, unlike } from "@/api/postApi"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { useAuthStore } from "@/store/authStore"
import { Heart, MessageCircle, Send } from "lucide-react"
import { useState } from "react"

const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
})

function normalizeComments(data) {
  if (Array.isArray(data)) {
    return data
  }

  if (Array.isArray(data.results)) {
    return data.results
  }

  return []
}

export function PostCard({ post, onPostChanged }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const [isLikeSaving, setIsLikeSaving] = useState(false)
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [commentsLoaded, setCommentsLoaded] = useState(false)
  const [comments, setComments] = useState([])
  const [commentText, setCommentText] = useState("")
  const [isCommentsLoading, setIsCommentsLoading] = useState(false)
  const [isCommentSaving, setIsCommentSaving] = useState(false)
  const [postError, setPostError] = useState("")
  const [commentsError, setCommentsError] = useState("")

  async function handleLike() {
    if (!isAuthenticated || isLikeSaving) return

    try {
      setIsLikeSaving(true)
      setPostError("")

      if (post.is_liked) {
        await unlike(post.id)
      } else {
        await like(post.id)
      }

      await onPostChanged?.()
    } catch (err) {
      console.error(err)
      setPostError("Не удалось обновить лайк.")
    } finally {
      setIsLikeSaving(false)
    }
  }

  async function loadComments() {
    try {
      setIsCommentsLoading(true)
      setCommentsError("")

      const data = await getComments(post.id)
      setComments(normalizeComments(data))
      setCommentsLoaded(true)
    } catch (err) {
      console.error(err)
      setCommentsError("Не удалось загрузить комментарии.")
    } finally {
      setIsCommentsLoading(false)
    }
  }

  async function handleToggleComments() {
    const shouldOpen = !commentsOpen
    setCommentsOpen(shouldOpen)

    if (shouldOpen && !commentsLoaded) {
      await loadComments()
    }
  }

  async function handleCommentSubmit(event) {
    event.preventDefault()

    const cleanText = commentText.trim()

    if (!isAuthenticated || !cleanText) return

    try {
      setIsCommentSaving(true)
      setCommentsError("")

      const newComment = await createComment(post.id, { text: cleanText })

      setComments((prev) => [newComment, ...prev])
      setCommentsLoaded(true)
      setCommentText("")

      await onPostChanged?.()
    } catch (err) {
      console.error(err)
      setCommentsError("Не удалось оставить комментарий.")
    } finally {
      setIsCommentSaving(false)
    }
  }

  return (
    <Card className="gap-3 py-4">
      <CardHeader className="px-4">
        <CardTitle className="flex items-center justify-between gap-3 text-base">
          <span>{post.author || "unknown"}</span>
          {post.created_at && (
            <span className="text-xs font-normal text-gray-500">
              {dateFormatter.format(new Date(post.created_at))}
            </span>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 px-4">
        <p className="whitespace-pre-wrap text-gray-900">{post.text}</p>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <Button
            type="button"
            variant={post.is_liked ? "default" : "outline"}
            size="sm"
            onClick={handleLike}
            disabled={!isAuthenticated || isLikeSaving}
            aria-pressed={post.is_liked}
          >
            <Heart className={post.is_liked ? "fill-current" : ""} />
            {post.is_liked ? "Убрать" : "Лайк"}
            <span>{post.likes_count ?? 0}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleToggleComments}
            aria-expanded={commentsOpen}
          >
            <MessageCircle />
            Комментарии
            <span>{post.comments_count ?? 0}</span>
          </Button>
        </div>

        {postError && (
          <p className="text-sm text-red-700">{postError}</p>
        )}

        {commentsOpen && (
          <div className="space-y-3 border-t border-gray-100 pt-3">
            {isAuthenticated ? (
              <form onSubmit={handleCommentSubmit} className="space-y-2">
                <Textarea
                  value={commentText}
                  onChange={(event) => setCommentText(event.target.value)}
                  placeholder="Оставить комментарий"
                  rows={2}
                  maxLength={300}
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-gray-500">{commentText.length}/300</span>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={isCommentSaving || !commentText.trim()}
                  >
                    <Send />
                    {isCommentSaving ? "Отправляем..." : "Отправить"}
                  </Button>
                </div>
              </form>
            ) : (
              <p className="rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-600">
                Войдите, чтобы оставить комментарий.
              </p>
            )}

            {commentsError && (
              <p className="text-sm text-red-700">{commentsError}</p>
            )}

            {isCommentsLoading && (
              <p className="text-sm text-gray-500">Загружаем комментарии...</p>
            )}

            {!isCommentsLoading && comments.length === 0 && (
              <p className="text-sm text-gray-500">Комментариев пока нет.</p>
            )}

            {!isCommentsLoading && comments.length > 0 && (
              <div className="space-y-3">
                {comments.map((comment) => (
                  <div key={comment.id} className="rounded-md bg-gray-50 px-3 py-2">
                    <div className="mb-1 flex items-center justify-between gap-3 text-xs text-gray-500">
                      <span className="font-medium text-gray-800">
                        {comment.author || "unknown"}
                      </span>
                      {comment.created_at && (
                        <span>{dateFormatter.format(new Date(comment.created_at))}</span>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-gray-900">{comment.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

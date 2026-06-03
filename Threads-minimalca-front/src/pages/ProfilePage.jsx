import { createTelegramLinkCode } from "@/api/authApi"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/authStore"
import { useEffect, useState } from "react"
import { FaTelegramPlane } from "react-icons/fa"

const ProfilePage = () => {
  const user = useAuthStore((state) => state.user)
  const checkAuth = useAuthStore((state) => state.checkAuth)
  const [telegramLink, setTelegramLink] = useState(null)
  const [isCreatingTelegramLink, setIsCreatingTelegramLink] = useState(false)
  const [isCheckingTelegram, setIsCheckingTelegram] = useState(false)
  const [telegramError, setTelegramError] = useState("")
  const [telegramMessage, setTelegramMessage] = useState("")

  useEffect(() => {
    if (!telegramLink || user?.telegram_connected) return undefined

    let isActive = true
    let attempts = 0

    const intervalId = window.setInterval(async () => {
      attempts += 1

      try {
        await checkAuth()
      } catch (err) {
        console.error(err)
      }

      if (!isActive || attempts >= 20) {
        window.clearInterval(intervalId)
      }
    }, 3000)

    return () => {
      isActive = false
      window.clearInterval(intervalId)
    }
  }, [checkAuth, telegramLink, user?.telegram_connected])

  useEffect(() => {
    if (!telegramLink || user?.telegram_connected) return undefined

    async function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        await checkAuth()
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [checkAuth, telegramLink, user?.telegram_connected])

  async function handleCreateTelegramLink() {
    try {
      setIsCreatingTelegramLink(true)
      setTelegramError("")
      setTelegramMessage("")

      const data = await createTelegramLinkCode()
      setTelegramLink(data)

      const telegramWindow = window.open(data.bot_url, "_blank", "noopener,noreferrer")

      if (telegramWindow) {
        telegramWindow.opener = null
      }
    } catch (err) {
      console.error(err)
      setTelegramError("Не удалось создать ссылку Telegram.")
    } finally {
      setIsCreatingTelegramLink(false)
    }
  }

  async function handleRefreshTelegramStatus() {
    try {
      setIsCheckingTelegram(true)
      setTelegramError("")
      setTelegramMessage("")

      await checkAuth()
      setTelegramMessage("Статус Telegram обновлён.")
    } catch (err) {
      console.error(err)
      setTelegramError("Не удалось обновить статус Telegram.")
    } finally {
      setIsCheckingTelegram(false)
    }
  }

  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-semibold">Профиль</h1>

      <Card className="py-5">
        <CardHeader>
          <CardTitle className="text-xl">{user?.name || "Пользователь"}</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-1 text-sm">
            <p className="text-gray-500">Логин</p>
            <p className="font-medium">@{user?.username}</p>
          </div>

          {user?.bio && (
            <div className="space-y-1 text-sm">
              <p className="text-gray-500">О себе</p>
              <p className="whitespace-pre-wrap">{user.bio}</p>
            </div>
          )}

          <div className="space-y-2 text-sm">
            <p className="text-gray-500">Telegram</p>
            <p>
              {user?.telegram_connected
                ? `Подключён${user.telegram_name ? `: ${user.telegram_name}` : ""}${user.telegram_username ? ` (@${user.telegram_username})` : ""}`
                : "Не подключён"}
            </p>

            {!user?.telegram_connected && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button
                  type="button"
                  onClick={handleCreateTelegramLink}
                  disabled={isCreatingTelegramLink}
                >
                  <FaTelegramPlane />
                  {isCreatingTelegramLink ? "Создаём..." : "Подключить Telegram"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleRefreshTelegramStatus}
                  disabled={isCheckingTelegram}
                >
                  {isCheckingTelegram ? "Проверяем..." : "Проверить статус"}
                </Button>
              </div>
            )}

            {user?.telegram_connected && (
              <Button
                type="button"
                variant="outline"
                onClick={handleRefreshTelegramStatus}
                disabled={isCheckingTelegram}
              >
                {isCheckingTelegram ? "Проверяем..." : "Обновить статус"}
              </Button>
            )}

            {telegramLink && !user?.telegram_connected && (
              <div className="space-y-2 rounded-md border border-gray-200 bg-gray-50 p-3">
                <p className="text-gray-600">
                  Код: <span className="font-medium text-black">{telegramLink.code}</span>
                </p>
                <a
                  href={telegramLink.bot_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-3 font-medium text-black transition-colors hover:bg-gray-100"
                >
                  <FaTelegramPlane />
                  Открыть Telegram
                </a>
              </div>
            )}

            {telegramMessage && (
              <p className="text-green-700">{telegramMessage}</p>
            )}

            {telegramError && (
              <p className="text-red-700">{telegramError}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  )
}

export default ProfilePage

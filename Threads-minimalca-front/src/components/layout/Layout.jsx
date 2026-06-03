import { Outlet } from "react-router-dom"
import Header from "./Header"

export function Layout() {
  return (
    <div className="min-h-screen flex bg-gray-50">
      <main className="mx-auto w-full max-w-2xl px-4 py-6 ">
        <Outlet />
      </main>
      <Header />
    </div>
  )
}

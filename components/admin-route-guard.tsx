"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"

export function AdminRouteGuard({ children }: { children: React.ReactNode }) {
  const { status, data } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "loading") return
    const role = data?.user?.role
    if (role !== "ADMIN") router.replace("/signin")
  }, [status, data, router])

  if (status === "loading") {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        認証を確認しています…
      </div>
    )
  }

  const role = data?.user?.role
  if (role !== "ADMIN") {
    return null
  }

  return <>{children}</>
}

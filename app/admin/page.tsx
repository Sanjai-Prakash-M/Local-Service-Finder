"use client"

import { useEffect } from "react"
import { AdvancedAdminDashboard } from "@/components/admin/advanced-admin-dashboard"

export default function AdminPage() {
  useEffect(() => {
    // Check if user is authenticated as admin
    const token = localStorage.getItem("token")
    const userStr = localStorage.getItem("user")
    
    if (!token || !userStr) {
      window.location.href = "/login"
      return
    }

    try {
      const user = JSON.parse(userStr)
      if (user.type !== "admin") {
        localStorage.clear()
        window.location.href = "/login"
        return
      }
    } catch (error) {
      localStorage.clear()
      window.location.href = "/login"
    }
  }, [])

  return <AdvancedAdminDashboard />
}

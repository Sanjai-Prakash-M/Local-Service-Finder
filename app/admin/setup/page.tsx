"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, CheckCircle, Loader2 } from "lucide-react"

export default function AdminSetupPage() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState("")

  const initializeAdminSystem = async () => {
    setLoading(true)
    setResult("")

    try {
      const response = await fetch("/api/admin/init", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })

      const data = await response.json()
      
      if (response.ok) {
        setResult(`✅ ${data.message}
        
Admin Details:
• Email: ${data.admin.email}
• Name: ${data.admin.name}
• Status: ${data.admin.created ? 'Newly Created' : 'Already Exists'}

System Stats:
• Total Users: ${data.systemStats.totalUsers}
• Total Professionals: ${data.systemStats.totalProfessionals}
• Verified Professionals: ${data.systemStats.verifiedProfessionals}
• Pending Verifications: ${data.systemStats.pendingVerifications}`)
      } else {
        setResult(`❌ Error: ${data.error}`)
      }
    } catch (error) {
      setResult(`❌ Network Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold">Admin System Setup</CardTitle>
          <CardDescription>
            Initialize the admin system and create default admin user
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-semibold text-blue-800 mb-2">Default Admin Credentials:</h4>
            <div className="text-xs text-blue-600 space-y-1">
              <p><strong>Email:</strong> admin@servicefinder.com</p>
              <p><strong>Password:</strong> admin123</p>
              <p><strong>Type:</strong> Admin</p>
            </div>
          </div>

          <Button 
            onClick={initializeAdminSystem} 
            className="w-full" 
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Initializing System...
              </>
            ) : (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                Initialize Admin System
              </>
            )}
          </Button>

          {result && (
            <div className={`p-3 rounded-md ${
              result.includes('✅') ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
            }`}>
              <pre className={`text-sm ${
                result.includes('✅') ? 'text-green-600' : 'text-red-600'
              }`}>
                {result}
              </pre>
            </div>
          )}

          <div className="text-center space-y-2">
            <Button 
              variant="outline" 
              onClick={() => window.location.href = "/login"}
              className="w-full"
            >
              Go to Admin Login
            </Button>
            <Button 
              variant="link" 
              onClick={() => window.location.href = "/"}
              className="text-sm text-muted-foreground"
            >
              ← Back to Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

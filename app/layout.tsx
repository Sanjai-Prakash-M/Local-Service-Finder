import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { Suspense, lazy } from "react"
import "./globals.css"

// Lazy load heavy components
const Navigation = lazy(() => import("@/components/navigation").then(mod => ({ default: mod.Navigation })))
const Footer = lazy(() => import("@/components/footer").then(mod => ({ default: mod.Footer })))
const AuthProvider = lazy(() => import("@/hooks/use-auth").then(mod => ({ default: mod.AuthProvider })))
const ErrorBoundary = lazy(() => import("@/components/error-boundary").then(mod => ({ default: mod.ErrorBoundary })))
const ToastProvider = lazy(() => import("@/components/toast-provider").then(mod => ({ default: mod.ToastProvider })))
const Analytics = lazy(() => import("@vercel/analytics/next").then(mod => ({ default: mod.Analytics })))

// Lightweight loading component
const QuickLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
  </div>
)

export const metadata: Metadata = {
  title: "ServiceFinder - Find Trusted Local Professionals",
  description:
    "Connect with verified local service providers for all your home and business needs. From plumbers to electricians, cleaners to contractors.",
  generator: "ServiceFinder",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} antialiased bg-background text-foreground`}>
        <Suspense fallback={<QuickLoader />}>
          <ErrorBoundary>
            <ToastProvider>
              <AuthProvider>
                <Suspense fallback={<QuickLoader />}>
                  <Navigation />
                </Suspense>
                <main className="min-h-screen">{children}</main>
                <Suspense fallback={null}>
                  <Footer />
                </Suspense>
              </AuthProvider>
            </ToastProvider>
          </ErrorBoundary>
        </Suspense>
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
      </body>
    </html>
  )
}

"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { OrderHistory } from "@/components/orders/order-history"
import { Button } from "@/components/ui/button"
import { Pill, ArrowLeft, ShoppingCart, User, LogOut } from "lucide-react"
import { AuthService } from "@/lib/auth"
import Link from "next/link"

export default function OrdersPage() {
  const router = useRouter()
  const authService = AuthService.getInstance()

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push("/auth/login?redirect=/orders")
      return
    }
  }, [authService, router])

  const handleLogout = () => {
    authService.logout()
    router.push("/")
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/products" className="flex items-center gap-2 text-primary">
            <Pill className="h-8 w-8" />
            <span className="text-2xl font-bold font-montserrat">PharmaCare</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/cart">
              <Button variant="outline" className="bg-transparent">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Cart
              </Button>
            </Link>
            <Button variant="ghost" size="sm">
              <User className="h-4 w-4 mr-2" />
              Profile
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/products">
              <Button variant="ghost">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Products
              </Button>
            </Link>
          </div>
          <h1 className="text-4xl font-bold font-montserrat mb-2">Order History</h1>
          <p className="text-muted-foreground text-lg">Track your orders and view purchase history</p>
        </div>

        <OrderHistory />
      </div>
    </div>
  )
}

"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { ProductManagement } from "@/components/admin/product-management"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Pill, ArrowLeft } from "lucide-react"
import { AuthService } from "@/lib/auth"
import Link from "next/link"

export default function AdminProductsPage() {
  const router = useRouter()
  const authService = AuthService.getInstance()

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push("/auth/login?redirect=/admin/products")
      return
    }
  }, [authService, router])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="flex items-center gap-2 text-primary">
              <Pill className="h-8 w-8" />
              <span className="text-2xl font-bold font-montserrat">PharmaCare</span>
            </Link>
            <Badge variant="secondary" className="text-sm">
              Product Management
            </Badge>
          </div>

          <Link href="/admin">
            <Button variant="ghost">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold font-montserrat mb-2">Product Management</h1>
          <p className="text-muted-foreground text-lg">
            Manage your inventory, add new products, and track stock levels
          </p>
        </div>

        <ProductManagement />
      </div>
    </div>
  )
}

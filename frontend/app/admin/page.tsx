"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardStatsComponent } from "@/components/admin/dashboard-stats"
import { SalesChart } from "@/components/admin/sales-chart"
import { RecentOrders } from "@/components/admin/recent-orders"
import { TopProducts } from "@/components/admin/top-products"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Pill, Settings, LogOut, BarChart3, Package, ShoppingCart, Users } from "lucide-react"
import { AdminService, type DashboardStats } from "@/lib/admin"
import { AuthService } from "@/lib/auth"
import Link from "next/link"

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const adminService = AdminService.getInstance()
  const authService = AuthService.getInstance()

  useEffect(() => {
    // Check if user is authenticated and is admin
    if (!authService.isAuthenticated()) {
      router.push("/auth/login?redirect=/admin")
      return
    }

    loadDashboardData()
  }, [authService, router])

  const loadDashboardData = async () => {
    try {
      const dashboardStats = await adminService.getDashboardStats()
      setStats(dashboardStats)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data")
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    authService.logout()
    router.push("/")
  }

  const handleViewOrder = (orderId: number) => {
    router.push(`/orders/${orderId}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  if (error || !stats) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">{error || "Failed to load dashboard"}</p>
          <Button onClick={loadDashboardData} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 text-primary">
              <Pill className="h-8 w-8" />
              <span className="text-2xl font-bold font-montserrat">PharmaCare</span>
            </Link>
            <Badge variant="secondary" className="text-sm">
              Admin Dashboard
            </Badge>
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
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
          <h1 className="text-4xl font-bold font-montserrat mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground text-lg">Manage your pharmacy operations and analytics</p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="products" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Products
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="customers" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Customers
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <DashboardStatsComponent stats={stats} />
            <SalesChart data={stats.salesTrend} />
            <div className="grid lg:grid-cols-2 gap-6">
              <RecentOrders orders={stats.recentOrders} onViewOrder={handleViewOrder} />
              <TopProducts products={stats.topProducts} />
            </div>
          </TabsContent>

          <TabsContent value="products" className="space-y-6">
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Product Management</h3>
              <p className="text-muted-foreground mb-4">
                Manage your inventory, add new products, and track stock levels
              </p>
              <Link href="/admin/products">
                <Button>Manage Products</Button>
              </Link>
            </div>
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            <div className="text-center py-12">
              <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Order Management</h3>
              <p className="text-muted-foreground mb-4">
                View and manage customer orders, update statuses, and track deliveries
              </p>
              <Link href="/admin/orders">
                <Button>Manage Orders</Button>
              </Link>
            </div>
          </TabsContent>

          <TabsContent value="customers" className="space-y-6">
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Customer Management</h3>
              <p className="text-muted-foreground mb-4">
                View customer profiles, order history, and manage user accounts
              </p>
              <Button disabled>Coming Soon</Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

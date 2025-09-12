"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { StatsCard } from "@/components/admin/stats-card"
import { RecentOrdersTable } from "@/components/admin/recent-orders-table"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/hooks/use-auth"
import { adminApi, type AdminStats } from "@/lib/api/admin"
import { DollarSign, ShoppingCart, Package, Users, TrendingUp, Clock } from "lucide-react"

export default function AdminDashboard() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "ADMIN")) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [statsData, ordersData] = await Promise.all([adminApi.getOrderStatistics(), adminApi.getRecentOrders(5)])

        setStats(statsData)
        setRecentOrders(ordersData)
      } catch (error) {
        console.error("Failed to load dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    if (user?.role === "ADMIN") {
      loadDashboardData()
    }
  }, [user])

  if (isLoading || loading) {
    return (
      <div className="flex h-screen bg-background">
        <AdminSidebar />
        <main className="flex-1 p-8">
          <div className="space-y-6">
            <Skeleton className="h-8 w-64" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
            <Skeleton className="h-64" />
          </div>
        </main>
      </div>
    )
  }

  if (!user || user.role !== "ADMIN") {
    return null
  }

  return (
    <div className="flex h-screen bg-background">
      <AdminSidebar />

      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user.firstName}!</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Sales"
              value={`$${stats?.totalSales.toFixed(2) || "0.00"}`}
              description="Total revenue generated"
              icon={DollarSign}
              trend={{ value: 12.5, isPositive: true }}
            />
            <StatsCard
              title="Total Orders"
              value={stats?.totalOrders || 0}
              description="All time orders"
              icon={ShoppingCart}
              trend={{ value: 8.2, isPositive: true }}
            />
            <StatsCard
              title="Pending Orders"
              value={stats?.pendingOrders || 0}
              description="Orders awaiting processing"
              icon={Clock}
            />
            <StatsCard
              title="Delivered Orders"
              value={stats?.deliveredOrders || 0}
              description="Successfully completed"
              icon={Package}
              trend={{ value: 15.3, isPositive: true }}
            />
          </div>

          {/* Recent Orders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <RecentOrdersTable orders={recentOrders} />

            {/* Quick Stats */}
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <StatsCard title="Confirmed" value={stats?.confirmedOrders || 0} icon={TrendingUp} />
                <StatsCard title="Shipped" value={stats?.shippedOrders || 0} icon={Package} />
                <StatsCard title="Cancelled" value={stats?.cancelledOrders || 0} icon={Users} />
                <StatsCard
                  title="Processing"
                  value={(stats?.pendingOrders || 0) + (stats?.confirmedOrders || 0)}
                  icon={Clock}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Eye, Search, Package, Calendar, Clock, CheckCircle, Truck, X } from "lucide-react"
import { OrderService, type OrderResponse } from "@/lib/orders"
import { useRouter } from "next/navigation"

export function OrderHistory() {
  const [orders, setOrders] = useState<OrderResponse[]>([])
  const [filteredOrders, setFilteredOrders] = useState<OrderResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const router = useRouter()

  const orderService = OrderService.getInstance()

  useEffect(() => {
    loadOrders()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [orders, searchTerm, statusFilter])

  const loadOrders = async () => {
    try {
      const ordersData = await orderService.getUserOrders(0, 50)
      setOrders(ordersData.content)
    } catch (error) {
      console.error("Failed to load orders:", error)
      // Mock data for demonstration
      setOrders([
        {
          orderId: 1,
          userId: 1,
          userUsername: "current_user",
          totalAmount: 89.99,
          status: "DELIVERED",
          items: [
            {
              orderItemId: 1,
              product: { productId: 1, name: "Aspirin 100mg", price: 12.99 },
              quantity: 2,
              price: 12.99,
            },
          ],
          createdAt: "2024-01-10T10:30:00Z",
          updatedAt: "2024-01-12T14:20:00Z",
        },
        {
          orderId: 2,
          userId: 1,
          userUsername: "current_user",
          totalAmount: 156.5,
          status: "SHIPPED",
          items: [
            {
              orderItemId: 2,
              product: { productId: 2, name: "Vitamin D3", price: 24.99 },
              quantity: 1,
              price: 24.99,
            },
          ],
          createdAt: "2024-01-14T14:20:00Z",
          updatedAt: "2024-01-15T09:15:00Z",
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...orders]

    if (statusFilter !== "all") {
      filtered = filtered.filter((order) => order.status === statusFilter)
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(
        (order) =>
          order.orderId.toString().includes(term) ||
          order.items.some((item) => item.product.name.toLowerCase().includes(term)),
      )
    }

    setFilteredOrders(filtered)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800"
      case "CONFIRMED":
        return "bg-blue-100 text-blue-800"
      case "SHIPPED":
        return "bg-purple-100 text-purple-800"
      case "DELIVERED":
        return "bg-green-100 text-green-800"
      case "CANCELLED":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Clock className="h-3 w-3" />
      case "CONFIRMED":
        return <CheckCircle className="h-3 w-3" />
      case "SHIPPED":
        return <Truck className="h-3 w-3" />
      case "DELIVERED":
        return <Package className="h-3 w-3" />
      case "CANCELLED":
        return <X className="h-3 w-3" />
      default:
        return <Clock className="h-3 w-3" />
    }
  }

  const handleViewOrder = (orderId: number) => {
    router.push(`/orders/${orderId}`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search orders or products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Orders</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                <SelectItem value="SHIPPED">Shipped</SelectItem>
                <SelectItem value="DELIVERED">Delivered</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <Card className="border-0 shadow-lg">
            <CardContent className="p-12 text-center">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No orders found</h3>
              <p className="text-muted-foreground">
                {orders.length === 0 ? "You haven't placed any orders yet" : "Try adjusting your search or filters"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => (
            <Card key={order.orderId} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Package className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <div className="font-semibold text-lg">Order #{order.orderId}</div>
                      <div className="text-sm text-muted-foreground flex items-center gap-2">
                        <Calendar className="h-3 w-3" />
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-bold text-primary text-xl">${order.totalAmount.toFixed(2)}</div>
                      <Badge className={getStatusColor(order.status)}>
                        <span className="flex items-center gap-1">
                          {getStatusIcon(order.status)}
                          {order.status}
                        </span>
                      </Badge>
                    </div>
                    <Button variant="outline" onClick={() => handleViewOrder(order.orderId)}>
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </div>

                {/* Order Items */}
                <div className="space-y-3">
                  <div className="text-sm font-medium text-muted-foreground">Items ({order.items.length}):</div>
                  <div className="grid gap-3">
                    {order.items.slice(0, 2).map((item) => (
                      <div key={item.orderItemId} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary/10 to-secondary/10 rounded flex items-center justify-center flex-shrink-0">
                          <Package className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium">{item.product.name}</div>
                          <div className="text-sm text-muted-foreground">
                            Quantity: {item.quantity} × ${item.price.toFixed(2)}
                          </div>
                        </div>
                        <div className="font-bold text-primary">${(item.quantity * item.price).toFixed(2)}</div>
                      </div>
                    ))}
                    {order.items.length > 2 && (
                      <div className="text-sm text-muted-foreground text-center py-2">
                        +{order.items.length - 2} more items
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

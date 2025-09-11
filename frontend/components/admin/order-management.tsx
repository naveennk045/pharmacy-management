"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Eye, Edit, Search, Filter, Package, Truck, CheckCircle, Clock, X } from "lucide-react"
import { OrderService, type OrderResponse } from "@/lib/orders"

interface OrderFilters {
  status?: string
  dateRange?: string
  search?: string
}

export function OrderManagement() {
  const [orders, setOrders] = useState<OrderResponse[]>([])
  const [filteredOrders, setFilteredOrders] = useState<OrderResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<OrderFilters>({})
  const [selectedOrder, setSelectedOrder] = useState<OrderResponse | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isStatusUpdateOpen, setIsStatusUpdateOpen] = useState(false)
  const [newStatus, setNewStatus] = useState("")

  const orderService = OrderService.getInstance()

  useEffect(() => {
    loadOrders()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [orders, filters])

  const loadOrders = async () => {
    try {
      // This would typically be an admin endpoint to get all orders
      const ordersData = await orderService.getUserOrders(0, 100)
      setOrders(ordersData.content)
    } catch (error) {
      console.error("Failed to load orders:", error)
      // Mock data for demonstration
      setOrders([
        {
          orderId: 1,
          userId: 1,
          userUsername: "john_doe",
          totalAmount: 89.99,
          status: "PENDING",
          items: [
            {
              orderItemId: 1,
              product: { productId: 1, name: "Aspirin 100mg", price: 12.99 },
              quantity: 2,
              price: 12.99,
            },
            {
              orderItemId: 2,
              product: { productId: 2, name: "Vitamin D3", price: 24.99 },
              quantity: 1,
              price: 24.99,
            },
          ],
          createdAt: "2024-01-15T10:30:00Z",
          updatedAt: "2024-01-15T10:30:00Z",
        },
        {
          orderId: 2,
          userId: 2,
          userUsername: "jane_smith",
          totalAmount: 156.5,
          status: "SHIPPED",
          items: [
            {
              orderItemId: 3,
              product: { productId: 3, name: "Omega-3 Fish Oil", price: 39.99 },
              quantity: 3,
              price: 39.99,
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

    if (filters.status && filters.status !== "all") {
      filtered = filtered.filter((order) => order.status === filters.status)
    }

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase()
      filtered = filtered.filter(
        (order) =>
          order.orderId.toString().includes(searchTerm) ||
          order.userUsername.toLowerCase().includes(searchTerm) ||
          order.items.some((item) => item.product.name.toLowerCase().includes(searchTerm)),
      )
    }

    if (filters.dateRange) {
      const today = new Date()
      let startDate: Date

      switch (filters.dateRange) {
        case "today":
          startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate())
          break
        case "week":
          startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
          break
        case "month":
          startDate = new Date(today.getFullYear(), today.getMonth(), 1)
          break
        default:
          startDate = new Date(0)
      }

      filtered = filtered.filter((order) => new Date(order.createdAt) >= startDate)
    }

    setFilteredOrders(filtered)
  }

  const handleStatusUpdate = async () => {
    if (!selectedOrder || !newStatus) return

    try {
      // This would call your backend API to update order status
      // await orderService.updateOrderStatus(selectedOrder.orderId, newStatus)

      // Update local state
      setOrders((prev) =>
        prev.map((order) => (order.orderId === selectedOrder.orderId ? { ...order, status: newStatus as any } : order)),
      )

      setIsStatusUpdateOpen(false)
      setSelectedOrder(null)
      setNewStatus("")
    } catch (error) {
      console.error("Failed to update order status:", error)
    }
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
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search Orders</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Order ID, customer, product..."
                  value={filters.search || ""}
                  onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select
                value={filters.status || "all"}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                  <SelectItem value="SHIPPED">Shipped</SelectItem>
                  <SelectItem value="DELIVERED">Delivered</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Date Range</label>
              <Select
                value={filters.dateRange || "all"}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, dateRange: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Actions</label>
              <Button
                variant="outline"
                onClick={() => setFilters({})}
                className="w-full bg-transparent"
                disabled={!Object.values(filters).some((value) => value)}
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Orders ({filteredOrders.length})</CardTitle>
            <Badge variant="secondary">{filteredOrders.length} orders found</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No orders found</h3>
                <p className="text-muted-foreground">Try adjusting your filters or search criteria</p>
              </div>
            ) : (
              filteredOrders.map((order) => (
                <div key={order.orderId} className="p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div>
                        <div className="font-semibold text-lg">Order #{order.orderId}</div>
                        <div className="text-sm text-muted-foreground">Customer: {order.userUsername}</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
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
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Order Details - #{order.orderId}</DialogTitle>
                              <DialogDescription>Complete order information and items</DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <span className="font-medium">Customer:</span> {order.userUsername}
                                </div>
                                <div>
                                  <span className="font-medium">Status:</span>{" "}
                                  <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                                </div>
                                <div>
                                  <span className="font-medium">Order Date:</span>{" "}
                                  {new Date(order.createdAt).toLocaleDateString()}
                                </div>
                                <div>
                                  <span className="font-medium">Total Amount:</span> ${order.totalAmount.toFixed(2)}
                                </div>
                              </div>
                              <Separator />
                              <div>
                                <h4 className="font-semibold mb-3">Order Items</h4>
                                <div className="space-y-2">
                                  {order.items.map((item) => (
                                    <div key={item.orderItemId} className="flex justify-between p-3 bg-muted rounded">
                                      <div>
                                        <div className="font-medium">{item.product.name}</div>
                                        <div className="text-sm text-muted-foreground">
                                          Quantity: {item.quantity} × ${item.price.toFixed(2)}
                                        </div>
                                      </div>
                                      <div className="font-bold">${(item.quantity * item.price).toFixed(2)}</div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Dialog open={isStatusUpdateOpen} onOpenChange={setIsStatusUpdateOpen}>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedOrder(order)
                                setNewStatus(order.status)
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Update Order Status</DialogTitle>
                              <DialogDescription>
                                Change the status of order #{selectedOrder?.orderId}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <label className="text-sm font-medium">New Status</label>
                                <Select value={newStatus} onValueChange={setNewStatus}>
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="PENDING">Pending</SelectItem>
                                    <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                                    <SelectItem value="SHIPPED">Shipped</SelectItem>
                                    <SelectItem value="DELIVERED">Delivered</SelectItem>
                                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="flex justify-end gap-4">
                                <Button variant="outline" onClick={() => setIsStatusUpdateOpen(false)}>
                                  Cancel
                                </Button>
                                <Button onClick={handleStatusUpdate}>Update Status</Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </div>

                  {/* Order Items Preview */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Items ({order.items.length}):</div>
                    <div className="flex flex-wrap gap-2">
                      {order.items.slice(0, 3).map((item) => (
                        <Badge key={item.orderItemId} variant="outline" className="text-xs">
                          {item.quantity}× {item.product.name}
                        </Badge>
                      ))}
                      {order.items.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{order.items.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

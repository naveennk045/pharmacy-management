"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { CustomerHeader } from "@/components/layout/customer-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/hooks/use-auth"
import { ordersApi, type OrderResponse } from "@/lib/api/orders"
import { ArrowLeft, Package, MapPin, Calendar, Truck, CheckCircle } from "lucide-react"

const statusColors = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
}

const statusSteps = [
  { status: "PENDING", label: "Order Placed", icon: Package },
  { status: "CONFIRMED", label: "Confirmed", icon: CheckCircle },
  { status: "SHIPPED", label: "Shipped", icon: Truck },
  { status: "DELIVERED", label: "Delivered", icon: CheckCircle },
]

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user, isLoading } = useAuth()
  const [order, setOrder] = useState<OrderResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const orderId = Number.parseInt(params.id as string)
        const orderData = await ordersApi.getOrderById(orderId)
        setOrder(orderData)
      } catch (error) {
        console.error("Failed to load order:", error)
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      loadOrder()
    }
  }, [user, params.id])

  const handleCancelOrder = async () => {
    if (!order) return

    if (confirm("Are you sure you want to cancel this order?")) {
      try {
        await ordersApi.cancelOrder(order.orderId)
        // Reload order
        const orderData = await ordersApi.getOrderById(order.orderId)
        setOrder(orderData)
      } catch (error) {
        console.error("Failed to cancel order:", error)
        alert("Failed to cancel order. Please try again.")
      }
    }
  }

  const getStatusStepIndex = (status: string) => {
    return statusSteps.findIndex((step) => step.status === status)
  }

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <CustomerHeader />
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="space-y-6">
            <Skeleton className="h-64" />
            <Skeleton className="h-48" />
          </div>
        </div>
      </div>
    )
  }

  if (!user || !order) {
    return (
      <div className="min-h-screen bg-background">
        <CustomerHeader />
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Order not found.</p>
            <Button onClick={() => router.push("/orders")} className="mt-4">
              Back to Orders
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const currentStepIndex = getStatusStepIndex(order.status)

  return (
    <div className="min-h-screen bg-background">
      <CustomerHeader />

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <Button variant="ghost" onClick={() => router.push("/orders")} className="p-0">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Orders
          </Button>
        </div>

        {/* Order Header */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">Order #{order.orderId}</CardTitle>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-2">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    Placed on {new Date(order.createdAt).toLocaleDateString()}
                  </div>
                  <div className="flex items-center">
                    <Package className="h-4 w-4 mr-1" />
                    {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <Badge
                  variant="secondary"
                  className={`${statusColors[order.status as keyof typeof statusColors]} text-sm px-3 py-1`}
                >
                  {order.status}
                </Badge>
                <p className="text-2xl font-bold mt-2">${order.totalAmount.toFixed(2)}</p>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Order Status Timeline */}
        {order.status !== "CANCELLED" && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Order Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                {statusSteps.map((step, index) => {
                  const Icon = step.icon
                  const isCompleted = index <= currentStepIndex
                  const isCurrent = index === currentStepIndex

                  return (
                    <div key={step.status} className="flex flex-col items-center flex-1">
                      <div
                        className={`
                        w-10 h-10 rounded-full flex items-center justify-center mb-2
                        ${isCompleted ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}
                        ${isCurrent ? "ring-2 ring-primary ring-offset-2" : ""}
                      `}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className={`text-sm text-center ${isCompleted ? "text-foreground" : "text-muted-foreground"}`}>
                        {step.label}
                      </p>
                      {index < statusSteps.length - 1 && (
                        <div
                          className={`
                          absolute top-5 left-1/2 w-full h-0.5 -z-10
                          ${isCompleted ? "bg-primary" : "bg-muted"}
                        `}
                          style={{ transform: "translateX(50%)" }}
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Order Items */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Order Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.orderItemId} className="flex items-center space-x-4 p-4 border rounded-lg">
                      <div className="w-16 h-16 bg-muted rounded-lg overflow-hidden">
                        <img
                          src={`/abstract-geometric-shapes.png?key=order-detail&height=64&width=64&query=${encodeURIComponent(item.product.name)}`}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">{item.product.name}</h3>
                        <p className="text-sm text-muted-foreground">{item.product.category}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-sm">Quantity: {item.quantity}</span>
                          <span className="text-sm">×</span>
                          <span className="text-sm">${item.price.toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                {/* Order Summary */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>
                      $
                      {(order.totalAmount - order.totalAmount * 0.08 - (order.totalAmount >= 50 ? 0 : 9.99)).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>{order.totalAmount >= 50 ? "FREE" : "$9.99"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax</span>
                    <span>${(order.totalAmount * 0.08).toFixed(2)}</span>
                  </div>
                  {order.redeemedPoints > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Points Redeemed</span>
                      <span>-${order.redeemedPoints.toFixed(2)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span>${order.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Details Sidebar */}
          <div className="space-y-6">
            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm space-y-1">
                  <p className="font-medium">
                    {order.user.firstName} {order.user.lastName}
                  </p>
                  <p>{order.shippingAddress.street}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                </div>
              </CardContent>
            </Card>

            {/* Order Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Order Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {order.status === "PENDING" && (
                  <Button
                    variant="outline"
                    className="w-full text-destructive hover:text-destructive bg-transparent"
                    onClick={handleCancelOrder}
                  >
                    Cancel Order
                  </Button>
                )}
                <Button variant="outline" className="w-full bg-transparent">
                  Download Invoice
                </Button>
                <Button variant="outline" className="w-full bg-transparent">
                  Contact Support
                </Button>
              </CardContent>
            </Card>

            {/* Order Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Order Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span>Order Placed</span>
                    <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                  {order.status !== "PENDING" && (
                    <div className="flex justify-between">
                      <span>Last Updated</span>
                      <span>{new Date(order.updatedAt).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

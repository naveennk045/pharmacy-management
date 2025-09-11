"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { CheckoutForm, type CheckoutFormData } from "@/components/checkout/checkout-form"
import { Button } from "@/components/ui/button"
import { Pill, ArrowLeft } from "lucide-react"
import { CartService, type CartItem } from "@/lib/cart"
import { OrderService } from "@/lib/orders"
import { AuthService } from "@/lib/auth"
import Link from "next/link"

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const cartService = CartService.getInstance()
  const orderService = OrderService.getInstance()
  const authService = AuthService.getInstance()

  useEffect(() => {
    // Check if user is authenticated
    if (!authService.isAuthenticated()) {
      router.push("/auth/login?redirect=/checkout")
      return
    }

    const items = cartService.getItems()
    if (items.length === 0) {
      router.push("/cart")
      return
    }

    setCartItems(items)
  }, [authService, cartService, router])

  const handleSubmit = async (formData: CheckoutFormData) => {
    setIsLoading(true)
    setError(null)

    try {
      // Create order
      const order = await orderService.createOrder(cartItems)

      // Clear cart
      cartService.clearCart()

      // Redirect to success page
      router.push(`/orders/${order.orderId}?success=true`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order")
    } finally {
      setIsLoading(false)
    }
  }

  const handleBack = () => {
    router.push("/cart")
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading checkout...</p>
        </div>
      </div>
    )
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
          <Button variant="ghost" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Cart
          </Button>
        </div>
      </header>

      {/* Checkout Content */}
      <div className="container mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
            {error}
          </div>
        )}

        <CheckoutForm items={cartItems} onSubmit={handleSubmit} onBack={handleBack} isLoading={isLoading} />
      </div>
    </div>
  )
}

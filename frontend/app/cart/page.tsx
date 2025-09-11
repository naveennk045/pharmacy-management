"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { CartItemComponent } from "@/components/cart/cart-item"
import { CartSummary } from "@/components/cart/cart-summary"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Pill, ArrowLeft, ShoppingBag } from "lucide-react"
import { CartService, type CartItem } from "@/lib/cart"
import Link from "next/link"

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const router = useRouter()
  const cartService = CartService.getInstance()

  useEffect(() => {
    setCartItems(cartService.getItems())

    const unsubscribe = cartService.subscribe((items) => {
      setCartItems(items)
    })

    return unsubscribe
  }, [cartService])

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    cartService.updateQuantity(productId, quantity)
  }

  const handleRemoveItem = (productId: number) => {
    cartService.removeItem(productId)
  }

  const handleCheckout = () => {
    router.push("/checkout")
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/products" className="flex items-center gap-2 text-primary">
              <Pill className="h-8 w-8" />
              <span className="text-2xl font-bold font-montserrat">PharmaCare</span>
            </Link>
            <Link href="/products">
              <Button variant="ghost">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Continue Shopping
              </Button>
            </Link>
          </div>
        </header>

        {/* Empty Cart */}
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="max-w-md mx-auto space-y-6">
            <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto">
              <ShoppingBag className="h-12 w-12 text-muted-foreground" />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-bold font-montserrat">Your cart is empty</h1>
              <p className="text-muted-foreground">Add some premium medicines to get started</p>
            </div>
            <Link href="/products">
              <Button size="lg" className="font-medium">
                Browse Products
              </Button>
            </Link>
          </div>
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
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="text-sm">
              {cartService.getTotalItems()} items
            </Badge>
            <Link href="/products">
              <Button variant="ghost">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Cart Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold font-montserrat mb-2">Shopping Cart</h1>
          <p className="text-muted-foreground text-lg">Review your items before checkout</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <CartItemComponent
                key={item.product.productId}
                item={item}
                onUpdateQuantity={handleUpdateQuantity}
                onRemove={handleRemoveItem}
              />
            ))}
          </div>

          {/* Cart Summary */}
          <div>
            <CartSummary items={cartItems} onCheckout={handleCheckout} />
          </div>
        </div>
      </div>
    </div>
  )
}

"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, CreditCard } from "lucide-react"
import type { CartItem } from "@/lib/cart"

interface CartSummaryProps {
  items: CartItem[]
  onCheckout: () => void
  isLoading?: boolean
}

export function CartSummary({ items, onCheckout, isLoading = false }: CartSummaryProps) {
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0)
  const shipping = subtotal > 50 ? 0 : 9.99
  const tax = subtotal * 0.08 // 8% tax
  const total = subtotal + shipping + tax

  const totalItems = items.reduce((total, item) => total + item.quantity, 0)

  return (
    <Card className="sticky top-4 border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5" />
          Order Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Items ({totalItems})</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Shipping</span>
            <span>{shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}</span>
          </div>
          {shipping === 0 && (
            <div className="text-xs text-secondary bg-secondary/10 p-2 rounded">
              🎉 Free shipping on orders over $50!
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span>Tax</span>
            <span>${tax.toFixed(2)}</span>
          </div>
        </div>

        <Separator />

        <div className="flex justify-between text-lg font-bold">
          <span>Total</span>
          <span className="text-primary">${total.toFixed(2)}</span>
        </div>

        <Button
          className="w-full h-12 text-lg font-medium"
          onClick={onCheckout}
          disabled={items.length === 0 || isLoading}
        >
          <CreditCard className="h-5 w-5 mr-2" />
          {isLoading ? "Processing..." : "Proceed to Checkout"}
        </Button>

        <div className="space-y-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              Secure
            </Badge>
            <span>256-bit SSL encryption</span>
          </div>
          <div>Free returns within 30 days</div>
          <div>24/7 customer support</div>
        </div>
      </CardContent>
    </Card>
  )
}

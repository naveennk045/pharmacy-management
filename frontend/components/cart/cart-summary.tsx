"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type { Cart } from "@/lib/cart"

interface CartSummaryProps {
  cart: Cart
  onCheckout: () => void
  isCheckingOut?: boolean
}

export function CartSummary({ cart, onCheckout, isCheckingOut = false }: CartSummaryProps) {
  const shipping = cart.totalPrice >= 50 ? 0 : 9.99
  const tax = cart.totalPrice * 0.08 // 8% tax
  const total = cart.totalPrice + shipping + tax

  return (
    <Card>
      <CardHeader>
        <CardTitle>Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between">
          <span>Subtotal ({cart.totalItems} items)</span>
          <span>${cart.totalPrice.toFixed(2)}</span>
        </div>

        <div className="flex justify-between">
          <span>Shipping</span>
          <span>{shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}</span>
        </div>

        <div className="flex justify-between">
          <span>Tax</span>
          <span>${tax.toFixed(2)}</span>
        </div>

        <Separator />

        <div className="flex justify-between font-semibold text-lg">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>

        {cart.totalPrice < 50 && (
          <p className="text-xs text-muted-foreground">
            Add ${(50 - cart.totalPrice).toFixed(2)} more for free shipping!
          </p>
        )}

        <Button onClick={onCheckout} className="w-full" size="lg" disabled={cart.items.length === 0 || isCheckingOut}>
          {isCheckingOut ? "Processing..." : "Proceed to Checkout"}
        </Button>
      </CardContent>
    </Card>
  )
}

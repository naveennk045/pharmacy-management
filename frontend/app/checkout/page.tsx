"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { CustomerHeader } from "@/components/layout/customer-header"
import { CheckoutForm } from "@/components/checkout/checkout-form"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { useCart } from "@/lib/cart"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function CheckoutPage() {
  const { user, isLoading } = useAuth()
  const { cart } = useCart()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login?redirect=/checkout")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    if (cart.items.length === 0) {
      router.push("/cart")
    }
  }, [cart.items.length, router])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <CustomerHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    )
  }

  if (!user || cart.items.length === 0) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <CustomerHeader />

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="flex items-center space-x-4 mb-6">
          <Link href="/cart">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Cart
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">Checkout</h1>
        </div>

        <CheckoutForm />
      </div>
    </div>
  )
}

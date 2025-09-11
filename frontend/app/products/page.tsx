"use client"

import { useState, useEffect } from "react"
import { ProductGrid } from "@/components/products/product-grid"
import { ProductFiltersComponent } from "@/components/products/product-filters"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Pill, ShoppingCart, User, LogOut, Package } from "lucide-react"
import type { Product, ProductFilters } from "@/lib/products"
import { CartService } from "@/lib/cart"
import Link from "next/link"
import { AuthService } from "@/lib/auth"
import { useRouter } from "next/navigation"

export default function ProductsPage() {
  const [filters, setFilters] = useState<ProductFilters>({})
  const [cartItemCount, setCartItemCount] = useState(0)
  const router = useRouter()

  const cartService = CartService.getInstance()
  const authService = AuthService.getInstance()

  useEffect(() => {
    // Update cart count
    setCartItemCount(cartService.getTotalItems())

    const unsubscribe = cartService.subscribe((items) => {
      setCartItemCount(items.reduce((total, item) => total + item.quantity, 0))
    })

    return unsubscribe
  }, [cartService])

  const handleAddToCart = (product: Product) => {
    cartService.addItem(product, 1)
  }

  const handleViewDetails = (product: Product) => {
    router.push(`/products/${product.productId}`)
  }

  const handleClearFilters = () => {
    setFilters({})
  }

  const handleLogout = () => {
    authService.logout()
    router.push("/")
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-primary">
            <Pill className="h-8 w-8" />
            <span className="text-2xl font-bold font-montserrat">PharmaCare</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/orders">
              <Button variant="outline" className="bg-transparent">
                <Package className="h-4 w-4 mr-2" />
                Orders
              </Button>
            </Link>
            <Link href="/cart">
              <Button variant="outline" className="relative bg-transparent">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Cart
                {cartItemCount > 0 && (
                  <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs">
                    {cartItemCount}
                  </Badge>
                )}
              </Button>
            </Link>
            <Button variant="ghost" size="sm">
              <User className="h-4 w-4 mr-2" />
              Profile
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
          <h1 className="text-4xl font-bold font-montserrat mb-2">Premium Medicines</h1>
          <p className="text-muted-foreground text-lg">
            Discover our curated collection of high-quality pharmaceutical products
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <ProductFiltersComponent
              filters={filters}
              onFiltersChange={setFilters}
              onClearFilters={handleClearFilters}
            />
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            <ProductGrid filters={filters} onAddToCart={handleAddToCart} onViewDetails={handleViewDetails} />
          </div>
        </div>
      </div>
    </div>
  )
}

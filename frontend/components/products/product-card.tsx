"use client"

import Link from "next/link"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart } from "lucide-react"
import type { Product } from "@/lib/api/products"
import { useCart } from "@/lib/cart"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart()

  const isOutOfStock = product.stockQuantity === 0

  const handleAddToCart = () => {
    if (!isOutOfStock) {
      addToCart(product, 1)
    }
  }

  return (
    <Card className="group hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="space-y-4">
          <Link href={`/products/${product.productId}`}>
            <h3 className="font-semibold text-lg hover:text-primary transition-colors line-clamp-2">{product.name}</h3>
          </Link>

          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-primary">${product.price.toFixed(2)}</span>
            {isOutOfStock && <Badge variant="destructive">Out of Stock</Badge>}
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-6 pt-0">
        <Button size="sm" className="w-full" disabled={isOutOfStock} onClick={handleAddToCart}>
          <ShoppingCart className="h-4 w-4 mr-2" />
          {isOutOfStock ? "Out of Stock" : "Add to Cart"}
        </Button>
      </CardFooter>
    </Card>
  )
}

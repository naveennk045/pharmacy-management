"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Minus, Plus, Trash2 } from "lucide-react"
import type { CartItem } from "@/lib/cart"

interface CartItemProps {
  item: CartItem
  onUpdateQuantity: (productId: number, quantity: number) => void
  onRemove: (productId: number) => void
}

export function CartItemComponent({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  const { product, quantity } = item
  const itemTotal = product.price * quantity

  return (
    <Card className="border-0 shadow-md">
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Product Image */}
          <div className="w-20 h-20 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-lg flex items-center justify-center flex-shrink-0">
            <img
              src={`/abstract-geometric-shapes.png?height=80&width=80&query=${encodeURIComponent(product.name + " medicine")}`}
              alt={product.name}
              className="w-full h-full object-cover rounded-lg"
            />
          </div>

          {/* Product Details */}
          <div className="flex-1 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-lg line-clamp-1">{product.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
                <Badge variant="outline" className="mt-1 text-xs">
                  {product.category}
                </Badge>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemove(product.productId)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center justify-between">
              {/* Quantity Controls */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onUpdateQuantity(product.productId, quantity - 1)}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-3 w-3" />
                </Button>
                <span className="w-8 text-center font-medium">{quantity}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onUpdateQuantity(product.productId, quantity + 1)}
                  disabled={quantity >= product.stockQuantity}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              </div>

              {/* Price */}
              <div className="text-right">
                <div className="text-lg font-bold text-primary">${itemTotal.toFixed(2)}</div>
                <div className="text-sm text-muted-foreground">${product.price.toFixed(2)} each</div>
              </div>
            </div>

            {quantity >= product.stockQuantity && (
              <div className="text-xs text-orange-600 bg-orange-50 p-2 rounded">Maximum available quantity reached</div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

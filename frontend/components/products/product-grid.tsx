"use client"

import { useState, useEffect } from "react"
import { ProductCard } from "./product-card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Grid, List } from "lucide-react"
import type { Product, ProductFilters } from "@/lib/products"
import { ProductService } from "@/lib/products"

interface ProductGridProps {
  filters: ProductFilters
  onAddToCart?: (product: Product) => void
  onViewDetails?: (product: Product) => void
}

export function ProductGrid({ filters, onAddToCart, onViewDetails }: ProductGridProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState("name")
  const [sortDirection, setSortDirection] = useState("asc")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const productService = ProductService.getInstance()

  useEffect(() => {
    loadProducts()
  }, [filters, sortBy, sortDirection, page])

  const loadProducts = async () => {
    setLoading(true)
    setError(null)

    try {
      let result: Product[] = []

      if (filters.search) {
        result = await productService.searchProducts(filters.search)
      } else if (filters.category) {
        result = await productService.getProductsByCategory(filters.category)
      } else if (filters.minPrice !== undefined && filters.maxPrice !== undefined) {
        result = await productService.getProductsByPriceRange(filters.minPrice, filters.maxPrice)
      } else if (filters.minRating !== undefined && filters.minRating > 0) {
        result = await productService.getTopRatedProducts(filters.minRating)
      } else {
        const paginatedResult = await productService.getAllProducts(page, 12, sortBy, sortDirection)
        result = paginatedResult.content
        setTotalPages(paginatedResult.totalPages)
      }

      // Apply additional client-side filtering if needed
      let filteredProducts = result

      if (filters.minPrice !== undefined) {
        filteredProducts = filteredProducts.filter((p) => p.price >= filters.minPrice!)
      }
      if (filters.maxPrice !== undefined) {
        filteredProducts = filteredProducts.filter((p) => p.price <= filters.maxPrice!)
      }
      if (filters.minRating !== undefined && filters.minRating > 0) {
        filteredProducts = filteredProducts.filter((p) => p.rating >= filters.minRating!)
      }

      setProducts(filteredProducts)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading products...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive mb-4">{error}</p>
        <Button onClick={loadProducts} variant="outline">
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            {products.length} product{products.length !== 1 ? "s" : ""} found
          </span>
          <div className="flex items-center gap-2">
            <Button variant={viewMode === "grid" ? "default" : "outline"} size="sm" onClick={() => setViewMode("grid")}>
              <Grid className="h-4 w-4" />
            </Button>
            <Button variant={viewMode === "list" ? "default" : "outline"} size="sm" onClick={() => setViewMode("list")}>
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="price">Price</SelectItem>
              <SelectItem value="rating">Rating</SelectItem>
              <SelectItem value="createdAt">Date Added</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortDirection} onValueChange={setSortDirection}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="asc">Ascending</SelectItem>
              <SelectItem value="desc">Descending</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Products */}
      {products.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No products found matching your criteria.</p>
          <Button onClick={() => window.location.reload()} variant="outline">
            Reset Filters
          </Button>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-4"
          }
        >
          {products.map((product) => (
            <ProductCard
              key={product.productId}
              product={product}
              onAddToCart={onAddToCart}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button variant="outline" onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0}>
            Previous
          </Button>
          <span className="flex items-center px-4 text-sm text-muted-foreground">
            Page {page + 1} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}

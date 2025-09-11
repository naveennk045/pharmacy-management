"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { X, Filter } from "lucide-react"
import type { ProductFilters } from "@/lib/products"
import { ProductService } from "@/lib/products"

interface ProductFiltersProps {
  filters: ProductFilters
  onFiltersChange: (filters: ProductFilters) => void
  onClearFilters: () => void
}

export function ProductFiltersComponent({ filters, onFiltersChange, onClearFilters }: ProductFiltersProps) {
  const [categories, setCategories] = useState<string[]>([])
  const [priceRange, setPriceRange] = useState([0, 1000])
  const [rating, setRating] = useState([0])

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const productService = ProductService.getInstance()
        const categoriesData = await productService.getAllCategories()
        setCategories(categoriesData)
      } catch (error) {
        console.error("Failed to load categories:", error)
      }
    }
    loadCategories()
  }, [])

  const updateFilters = (newFilters: Partial<ProductFilters>) => {
    onFiltersChange({ ...filters, ...newFilters })
  }

  const hasActiveFilters = Object.values(filters).some((value) => value !== undefined && value !== "")

  return (
    <Card className="sticky top-4">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Filter className="h-5 w-5" />
          Filters
        </CardTitle>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onClearFilters} className="text-muted-foreground">
            Clear All
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Search */}
        <div className="space-y-2">
          <Label htmlFor="search">Search Products</Label>
          <Input
            id="search"
            placeholder="Search by name..."
            value={filters.search || ""}
            onChange={(e) => updateFilters({ search: e.target.value })}
          />
        </div>

        {/* Category */}
        <div className="space-y-2">
          <Label>Category</Label>
          <Select
            value={filters.category || "all"}
            onValueChange={(value) => updateFilters({ category: value || undefined })}
          >
            <SelectTrigger>
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Price Range */}
        <div className="space-y-3">
          <Label>Price Range</Label>
          <div className="px-2">
            <Slider
              value={priceRange}
              onValueChange={(value) => {
                setPriceRange(value)
                updateFilters({ minPrice: value[0], maxPrice: value[1] })
              }}
              max={1000}
              min={0}
              step={10}
              className="w-full"
            />
          </div>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>${priceRange[0]}</span>
            <span>${priceRange[1]}</span>
          </div>
        </div>

        {/* Rating */}
        <div className="space-y-3">
          <Label>Minimum Rating</Label>
          <div className="px-2">
            <Slider
              value={rating}
              onValueChange={(value) => {
                setRating(value)
                updateFilters({ minRating: value[0] })
              }}
              max={5}
              min={0}
              step={0.5}
              className="w-full"
            />
          </div>
          <div className="text-sm text-muted-foreground">{rating[0]} stars and above</div>
        </div>

        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="space-y-2">
            <Label>Active Filters</Label>
            <div className="flex flex-wrap gap-2">
              {filters.category && filters.category !== "all" && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {filters.category}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilters({ category: undefined })} />
                </Badge>
              )}
              {filters.search && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  "{filters.search}"
                  <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilters({ search: undefined })} />
                </Badge>
              )}
              {(filters.minPrice !== undefined || filters.maxPrice !== undefined) && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  ${filters.minPrice || 0} - ${filters.maxPrice || 1000}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => updateFilters({ minPrice: undefined, maxPrice: undefined })}
                  />
                </Badge>
              )}
              {filters.minRating !== undefined && filters.minRating > 0 && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {filters.minRating}+ stars
                  <X className="h-3 w-3 cursor-pointer" onClick={() => updateFilters({ minRating: undefined })} />
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

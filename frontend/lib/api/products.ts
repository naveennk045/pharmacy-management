import { apiRequest } from "@/lib/auth"

export interface Product {
  productId: number
  name: string
  description: string
  price: number
  stockQuantity: number
  category: string
  rating: number
  createdAt: string
  updatedAt: string
}

export interface ProductFilters {
  category?: string
  minPrice?: number
  maxPrice?: number
  minRating?: number
  search?: string
}

export interface PaginatedProducts {
  content: Product[]
  totalElements: number
  totalPages: number
  size: number
  number: number
}

export const productsApi = {
  async getProducts(
    page = 0,
    size = 12,
    sortBy = "name",
    sortDirection = "asc",
    filters?: ProductFilters,
  ): Promise<PaginatedProducts> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
      sortBy,
      sortDirection,
    })

    const response = await apiRequest(`/products?${params}`)
    return response.json()
  },

  async getAllProducts(): Promise<Product[]> {
    const response = await apiRequest("/products/all")
    return response.json()
  },

  async getProductById(id: number): Promise<Product> {
    const response = await apiRequest(`/products/${id}`)
    return response.json()
  },

  async searchProducts(name: string): Promise<Product[]> {
    const params = new URLSearchParams({ name })
    const response = await apiRequest(`/products/search?${params}`)
    return response.json()
  },

  async getProductsByCategory(category: string): Promise<Product[]> {
    const response = await apiRequest(`/products/category/${category}`)
    return response.json()
  },

  async getProductsByPriceRange(minPrice: number, maxPrice: number): Promise<Product[]> {
    const params = new URLSearchParams({
      minPrice: minPrice.toString(),
      maxPrice: maxPrice.toString(),
    })
    const response = await apiRequest(`/products/price-range?${params}`)
    return response.json()
  },

  async getTopRatedProducts(minRating = 4.0): Promise<Product[]> {
    const params = new URLSearchParams({ minRating: minRating.toString() })
    const response = await apiRequest(`/products/top-rated?${params}`)
    return response.json()
  },

  async getAllCategories(): Promise<string[]> {
    const response = await apiRequest("/products/categories")
    return response.json()
  },

  async checkStock(productId: number, quantity: number): Promise<{ inStock: boolean; message: string }> {
    const params = new URLSearchParams({ quantity: quantity.toString() })
    const response = await apiRequest(`/products/${productId}/stock-check?${params}`)
    return response.json()
  },
}

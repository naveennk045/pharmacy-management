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

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080"

export class ProductService {
  private static instance: ProductService

  private constructor() {}

  static getInstance(): ProductService {
    if (!ProductService.instance) {
      ProductService.instance = new ProductService()
    }
    return ProductService.instance
  }

  private getAuthHeaders(): Record<string, string> {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
    return token
      ? {
          Authorization: `Basic ${token}`,
          "Content-Type": "application/json",
        }
      : {
          "Content-Type": "application/json",
        }
  }

  async getAllProducts(
    page = 0,
    size = 12,
    sortBy = "name",
    sortDirection = "asc",
  ): Promise<{
    content: Product[]
    totalElements: number
    totalPages: number
    number: number
    size: number
  }> {
    const response = await fetch(
      `${API_BASE_URL}/api/products?page=${page}&size=${size}&sortBy=${sortBy}&sortDirection=${sortDirection}`,
      {
        headers: this.getAuthHeaders(),
      },
    )

    if (!response.ok) {
      throw new Error("Failed to fetch products")
    }

    return response.json()
  }

  async searchProducts(query: string): Promise<Product[]> {
    const response = await fetch(`${API_BASE_URL}/api/products/search?name=${encodeURIComponent(query)}`, {
      headers: this.getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error("Failed to search products")
    }

    return response.json()
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    const response = await fetch(`${API_BASE_URL}/api/products/category/${encodeURIComponent(category)}`, {
      headers: this.getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error("Failed to fetch products by category")
    }

    return response.json()
  }

  async getProductsByPriceRange(minPrice: number, maxPrice: number): Promise<Product[]> {
    const response = await fetch(`${API_BASE_URL}/api/products/price-range?minPrice=${minPrice}&maxPrice=${maxPrice}`, {
      headers: this.getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error("Failed to fetch products by price range")
    }

    return response.json()
  }

  async getTopRatedProducts(minRating = 4.0): Promise<Product[]> {
    const response = await fetch(`${API_BASE_URL}/api/products/top-rated?minRating=${minRating}`, {
      headers: this.getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error("Failed to fetch top rated products")
    }

    return response.json()
  }

  async getAllCategories(): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/api/products/categories`, {
      headers: this.getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error("Failed to fetch categories")
    }

    return response.json()
  }

  async getProductById(id: number): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/api/products/${id}`, {
      headers: this.getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error("Failed to fetch product")
    }

    return response.json()
  }
}

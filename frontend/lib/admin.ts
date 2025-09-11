import { AuthService } from "./auth"
import type { Product } from "./products"

export interface DashboardStats {
  totalSales: number
  totalOrders: number
  totalProducts: number
  totalCustomers: number
  recentOrders: OrderSummary[]
  topProducts: ProductSales[]
  salesTrend: SalesData[]
}

export interface OrderSummary {
  orderId: number
  customerName: string
  totalAmount: number
  status: string
  createdAt: string
}

export interface ProductSales {
  productId: number
  name: string
  totalSold: number
  revenue: number
}

export interface SalesData {
  date: string
  sales: number
  orders: number
}

export interface OrderStatistics {
  totalOrders: number
  pendingOrders: number
  confirmedOrders: number
  shippedOrders: number
  deliveredOrders: number
  cancelledOrders: number
  totalRevenue: number
  averageOrderValue: number
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080"

export class AdminService {
  private static instance: AdminService

  private constructor() {}

  static getInstance(): AdminService {
    if (!AdminService.instance) {
      AdminService.instance = new AdminService()
    }
    return AdminService.instance
  }

  private getAuthHeaders(): Record<string, string> {
    const authService = AuthService.getInstance()
    return authService.getAuthHeaders()
  }

  async getDashboardStats(): Promise<DashboardStats> {
    // This would typically be a single endpoint, but we'll simulate it with multiple calls
    try {
      const [salesResponse, ordersResponse, statsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/orders/admin/total-sales`, { headers: this.getAuthHeaders() }),
        fetch(`${API_BASE_URL}/api/orders/admin/recent?limit=5`, { headers: this.getAuthHeaders() }),
        fetch(`${API_BASE_URL}/api/orders/admin/statistics`, { headers: this.getAuthHeaders() }),
      ])

      const salesData = await salesResponse.json()
      const ordersData = await ordersResponse.json()
      const statsData = await statsResponse.json()

      // Mock data for demonstration
      return {
        totalSales: salesData.totalSales || 0,
        totalOrders: statsData.totalOrders || 0,
        totalProducts: 150, // Mock data
        totalCustomers: 1250, // Mock data
        recentOrders: ordersData.map((order: any) => ({
          orderId: order.orderId,
          customerName: order.userUsername,
          totalAmount: order.totalAmount,
          status: order.status,
          createdAt: order.createdAt,
        })),
        topProducts: [
          // Mock data
          { productId: 1, name: "Aspirin 100mg", totalSold: 150, revenue: 1500 },
          { productId: 2, name: "Vitamin D3", totalSold: 120, revenue: 2400 },
          { productId: 3, name: "Omega-3 Fish Oil", totalSold: 100, revenue: 3000 },
        ],
        salesTrend: [
          // Mock data for the last 7 days
          { date: "2024-01-01", sales: 1200, orders: 15 },
          { date: "2024-01-02", sales: 1500, orders: 18 },
          { date: "2024-01-03", sales: 1100, orders: 12 },
          { date: "2024-01-04", sales: 1800, orders: 22 },
          { date: "2024-01-05", sales: 1600, orders: 19 },
          { date: "2024-01-06", sales: 2000, orders: 25 },
          { date: "2024-01-07", sales: 1900, orders: 23 },
        ],
      }
    } catch (error) {
      console.error("Failed to fetch dashboard stats:", error)
      throw new Error("Failed to load dashboard statistics")
    }
  }

  async getOrderStatistics(): Promise<OrderStatistics> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/orders/admin/statistics`, {
        headers: this.getAuthHeaders(),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch order statistics")
      }

      return response.json()
    } catch (error) {
      console.error("Failed to fetch order statistics:", error)
      // Return mock data as fallback
      return {
        totalOrders: 245,
        pendingOrders: 12,
        confirmedOrders: 18,
        shippedOrders: 25,
        deliveredOrders: 180,
        cancelledOrders: 10,
        totalRevenue: 45600,
        averageOrderValue: 186.12,
      }
    }
  }

  async createProduct(product: Omit<Product, "productId" | "createdAt" | "updatedAt">): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/api/products`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(product),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(error || "Failed to create product")
    }

    return response.json()
  }

  async updateProduct(productId: number, product: Partial<Product>): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/api/products/${productId}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(product),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(error || "Failed to update product")
    }

    return response.json()
  }

  async deleteProduct(productId: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/products/${productId}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(error || "Failed to delete product")
    }
  }

  async updateStock(productId: number, quantity: number): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/api/products/${productId}/stock?quantity=${quantity}`, {
      method: "PATCH",
      headers: this.getAuthHeaders(),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(error || "Failed to update stock")
    }

    return response.json()
  }

  async getLowStockProducts(threshold = 10): Promise<Product[]> {
    const response = await fetch(`${API_BASE_URL}/api/products/low-stock?threshold=${threshold}`, {
      headers: this.getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error("Failed to fetch low stock products")
    }

    return response.json()
  }
}

import { apiRequest } from "@/lib/auth"

export interface AdminStats {
  totalOrders: number
  totalSales: number
  pendingOrders: number
  confirmedOrders: number
  shippedOrders: number
  deliveredOrders: number
  cancelledOrders: number
}

export interface SalesData {
  year: number
  month: number
  totalSales: number
  orderCount: number
}

export interface TopCustomer {
  customerName: string
  email: string
  orderCount: number
  totalSpent: number
}

export const adminApi = {
  async getOrderStatistics(): Promise<AdminStats> {
    const response = await apiRequest("/orders/admin/statistics")
    return response.json()
  },

  async getTotalSales(): Promise<{ totalSales: number }> {
    const response = await apiRequest("/orders/admin/total-sales")
    return response.json()
  },

  async getOrdersCountByStatus(status: string): Promise<{ count: number }> {
    const response = await apiRequest(`/orders/admin/count/${status}`)
    return response.json()
  },

  async getRecentOrders(limit = 10): Promise<
    Array<{
      orderId: number
      customerName: string
      totalAmount: number
      status: string
      createdAt: string
      itemCount: number
    }>
  > {
    const params = new URLSearchParams({ limit: limit.toString() })
    const response = await apiRequest(`/orders/admin/recent?${params}`)
    return response.json()
  },

  async getAllOrders(
    page = 0,
    size = 10,
  ): Promise<{
    content: Array<{
      orderId: number
      user: {
        userId: number
        username: string
        firstName: string
        lastName: string
        email: string
      }
      totalAmount: number
      status: string
      createdAt: string
      items: Array<{
        product: { name: string }
        quantity: number
      }>
    }>
    totalElements: number
    totalPages: number
  }> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    })
    const response = await apiRequest(`/orders/admin/all?${params}`)
    return response.json()
  },

  async updateOrderStatus(orderId: number, status: string): Promise<any> {
    const response = await apiRequest(`/orders/${orderId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    })
    return response.json()
  },
}

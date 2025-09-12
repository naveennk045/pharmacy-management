import { apiRequest } from "@/lib/auth"

export interface OrderItem {
  productId: number
  quantity: number
}

export interface Address {
  street: string
  city: string
  state: string
  postalCode: string
  country: string
}

export interface CreateOrderRequest {
  items: OrderItem[]
  shippingAddress: Address
  redeemedPoints?: number
}

export interface OrderResponse {
  orderId: number
  user: {
    userId: number
    username: string
    firstName: string
    lastName: string
    email: string
  }
  shippingAddress: {
    addressId: number
    street: string
    city: string
    state: string
    postalCode: string
    country: string
  }
  totalAmount: number
  redeemedPoints: number
  status: "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED"
  items: Array<{
    orderItemId: number
    product: {
      productId: number
      name: string
      category: string
      rating: number
    }
    quantity: number
    price: number
  }>
  createdAt: string
  updatedAt: string
}

export const ordersApi = {
  async createOrder(orderData: CreateOrderRequest): Promise<OrderResponse> {
    const response = await apiRequest("/orders", {
      method: "POST",
      body: JSON.stringify(orderData),
    })
    return response.json()
  },

  async getUserOrders(
    page = 0,
    size = 10,
  ): Promise<{
    content: OrderResponse[]
    totalElements: number
    totalPages: number
  }> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    })
    const response = await apiRequest(`/orders/my-orders?${params}`)
    return response.json()
  },

  async getOrderById(orderId: number): Promise<OrderResponse> {
    const response = await apiRequest(`/orders/${orderId}`)
    return response.json()
  },

  async cancelOrder(orderId: number): Promise<OrderResponse> {
    const response = await apiRequest(`/orders/${orderId}/cancel`, {
      method: "PUT",
    })
    return response.json()
  },
}

export { adminApi } from "@/lib/api/admin"

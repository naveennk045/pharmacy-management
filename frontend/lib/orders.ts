import type { CartItem } from "./cart"
import { AuthService } from "./auth"

export interface CreateOrderRequest {
  items: Array<{
    productId: number
    quantity: number
    price: number
  }>
  shippingAddressId?: number
  totalAmount: number
  redeemedPoints?: number
}

export interface OrderResponse {
  orderId: number
  userId: number
  userUsername: string
  totalAmount: number
  redeemedPoints?: number
  status: "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED"
  items: Array<{
    orderItemId: number
    product: {
      productId: number
      name: string
      price: number
    }
    quantity: number
    price: number
  }>
  createdAt: string
  updatedAt: string
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080"

export class OrderService {
  private static instance: OrderService

  private constructor() {}

  static getInstance(): OrderService {
    if (!OrderService.instance) {
      OrderService.instance = new OrderService()
    }
    return OrderService.instance
  }

  private getAuthHeaders(): Record<string, string> {
    const authService = AuthService.getInstance()
    return authService.getAuthHeaders()
  }

  async createOrder(
    cartItems: CartItem[],
    shippingAddressId?: number,
    redeemedPoints?: number,
  ): Promise<OrderResponse> {
    const totalAmount = cartItems.reduce((total, item) => total + item.product.price * item.quantity, 0)

    const orderRequest: CreateOrderRequest = {
      items: cartItems.map((item) => ({
        productId: item.product.productId,
        quantity: item.quantity,
        price: item.product.price,
      })),
      shippingAddressId,
      totalAmount,
      redeemedPoints,
    }

    const response = await fetch(`${API_BASE_URL}/api/orders`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(orderRequest),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(error || "Failed to create order")
    }

    return response.json()
  }

  async getUserOrders(
    page = 0,
    size = 10,
    sortBy = "createdAt",
    sortDirection = "desc",
  ): Promise<{
    content: OrderResponse[]
    totalElements: number
    totalPages: number
    number: number
    size: number
  }> {
    const response = await fetch(
      `${API_BASE_URL}/api/orders/my-orders?page=${page}&size=${size}&sortBy=${sortBy}&sortDirection=${sortDirection}`,
      {
        headers: this.getAuthHeaders(),
      },
    )

    if (!response.ok) {
      throw new Error("Failed to fetch orders")
    }

    return response.json()
  }

  async getOrderById(orderId: number): Promise<OrderResponse> {
    const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`, {
      headers: this.getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error("Failed to fetch order")
    }

    return response.json()
  }

  async cancelOrder(orderId: number): Promise<OrderResponse> {
    const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}/cancel`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(error || "Failed to cancel order")
    }

    return response.json()
  }
}

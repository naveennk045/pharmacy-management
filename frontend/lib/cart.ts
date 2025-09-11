import type { Product } from "./products"

export interface CartItem {
  product: Product
  quantity: number
}

export interface CheckoutData {
  items: CartItem[]
  shippingAddress: {
    street: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  paymentMethod: "credit_card" | "debit_card" | "paypal"
  totalAmount: number
  redeemedPoints?: number
}

export class CartService {
  private static instance: CartService
  private cartItems: CartItem[] = []
  private listeners: Array<(items: CartItem[]) => void> = []

  private constructor() {
    if (typeof window !== "undefined") {
      const savedCart = localStorage.getItem("pharmacy_cart")
      if (savedCart) {
        this.cartItems = JSON.parse(savedCart)
      }
    }
  }

  static getInstance(): CartService {
    if (!CartService.instance) {
      CartService.instance = new CartService()
    }
    return CartService.instance
  }

  subscribe(listener: (items: CartItem[]) => void) {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener(this.cartItems))
    if (typeof window !== "undefined") {
      localStorage.setItem("pharmacy_cart", JSON.stringify(this.cartItems))
    }
  }

  addItem(product: Product, quantity = 1): void {
    const existingItemIndex = this.cartItems.findIndex((item) => item.product.productId === product.productId)

    if (existingItemIndex >= 0) {
      this.cartItems[existingItemIndex].quantity += quantity
    } else {
      this.cartItems.push({ product, quantity })
    }

    this.notifyListeners()
  }

  removeItem(productId: number): void {
    this.cartItems = this.cartItems.filter((item) => item.product.productId !== productId)
    this.notifyListeners()
  }

  updateQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(productId)
      return
    }

    const itemIndex = this.cartItems.findIndex((item) => item.product.productId === productId)
    if (itemIndex >= 0) {
      this.cartItems[itemIndex].quantity = quantity
      this.notifyListeners()
    }
  }

  getItems(): CartItem[] {
    return [...this.cartItems]
  }

  getTotalItems(): number {
    return this.cartItems.reduce((total, item) => total + item.quantity, 0)
  }

  getTotalPrice(): number {
    return this.cartItems.reduce((total, item) => total + item.product.price * item.quantity, 0)
  }

  clearCart(): void {
    this.cartItems = []
    this.notifyListeners()
  }

  isEmpty(): boolean {
    return this.cartItems.length === 0
  }
}

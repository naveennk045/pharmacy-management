"use client"

import { useState, useEffect } from "react"
import type { Product } from "@/lib/api/products"

export interface CartItem {
  product: Product
  quantity: number
}

export interface Cart {
  items: CartItem[]
  totalItems: number
  totalPrice: number
}

const CART_STORAGE_KEY = "pharmacy_cart"

export function useCart() {
  const [cart, setCart] = useState<Cart>({
    items: [],
    totalItems: 0,
    totalPrice: 0,
  })

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY)
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart)
        setCart(parsedCart)
      } catch (error) {
        console.error("Failed to parse saved cart:", error)
      }
    }
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  const calculateTotals = (items: CartItem[]) => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
    const totalPrice = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    return { totalItems, totalPrice }
  }

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prevCart) => {
      const existingItemIndex = prevCart.items.findIndex((item) => item.product.productId === product.productId)

      let newItems: CartItem[]

      if (existingItemIndex >= 0) {
        // Update existing item
        newItems = prevCart.items.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.stockQuantity) }
            : item,
        )
      } else {
        // Add new item
        newItems = [...prevCart.items, { product, quantity: Math.min(quantity, product.stockQuantity) }]
      }

      const { totalItems, totalPrice } = calculateTotals(newItems)
      return { items: newItems, totalItems, totalPrice }
    })
  }

  const removeFromCart = (productId: number) => {
    setCart((prevCart) => {
      const newItems = prevCart.items.filter((item) => item.product.productId !== productId)
      const { totalItems, totalPrice } = calculateTotals(newItems)
      return { items: newItems, totalItems, totalPrice }
    })
  }

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }

    setCart((prevCart) => {
      const newItems = prevCart.items.map((item) =>
        item.product.productId === productId
          ? { ...item, quantity: Math.min(quantity, item.product.stockQuantity) }
          : item,
      )
      const { totalItems, totalPrice } = calculateTotals(newItems)
      return { items: newItems, totalItems, totalPrice }
    })
  }

  const clearCart = () => {
    setCart({ items: [], totalItems: 0, totalPrice: 0 })
  }

  const getItemQuantity = (productId: number) => {
    const item = cart.items.find((item) => item.product.productId === productId)
    return item?.quantity || 0
  }

  return {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getItemQuantity,
  }
}

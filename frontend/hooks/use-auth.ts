"use client"

import { useState, useEffect } from "react"
import { authApi, type User, type LoginCredentials, type RegisterData } from "@/lib/auth"

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Check if user is already authenticated
    if (authApi.isAuthenticated()) {
      const username = authApi.getUsername()
      if (username) {
        // In a real app, you'd fetch user details from an API
        // For now, we'll create a basic user object
        const role = username.toLowerCase().includes("admin") ? "ADMIN" : "CUSTOMER"
        setUser({
          userId: 1,
          username,
          firstName: role === "ADMIN" ? "Admin" : "User",
          lastName: role === "ADMIN" ? "User" : "Name",
          email: `${username}@example.com`,
          role,
        })
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await authApi.login(credentials)

      const role = credentials.username.toLowerCase().includes("admin") ? "ADMIN" : "CUSTOMER"

      // Create user object from response
      const userData: User = {
        userId: 1,
        username: credentials.username,
        firstName: role === "ADMIN" ? "Admin" : "User",
        lastName: role === "ADMIN" ? "User" : "Name",
        email: `${credentials.username}@example.com`,
        role,
      }

      setUser(userData)
      return response
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Login failed"
      setError(errorMessage)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (userData: RegisterData) => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await authApi.register(userData)
      return response
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Registration failed"
      setError(errorMessage)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    authApi.logout()
    setUser(null)
    window.location.href = "/"
  }

  return {
    user,
    isLoading,
    error,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  }
}

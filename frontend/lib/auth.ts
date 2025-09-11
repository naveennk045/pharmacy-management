export interface User {
  userId: number
  username: string
  firstName: string
  lastName: string
  email: string
  mobileNumber: string
  role: "CUSTOMER" | "ADMIN"
  createdAt: string
  lastLogin?: string
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  firstName: string
  lastName: string
  email: string
  mobileNumber: string
  password: string
  role: "CUSTOMER" | "ADMIN"
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080"

export class AuthService {
  private static instance: AuthService
  private token: string | null = null

  private constructor() {
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token")
    }
  }

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService()
    }
    return AuthService.instance
  }

  async login(credentials: LoginCredentials): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "GET",
      headers: {
        Authorization: `Basic ${btoa(`${credentials.username}:${credentials.password}`)}`,
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error("Invalid credentials")
    }

    // Store credentials for future requests
    this.token = btoa(`${credentials.username}:${credentials.password}`)
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", this.token)
      localStorage.setItem("username", credentials.username)
    }

    // Get user info (you might need to implement this endpoint in your backend)
    return this.getCurrentUser()
  }

  async register(userData: RegisterRequest): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(error || "Registration failed")
    }
  }

  async getCurrentUser(): Promise<User> {
    if (!this.token) {
      throw new Error("Not authenticated")
    }

    // This is a mock implementation - you'll need to implement a user info endpoint
    const username = typeof window !== "undefined" ? localStorage.getItem("username") : null
    if (!username) {
      throw new Error("No username found")
    }

    return {
      userId: 1,
      username,
      firstName: "User",
      lastName: "Name",
      email: `${username}@example.com`,
      mobileNumber: "1234567890",
      role: "CUSTOMER",
      createdAt: new Date().toISOString(),
    }
  }

  logout(): void {
    this.token = null
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token")
      localStorage.removeItem("username")
    }
  }

  isAuthenticated(): boolean {
    return !!this.token
  }

  getAuthHeaders(): Record<string, string> {
    if (!this.token) {
      throw new Error("Not authenticated")
    }
    return {
      Authorization: `Basic ${this.token}`,
      "Content-Type": "application/json",
    }
  }
}

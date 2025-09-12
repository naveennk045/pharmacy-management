export interface User {
  userId: number
  username: string
  firstName: string
  lastName: string
  email: string
  role: "CUSTOMER" | "ADMIN"
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface RegisterData {
  firstName: string
  lastName: string
  email: string
  mobileNumber: string
  password: string
}

const API_BASE_URL = "http://localhost:8080/api"

// Auth API functions
export const authApi = {
  async login(credentials: LoginCredentials): Promise<{ user: User; message: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "GET",
      headers: {
        Authorization: `Basic ${btoa(`${credentials.username}:${credentials.password}`)}`,
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error("Invalid credentials")
    }

    const data = await response.json()

    // Store credentials for subsequent requests
    localStorage.setItem("auth_credentials", btoa(`${credentials.username}:${credentials.password}`))
    localStorage.setItem("username", credentials.username)

    return data
  },

  async register(userData: RegisterData): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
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

    return await response.text()
  },

  logout() {
    localStorage.removeItem("auth_credentials")
    localStorage.removeItem("username")
    localStorage.removeItem("user_role")
  },

  getAuthHeader(): string | null {
    const credentials = localStorage.getItem("auth_credentials")
    return credentials ? `Basic ${credentials}` : null
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem("auth_credentials")
  },

  getUsername(): string | null {
    return localStorage.getItem("username")
  },
}

// API utility for authenticated requests
export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const authHeader = authApi.getAuthHeader()

  if (!authHeader && !endpoint.includes("/auth/")) {
    throw new Error("Authentication required")
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(authHeader && { Authorization: authHeader }),
      ...options.headers,
    },
  })

  if (!response.ok) {
    if (response.status === 401) {
      authApi.logout()
      window.location.href = "/login"
      throw new Error("Session expired")
    }
    throw new Error(`API Error: ${response.statusText}`)
  }

  return response
}

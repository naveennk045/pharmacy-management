import { apiRequest } from "@/lib/auth"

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

export interface Address {
  addressId: number
  street: string
  city: string
  state: string
  postalCode: string
  country: string
}

export interface UserProfile {
  user: User
  addresses: Address[]
  orderStats: {
    totalOrders: number
    totalSpent: number
    totalPointsRedeemed: number
    pendingOrders: number
    deliveredOrders: number
  }
}

export interface UpdateProfileRequest {
  firstName: string
  lastName: string
  email: string
  mobileNumber: string
}

export interface AddAddressRequest {
  street: string
  city: string
  state: string
  postalCode: string
  country: string
}

export const usersApi = {
  // Customer profile management
  async getProfile(): Promise<UserProfile> {
    const response = await apiRequest("/customers/profile")
    return response.json()
  },

  async updateProfile(data: UpdateProfileRequest): Promise<User> {
    const response = await apiRequest("/customers/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    })
    return response.json()
  },

  async addAddress(data: AddAddressRequest): Promise<Address> {
    const response = await apiRequest("/customers/addresses", {
      method: "POST",
      body: JSON.stringify(data),
    })
    return response.json()
  },

  async updateAddress(addressId: number, data: AddAddressRequest): Promise<Address> {
    const response = await apiRequest(`/customers/addresses/${addressId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
    return response.json()
  },

  async deleteAddress(addressId: number): Promise<void> {
    await apiRequest(`/customers/addresses/${addressId}`, {
      method: "DELETE",
    })
  },

  // Admin user management
  async getAllCustomers(
    page = 0,
    size = 10,
  ): Promise<{
    content: User[]
    totalElements: number
    totalPages: number
  }> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    })
    const response = await apiRequest(`/customers/admin/all?${params}`)
    return response.json()
  },

  async getCustomerById(customerId: number): Promise<UserProfile> {
    const response = await apiRequest(`/customers/admin/${customerId}`)
    return response.json()
  },

  async searchCustomers(query: string): Promise<User[]> {
    const params = new URLSearchParams({ query })
    const response = await apiRequest(`/customers/admin/search?${params}`)
    return response.json()
  },
}

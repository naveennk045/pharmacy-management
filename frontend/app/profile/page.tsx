"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { CustomerHeader } from "@/components/layout/customer-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/hooks/use-auth"
import type { UserProfile, UpdateProfileRequest, AddAddressRequest } from "@/lib/api/users"
import { User, MapPin, Plus, Edit, Trash2, Save, X, Package, DollarSign, Calendar } from "lucide-react"

export default function ProfilePage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [editingProfile, setEditingProfile] = useState(false)
  const [editingAddress, setEditingAddress] = useState<number | null>(null)
  const [addingAddress, setAddingAddress] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [profileForm, setProfileForm] = useState<UpdateProfileRequest>({
    firstName: "",
    lastName: "",
    email: "",
    mobileNumber: "",
  })

  const [addressForm, setAddressForm] = useState<AddAddressRequest>({
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States",
  })

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  useEffect(() => {
    const loadProfile = async () => {
      try {
        // Mock profile data since we don't have a real customer API
        const mockProfile: UserProfile = {
          user: {
            userId: 1,
            username: user?.username || "",
            firstName: user?.firstName || "",
            lastName: user?.lastName || "",
            email: user?.email || "",
            mobileNumber: "+1 (555) 123-4567",
            role: user?.role || "CUSTOMER",
            createdAt: "2024-01-01T00:00:00Z",
            lastLogin: new Date().toISOString(),
          },
          addresses: [
            {
              addressId: 1,
              street: "123 Main Street",
              city: "New York",
              state: "NY",
              postalCode: "10001",
              country: "United States",
            },
          ],
          orderStats: {
            totalOrders: 12,
            totalSpent: 456.78,
            totalPointsRedeemed: 25.5,
            pendingOrders: 1,
            deliveredOrders: 11,
          },
        }

        setProfile(mockProfile)
        setProfileForm({
          firstName: mockProfile.user.firstName,
          lastName: mockProfile.user.lastName,
          email: mockProfile.user.email,
          mobileNumber: mockProfile.user.mobileNumber,
        })
      } catch (error) {
        console.error("Failed to load profile:", error)
        setError("Failed to load profile")
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      loadProfile()
    }
  }, [user])

  const handleProfileUpdate = async () => {
    setError(null)
    try {
      // Mock update - in real app would call usersApi.updateProfile
      if (profile) {
        setProfile({
          ...profile,
          user: {
            ...profile.user,
            ...profileForm,
          },
        })
      }
      setEditingProfile(false)
      setSuccess("Profile updated successfully!")
      setTimeout(() => setSuccess(null), 3000)
    } catch (error) {
      setError("Failed to update profile")
    }
  }

  const handleAddAddress = async () => {
    setError(null)
    try {
      // Mock add address - in real app would call usersApi.addAddress
      if (profile) {
        const newAddress = {
          addressId: Date.now(),
          ...addressForm,
        }
        setProfile({
          ...profile,
          addresses: [...profile.addresses, newAddress],
        })
      }
      setAddingAddress(false)
      setAddressForm({
        street: "",
        city: "",
        state: "",
        postalCode: "",
        country: "United States",
      })
      setSuccess("Address added successfully!")
      setTimeout(() => setSuccess(null), 3000)
    } catch (error) {
      setError("Failed to add address")
    }
  }

  const handleDeleteAddress = async (addressId: number) => {
    if (confirm("Are you sure you want to delete this address?")) {
      try {
        // Mock delete - in real app would call usersApi.deleteAddress
        if (profile) {
          setProfile({
            ...profile,
            addresses: profile.addresses.filter((addr) => addr.addressId !== addressId),
          })
        }
        setSuccess("Address deleted successfully!")
        setTimeout(() => setSuccess(null), 3000)
      } catch (error) {
        setError("Failed to delete address")
      }
    }
  }

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <CustomerHeader />
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="h-8 w-64 mb-6" />
          <div className="space-y-6">
            <Skeleton className="h-64" />
            <Skeleton className="h-48" />
          </div>
        </div>
      </div>
    )
  }

  if (!user || !profile) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <CustomerHeader />

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">My Profile</h1>
          <p className="text-muted-foreground">Manage your account information and preferences</p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6 border-green-200 bg-green-50 text-green-800">
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <User className="h-5 w-5 mr-2" />
                    Personal Information
                  </CardTitle>
                  <Button variant="outline" size="sm" onClick={() => setEditingProfile(!editingProfile)}>
                    {editingProfile ? <X className="h-4 w-4" /> : <Edit className="h-4 w-4" />}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {editingProfile ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName">First Name</Label>
                        <Input
                          id="firstName"
                          value={profileForm.firstName}
                          onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                          id="lastName"
                          value={profileForm.lastName}
                          onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="mobileNumber">Mobile Number</Label>
                      <Input
                        id="mobileNumber"
                        value={profileForm.mobileNumber}
                        onChange={(e) => setProfileForm({ ...profileForm, mobileNumber: e.target.value })}
                      />
                    </div>
                    <div className="flex space-x-2">
                      <Button onClick={handleProfileUpdate}>
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </Button>
                      <Button variant="outline" onClick={() => setEditingProfile(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground">First Name</Label>
                        <p className="font-medium">{profile.user.firstName}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Last Name</Label>
                        <p className="font-medium">{profile.user.lastName}</p>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Email</Label>
                      <p className="font-medium">{profile.user.email}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Mobile Number</Label>
                      <p className="font-medium">{profile.user.mobileNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Username</Label>
                      <p className="font-medium">{profile.user.username}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Member Since</Label>
                      <p className="font-medium">{new Date(profile.user.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Addresses */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <MapPin className="h-5 w-5 mr-2" />
                    Saved Addresses
                  </CardTitle>
                  <Button variant="outline" size="sm" onClick={() => setAddingAddress(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Address
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {addingAddress && (
                    <div className="p-4 border rounded-lg bg-muted/30">
                      <h4 className="font-medium mb-3">Add New Address</h4>
                      <div className="space-y-3">
                        <Input
                          placeholder="Street Address"
                          value={addressForm.street}
                          onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <Input
                            placeholder="City"
                            value={addressForm.city}
                            onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                          />
                          <Input
                            placeholder="State"
                            value={addressForm.state}
                            onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <Input
                            placeholder="Postal Code"
                            value={addressForm.postalCode}
                            onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                          />
                          <Input
                            placeholder="Country"
                            value={addressForm.country}
                            onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                          />
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" onClick={handleAddAddress}>
                            Save Address
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => setAddingAddress(false)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {profile.addresses.map((address) => (
                    <div key={address.addressId} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium">{address.street}</p>
                          <p className="text-sm text-muted-foreground">
                            {address.city}, {address.state} {address.postalCode}
                          </p>
                          <p className="text-sm text-muted-foreground">{address.country}</p>
                        </div>
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteAddress(address.addressId)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Statistics */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Package className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm">Total Orders</span>
                  </div>
                  <span className="font-semibold">{profile.orderStats.totalOrders}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <DollarSign className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="text-sm">Total Spent</span>
                  </div>
                  <span className="font-semibold">${profile.orderStats.totalSpent.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Package className="h-4 w-4 mr-2 text-green-600" />
                    <span className="text-sm">Delivered</span>
                  </div>
                  <span className="font-semibold">{profile.orderStats.deliveredOrders}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Package className="h-4 w-4 mr-2 text-yellow-600" />
                    <span className="text-sm">Pending</span>
                  </div>
                  <span className="font-semibold">{profile.orderStats.pendingOrders}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <DollarSign className="h-4 w-4 mr-2 text-green-600" />
                    <span className="text-sm">Points Redeemed</span>
                  </div>
                  <span className="font-semibold">${profile.orderStats.totalPointsRedeemed.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Account Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Calendar className="h-4 w-4 mr-2" />
                  View Order History
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <Package className="h-4 w-4 mr-2" />
                  Track Orders
                </Button>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <User className="h-4 w-4 mr-2" />
                  Change Password
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"
import { updateDoc, doc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/contexts/auth-context"
import { ProtectedRoute } from "@/components/protected-route"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Building2, Users, MapPin, Mail, Calendar, Loader2, ExternalLink, ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function ProfilePage() {
  const { userData, user } = useAuth()
    const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    businessName: userData?.businessName || "",
    address: userData?.address || "",
  })

  const handleSave = async () => {
    if (!user || !formData.businessName.trim() || !formData.address.trim()) {
      toast.error("Please fill in all required fields.")
      return
    }

    setLoading(true)
    try {
      await updateDoc(doc(db, "users", user.uid), {
        businessName: formData.businessName.trim(),
        address: formData.address.trim(),
        updatedAt: new Date(),
      })

      toast.success("Your profile has been updated successfully!")
      setEditing(false)
    } catch (error) {
      console.error("Error updating profile:", error)
      toast.error("Failed to update profile. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      businessName: userData?.businessName || "",
      address: userData?.address || "",
    })
    setEditing(false)
  }

  if (!userData) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-background">
          <Navbar />
          <div className="flex items-center justify-center h-96">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  const publicProfileUrl = `${window.location.origin}/profile/${user?.uid}`

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-6">
            {/* Profile Header */}
            <Card>
              <CardHeader>
                                  <div className="mb-6">
            <Button variant="ghost" onClick={() => router.back()} className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </div>
                <div className="flex items-center space-x-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={userData.photoURL || "/placeholder.svg"} alt={userData.displayName} />
                    <AvatarFallback className="text-lg">
                      {userData.displayName?.charAt(0) || userData.email?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h1 className="text-2xl font-bold">{userData.displayName}</h1>
                      <Badge variant="secondary" className="flex items-center space-x-1">
                        {userData.role === "business" ? (
                          <Building2 className="h-3 w-3" />
                        ) : (
                          <Users className="h-3 w-3" />
                        )}
                        <span className="capitalize">{userData.role}</span>
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <Mail className="h-4 w-4" />
                        <span>{userData.email}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>Joined {userData.createdAt ? new Date(userData.createdAt).toLocaleDateString() : ''}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Organization Details */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{userData.role === "business" ? "Business" : "Organization"} Information</CardTitle>
                  <CardDescription>
                    Manage your {userData.role === "business" ? "business" : "organization"} details
                  </CardDescription>
                </div>
                {!editing && (
                  <Button onClick={() => setEditing(true)} variant="outline">
                    Edit
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {editing ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="businessName">
                        {userData.role === "business" ? "Business Name" : "Organization Name"}
                      </Label>
                      <Input
                        id="businessName"
                        value={formData.businessName}
                        onChange={(e) => setFormData((prev) => ({ ...prev, businessName: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address">Address</Label>
                      <Textarea
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
                        rows={3}
                      />
                    </div>
                    <div className="flex space-x-2">
                      <Button onClick={handleSave} disabled={loading}>
                        {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                        Save Changes
                      </Button>
                      <Button onClick={handleCancel} variant="outline" disabled={loading}>
                        Cancel
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">
                        {userData.role === "business" ? "Business Name" : "Organization Name"}
                      </Label>
                      <p className="text-sm mt-1">{userData.businessName || "Not set"}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Address</Label>
                      <div className="flex items-start space-x-2 mt-1">
                        <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <p className="text-sm">{userData.address || "Not set"}</p>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Public Profile */}
            <Card>
              <CardHeader>
                <CardTitle>Public Profile</CardTitle>
                <CardDescription>Your public profile is visible to other users on the platform</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Public Profile URL</p>
                    <p className="text-sm text-muted-foreground">Share this link with others to view your profile</p>
                  </div>
                  <Button asChild variant="outline">
                    <Link href={`/profile/${user?.uid}`} target="_blank">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Public Profile
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Account Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
                <CardDescription>Manage your account preferences</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Account Type</p>
                      <p className="text-sm text-muted-foreground">
                        You are registered as a {userData.role === "business" ? "business" : "NGO"}
                      </p>
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {userData.role}
                    </Badge>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Google Account</p>
                      <p className="text-sm text-muted-foreground">Connected to {userData.email}</p>
                    </div>
                    <Badge variant="secondary">Connected</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}

"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Building2, Users, ArrowRight, Loader2 } from "lucide-react"
import { toast } from "sonner"

export default function RoleSelectionPage() {
  const { userData, updateUserRole } = useAuth()
  const router = useRouter()
  const [selectedRole, setSelectedRole] = useState<"business" | "ngo" | null>(null)
  const [businessName, setBusinessName] = useState("")
  const [address, setAddress] = useState("")
  const [loading, setLoading] = useState(false)

  // Redirect if user already has a role
  if (userData?.role) {
    router.push(userData.role === "business" ? "/business/dashboard" : "/ngo/dashboard")
    return null
  }

  const handleRoleSubmit = async () => {
    if (!selectedRole || !businessName.trim() || !address.trim()) {
      toast.error("Please fill in all required fields.")
      return
    }

    setLoading(true)
    try {
      await updateUserRole(selectedRole, businessName.trim(), address.trim())
      toast.success("Your role has been set successfully!")

      // Redirect to appropriate dashboard
      router.push(selectedRole === "business" ? "/business/dashboard" : "/ngo/dashboard")
    } catch (error) {
      console.error("Error updating role:", error)
      toast.error("Failed to update your profile. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2 text-balance">Welcome to Foodlink</h1>
          <p className="text-muted-foreground">Choose your role to get started</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Give/Business Role */}
          <Card
            className={`cursor-pointer transition-all hover:shadow-lg ${
              selectedRole === "business" ? "ring-2 ring-primary bg-primary/5" : ""
            }`}
            onClick={() => setSelectedRole("business")}
          >
            <CardHeader className="text-center">
              <Building2 className="h-16 w-16 mx-auto mb-4 text-primary" />
              <CardTitle className="text-2xl">Give</CardTitle>
              <CardDescription className="text-base">For businesses with excess food</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                <li>Restaurants, stores, bakeries</li>
                <li>List excess food items</li>
                <li>Track donation analytics</li>
                <li>Connect with local NGOs</li>
              </ul>
            </CardContent>
          </Card>

          {/* Get/NGO Role */}
          <Card
            className={`cursor-pointer transition-all hover:shadow-lg ${
              selectedRole === "ngo" ? "ring-2 ring-primary bg-primary/5" : ""
            }`}
            onClick={() => setSelectedRole("ngo")}
          >
            <CardHeader className="text-center">
              <Users className="h-16 w-16 mx-auto mb-4 text-primary" />
              <CardTitle className="text-2xl">Get</CardTitle>
              <CardDescription className="text-base">For NGOs serving communities</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                <li>Non-profit organizations</li>
                <li>Browse available food items</li>
                <li>Request donations</li>
                <li>Track received items</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Form Section */}
        {selectedRole && (
          <Card className="animate-fade-in">
            <CardHeader>
              <CardTitle>{selectedRole === "business" ? "Business Information" : "Organization Information"}</CardTitle>
              <CardDescription>
                Please provide your {selectedRole === "business" ? "business" : "organization"} details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="businessName">
                  {selectedRole === "business" ? "Business Name" : "Organization Name"}
                </Label>
                <Input
                  id="businessName"
                  placeholder={
                    selectedRole === "business" ? "Enter your business name" : "Enter your organization name"
                  }
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  placeholder="Enter your complete address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                />
              </div>

              <Button
                onClick={handleRoleSubmit}
                disabled={loading || !businessName.trim() || !address.trim()}
                className="w-full"
                size="lg"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ArrowRight className="h-4 w-4 mr-2" />}
                Continue to Dashboard
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

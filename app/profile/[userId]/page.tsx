"use client"

import type React from "react"

import { useState, useEffect } from "react"

type ProfileUser = {
  uid: string;
  displayName: string;
  email: string;
  role: string;
  photoURL?: string;
  createdAt?: string | number | Date;
  location?: string;
  bio?: string;
};
import { useParams, useRouter } from "next/navigation"
import { doc, getDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Building2, Users, MapPin, Calendar, Loader2, MessageCircle, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function PublicProfilePage() {
  const params = useParams()
  const router = useRouter()
  const { userData: currentUser } = useAuth()
  const [profileUser, setProfileUser] = useState<ProfileUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true)
      setNotFound(false) // Reset notFound state on each fetch

      try {
        if (!params?.userId) {
          console.error("No userId provided")
          setNotFound(true)
          return
        }

  const userId = Array.isArray(params.userId) ? params.userId[0] : params.userId;
  const userRef = doc(db, "users", userId)
        const userSnap = await getDoc(userRef)

        if (userSnap.exists()) {
          const data = userSnap.data();
          setProfileUser({
            uid: userId,
            displayName: data.displayName || "",
            email: data.email || "",
            role: data.role || "",
            photoURL: data.photoURL || "",
            createdAt: data.createdAt,
            location: data.location,
            bio: data.bio,
          });
        } else {
          console.log("User document does not exist")
          setNotFound(true)
        }
      } catch (error) {
        console.error("Error fetching profile:", error)
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [params?.userId])

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    )
  }

  if (notFound || !profileUser) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Button variant="ghost" onClick={() => router.back()} className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </div>
          <Card>
            <CardContent className="text-center py-8">
              <h1 className="text-2xl font-bold mb-2">Profile Not Found</h1>
              <p className="text-muted-foreground">The profile you're looking for doesn't exist.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const isOwnProfile = currentUser?.uid === profileUser.uid
  const canStartChat = currentUser && !isOwnProfile && currentUser.role !== profileUser.role

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>

        <div className="space-y-6">
          {/* Profile Header */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={profileUser.photoURL || "/placeholder.svg"} alt={profileUser.displayName} />
                    <AvatarFallback className="text-lg">
                      {profileUser.displayName?.charAt(0) || profileUser.email?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center space-x-3 mb-2">
                      <h1 className="text-2xl font-bold">{profileUser.displayName}</h1>
                      <Badge variant="secondary" className="flex items-center space-x-1">
                        {profileUser.role === "business" ? (
                          <Building2 className="h-3 w-3" />
                        ) : (
                          <Users className="h-3 w-3" />
                        )}
                        <span className="capitalize">{profileUser.role}</span>
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>Joined {profileUser.createdAt ? new Date(profileUser.createdAt).toLocaleDateString() : ''}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {canStartChat && (
                  <Button asChild>
                    <Link href={`/chat/${[currentUser.uid, profileUser.uid].sort().join("_")}`}>
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Start Chat
                    </Link>
                  </Button>
                )}
              </div>
            </CardHeader>
          </Card>

          {/* Profile Details */}
          <Card>
            <CardHeader>
              <CardTitle>About</CardTitle>
              <CardDescription>Details about this user.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex items-center space-x-4">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{profileUser.location || "No location specified"}</span>
              </div>
              <div>
                <Label htmlFor="bio">Bio</Label>
                <div className="text-sm text-muted-foreground">{profileUser.bio || "No bio provided."}</div>
              </div>
            </CardContent>
          </Card>

          {/* Packages (if NGO) */}
          {profileUser.role === "ngo" && (
            <Card>
              <CardHeader>
                <CardTitle>Packages</CardTitle>
                <CardDescription>Available packages from this NGO.</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Replace with actual package list */}
                <p className="text-muted-foreground">No packages available at the moment.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

function Label({ className, children, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label className={`text-sm font-medium leading-none ${className || ""}`} {...props}>
      {children}
    </label>
  )
}

"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import { type User, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth"
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore"
import { auth, googleProvider, db } from "@/lib/firebase"

interface UserData {
  uid: string
  email: string
  displayName: string
  photoURL: string
  role: "business" | "ngo" | null
  businessName?: string
  address?: string
  createdAt?: Date
  updatedAt?: Date
}

interface AuthContextType {
  user: User | null
  userData: UserData | null
  loading: boolean
  signInWithGoogle: () => Promise<void>
  logout: () => Promise<void>
  updateUserRole: (role: "business" | "ngo", businessName: string, address: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user)

      if (user) {
        // Fetch user data from Firestore
        const userDoc = await getDoc(doc(db, "users", user.uid))
        if (userDoc.exists()) {
          setUserData(userDoc.data() as UserData)
        } else {
          // Create new user document
          const newUserData: UserData = {
            uid: user.uid,
            email: user.email || "",
            displayName: user.displayName || "",
            photoURL: user.photoURL || "",
            role: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          }
          await setDoc(doc(db, "users", user.uid), newUserData)
          setUserData(newUserData)
        }
      } else {
        setUserData(null)
      }

      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (error) {
      console.error("Error signing in with Google:", error)
      throw error
    }
  }

  const logout = async () => {
    try {
      await signOut(auth)
    } catch (error) {
      console.error("Error signing out:", error)
      throw error
    }
  }

  const updateUserRole = async (role: "business" | "ngo", businessName: string, address: string) => {
    if (!user) return

    try {
      const updatedData = {
        role,
        businessName,
        address,
        updatedAt: new Date(),
      }

      await updateDoc(doc(db, "users", user.uid), updatedData)
      setUserData((prev) => (prev ? { ...prev, ...updatedData } : null))
    } catch (error) {
      console.error("Error updating user role:", error)
      throw error
    }
  }

  const value = {
    user,
    userData,
    loading,
    signInWithGoogle,
    logout,
    updateUserRole,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

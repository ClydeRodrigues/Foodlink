"use client"

import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LogOut, User, Building2, Users, Menu, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

export function Navbar() {
  const { userData, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  return (
    <nav
      aria-label="Primary"
      className="sticky top-0 z-50 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-4">
            <Link
              href={
                userData?.role === "business"
                  ? "/business/dashboard"
                  : userData?.role === "ngo"
                    ? "/ngo/dashboard"
                    : "/"
              }
            >
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-sm">F</span>
                </div>
                <span className="text-xl font-bold tracking-tight text-pretty">Foodlink</span>
              </div>
            </Link>
            {userData && (
              <div className="hidden sm:flex items-center space-x-2 px-3 py-1 bg-muted rounded-full text-sm text-muted-foreground">
                {userData.role === "business" ? <Building2 className="h-4 w-4" /> : <Users className="h-4 w-4" />}
                <span className="capitalize font-medium">{userData.role}</span>
              </div>
            )}
          </div>

          {/* Desktop Navigation */}
          {userData ? (
            <div className="hidden md:flex items-center space-x-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src={userData.photoURL || "/placeholder.svg?height=80&width=80&query=user%20avatar"}
                        alt={userData.displayName || "User avatar"}
                      />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {userData.displayName?.charAt(0) || userData.email?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-64" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{userData.displayName}</p>
                      <p className="text-xs leading-none text-muted-foreground">{userData.email}</p>
                      {userData.organizationName && (
                        <p className="text-xs leading-none text-muted-foreground mt-1">{userData.organizationName}</p>
                      )}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      <span>Profile Settings</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sign out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="hidden md:flex items-center space-x-4">
              <Button variant="ghost" asChild>
                <Link href="/">Home</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link href="#features">Features</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link href="#about">About</Link>
              </Button>
            </div>
          )}

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              aria-controls="primary-mobile-menu"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div id="primary-mobile-menu" className="md:hidden border-t border-border/40 py-4">
            {userData ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 px-2">
                  <Avatar className="h-10 w-10">
                    <AvatarImage
                      src={userData.photoURL || "/placeholder.svg?height=80&width=80&query=user%20avatar"}
                      alt={userData.displayName || "User avatar"}
                    />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {userData.displayName?.charAt(0) || userData.email?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{userData.displayName}</p>
                    <p className="text-xs text-muted-foreground">{userData.email}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Button variant="ghost" className="w-full justify-start" asChild>
                    <Link href="/profile">
                      <User className="mr-2 h-4 w-4" />
                      Profile Settings
                    </Link>
                  </Button>
                  <Button variant="ghost" className="w-full justify-start text-destructive" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <Button variant="ghost" className="w-full justify-start" asChild>
                  <Link href="/">Home</Link>
                </Button>
                <Button variant="ghost" className="w-full justify-start" asChild>
                  <Link href="#features">Features</Link>
                </Button>
                <Button variant="ghost" className="w-full justify-start" asChild>
                  <Link href="#about">About</Link>
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}

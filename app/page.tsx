"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Users, Building2, Heart, ArrowRight, CheckCircle, TrendingUp, Globe, Shield } from "lucide-react"

export default function HomePage() {
  const { user, userData, loading, signInWithGoogle } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user && userData) {
      if (userData.role === null) {
        router.push("/role-selection")
      } else if (userData.role === "business") {
        router.push("/business/dashboard")
      } else if (userData.role === "ngo") {
        router.push("/ngo/dashboard")
      }
    }
  }, [user, userData, loading, router])

  const handleSignIn = async () => {
    try {
      await signInWithGoogle()
    } catch (error) {
      console.error("Sign in failed:", error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-background">
        <div className="absolute inset-0 grid-pattern opacity-20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center space-y-8">
            <Badge variant="secondary" className="px-4 py-2 text-sm">
              🌱 Reducing food waste, feeding communities
            </Badge>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-balance leading-tight">
              The complete platform to <span className="text-primary">connect food donors</span> with communities
            </h1>

            <p className="text-xl text-muted-foreground text-balance max-w-3xl mx-auto leading-relaxed">
              Your team's toolkit to stop food waste and start making impact. Securely connect, donate, and track the
              difference you make with Foodlink.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button onClick={handleSignIn} >
                Get Started with Google
                <ArrowRight className="h-2 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center space-y-2">
              <div className="text-3xl font-bold">1000+</div>
              <div className="text-sm text-muted-foreground">Meals donated daily</div>
              <div className="text-xs text-green-600 font-medium">↗ 300% increase</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-3xl font-bold">98%</div>
              <div className="text-sm text-muted-foreground">Faster connection time</div>
              <div className="text-xs text-green-600 font-medium">↗ 6x faster</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-3xl font-bold">500+</div>
              <div className="text-sm text-muted-foreground">Active organizations</div>
              <div className="text-xs text-green-600 font-medium">↗ Growing daily</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-3xl font-bold">24/7</div>
              <div className="text-sm text-muted-foreground">Platform availability</div>
              <div className="text-xs text-green-600 font-medium">↗ Always online</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <Badge variant="outline" className="px-4 py-2">
              ✨ Platform Features
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-balance">
              Make teamwork seamless. Tools for your team and stakeholders to share feedback and iterate faster.
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              The platform for rapid progress. Let your team focus on making impact instead of managing logistics.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <Building2 className="h-12 w-12 text-primary mb-4" />
                <CardTitle>For Businesses</CardTitle>
                <CardDescription>Restaurants, stores, and bakeries can easily list excess food</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Quick item listing with photos</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Real-time donation tracking</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Direct NGO communication</span>
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <Users className="h-12 w-12 text-primary mb-4" />
                <CardTitle>For NGOs</CardTitle>
                <CardDescription>Non-profits can browse and request food donations efficiently</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Browse available donations</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Request specific quantities</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Impact analytics dashboard</span>
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <TrendingUp className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Analytics & Impact</CardTitle>
                <CardDescription>Real-time insights show the difference you're making</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Donation tracking charts</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Community impact metrics</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Success rate monitoring</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Innovation Section */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge variant="outline" className="px-4 py-2">
                  🚀 Innovation
                </Badge>
                <h2 className="text-3xl md:text-4xl font-bold text-balance">Faster connection. More innovation.</h2>
                <p className="text-muted-foreground text-lg leading-relaxed">
                  The platform for rapid progress. Let your team focus on serving communities instead of managing
                  infrastructure with automated matching, built-in messaging, and integrated analytics.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-primary font-bold">1</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Connect organizations instantly</h3>
                    <p className="text-sm text-muted-foreground">
                      Automated matching system connects food donors with NGOs based on location, capacity, and
                      community needs.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-primary font-bold">2</span>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Streamline donation process</h3>
                    <p className="text-sm text-muted-foreground">
                      Real-time inventory management and request system ensures efficient food distribution with minimal
                      waste.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl p-8 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <Globe className="h-16 w-16 mx-auto text-primary" />
                  <h3 className="text-xl font-semibold">Global Impact Network</h3>
                  <p className="text-sm text-muted-foreground">
                    Connecting communities worldwide through sustainable food sharing
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section id="about" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <Badge variant="outline" className="px-4 py-2">
              🛡️ Trusted Platform
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-balance">A secure approach for sustainable impact</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Built with enterprise-grade security and designed for organizations that care about making a real
              difference in their communities.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center p-8">
              <Shield className="h-12 w-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-3">Secure & Reliable</h3>
              <p className="text-muted-foreground text-sm">
                Enterprise-grade security with end-to-end encryption and reliable uptime for mission-critical food
                distribution.
              </p>
            </Card>

            <Card className="text-center p-8">
              <Heart className="h-12 w-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-3">Community Focused</h3>
              <p className="text-muted-foreground text-sm">
                Designed specifically for food rescue organizations and community-serving nonprofits with intuitive
                workflows.
              </p>
            </Card>

            <Card className="text-center p-8">
              <TrendingUp className="h-12 w-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-3">Measurable Impact</h3>
              <p className="text-muted-foreground text-sm">
                Comprehensive analytics and reporting tools help you track and communicate your organization's community
                impact.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <h2 className="text-3xl md:text-4xl font-bold text-balance">Ready to make a difference in your community?</h2>
          <p className="text-muted-foreground text-lg">
            Join thousands of organizations already using Foodlink to reduce waste and serve communities.
          </p>
          <Button onClick={handleSignIn}>
            Start Making Impact Today
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </section>
    </div>
  )
}

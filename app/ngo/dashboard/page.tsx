"use client"

import { useState, useEffect } from "react"
import { collection, query, where, onSnapshot, updateDoc, doc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/contexts/auth-context"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { RequestItemDialog } from "@/components/request-item-dialog"
import { NGOAnalytics } from "@/components/ngo-analytics"
import { ChatList } from "@/components/chat-list"
import { Users, Package, TrendingUp, MessageCircle, Search, MapPin } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

interface Item {
  id: string
  businessId: string
  businessName: string
  itemName: string
  quantity: number
  imageUrl: string
  description?: string
  isApproved: boolean
  isAvailable: boolean
  createdAt: Date
  updatedAt: Date
}

interface Request {
  id: string
  ngoId: string
  ngoName: string
  itemId: string
  businessId: string
  status: "pending" | "approved" | "completed"
  requestedQuantity: number
  message?: string
  createdAt: Date
  updatedAt: Date
}

export default function NGODashboard() {
  const { userData } = useAuth()
  const [availableItems, setAvailableItems] = useState<Item[]>([])
  const [allItems, setAllItems] = useState<Item[]>([])
  const [myRequests, setMyRequests] = useState<Request[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)
  const [showRequestDialog, setShowRequestDialog] = useState(false)

  useEffect(() => {
    const itemsQuery = query(collection(db, "items"), where("isApproved", "==", true), where("isAvailable", "==", true))

    const unsubscribeItems = onSnapshot(itemsQuery, (snapshot) => {
      const itemsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      })) as Item[]

      setAvailableItems(itemsData)
      setLoading(false)
    })

    const allItemsQuery = query(collection(db, "items"))

    const unsubscribeAllItems = onSnapshot(allItemsQuery, (snapshot) => {
      const allItemsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      })) as Item[]

      setAllItems(allItemsData)
    })

    // Fetch my requests
    if (userData?.uid) {
      const requestsQuery = query(collection(db, "requests"), where("ngoId", "==", userData.uid))

      const unsubscribeRequests = onSnapshot(requestsQuery, (snapshot) => {
        const requestsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          updatedAt: doc.data().updatedAt?.toDate(),
        })) as Request[]

        setMyRequests(requestsData)
      })

      return () => {
        unsubscribeItems()
        unsubscribeAllItems()
        unsubscribeRequests()
      }
    }

    return () => {
      unsubscribeItems()
      unsubscribeAllItems()
    }
  }, [userData?.uid])

  const handleRequestItem = (item: Item) => {
    setSelectedItem(item)
    setShowRequestDialog(true)
  }

  const handleMarkReceived = async (requestId: string) => {
    try {
      await updateDoc(doc(db, "requests", requestId), {
        status: "completed",
        updatedAt: new Date(),
      })
      toast.success("Thank you for confirming the donation!")
    } catch (error) {
      console.error("Error marking item as received:", error)
      toast.error("Failed to update request status.")
    }
  }

  const filteredItems = availableItems.filter(
    (item) =>
      item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.businessName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const completedRequests = myRequests.filter((req) => req.status === "completed")
  const totalReceived = completedRequests.reduce((sum, req) => sum + req.requestedQuantity, 0)

  const stats = {
    availableItems: availableItems.length,
    myRequests: myRequests.length,
    completedRequests: completedRequests.length,
    totalReceived,
  }

  return (
    <ProtectedRoute requiredRole="ngo">
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-balance">NGO Dashboard</h1>
            <p className="text-muted-foreground">Browse available donations and manage requests</p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Available Items</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.availableItems}</div>
                <p className="text-xs text-muted-foreground">Items to request</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">My Requests</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.myRequests}</div>
                <p className="text-xs text-muted-foreground">Total requests made</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Received</CardTitle>
                <MessageCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.completedRequests}</div>
                <p className="text-xs text-muted-foreground">Items received</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Quantity</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalReceived}</div>
                <p className="text-xs text-muted-foreground">Items received</p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="browse" className="space-y-6">
            <TabsList>
              <TabsTrigger value="browse">Browse Items</TabsTrigger>
              <TabsTrigger value="requests">My Requests</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="chats">Messages</TabsTrigger>
            </TabsList>

            <TabsContent value="browse" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Available Food Items</CardTitle>
                  <CardDescription>Browse donations from local businesses</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2 mb-6">
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <label htmlFor="browse-search" className="sr-only">
                      Search items or businesses
                    </label>
                    <Input
                      id="browse-search"
                      aria-label="Search items or businesses"
                      placeholder="Search items or businesses..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="max-w-sm"
                    />
                  </div>

                  {filteredItems.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">
                        {searchTerm ? "No items match your search." : "No items available at the moment."}
                      </p>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredItems.map((item) => (
                        <Card key={item.id} className="overflow-hidden">
                          <div className="aspect-video relative">
                            <img
                              src={item.imageUrl || "/placeholder.svg?height=200&width=300&query=food"}
                              alt={item.itemName}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-2 right-2">
                              <Badge>Available</Badge>
                            </div>
                          </div>
                          <CardHeader>
                            <CardTitle className="text-lg">{item.itemName}</CardTitle>
                            <CardDescription className="flex items-center">
                              <MapPin className="h-3 w-3 mr-1" />
                              {item.businessName}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="flex justify-between items-center mb-4">
                              <span className="text-sm text-muted-foreground">Quantity: {item.quantity}</span>
                              <span className="text-xs text-muted-foreground">
                                {item.createdAt?.toLocaleDateString()}
                              </span>
                            </div>
                            {item.description && (
                              <p className="text-sm text-muted-foreground mb-4">{item.description}</p>
                            )}
                            <Button onClick={() => handleRequestItem(item)} className="w-full">
                              Request Item
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="requests" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>My Requests</CardTitle>
                  <CardDescription>Track your donation requests and received items</CardDescription>
                </CardHeader>
                <CardContent>
                  {myRequests.length === 0 ? (
                    <div className="text-center py-8">
                      <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No requests yet. Start by browsing available items!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {myRequests.map((request) => {
                        const item = allItems.find((i) => i.id === request.itemId)
                        return (
                          <div key={request.id} className="border rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h4 className="font-medium">{item?.itemName || "Unknown Item"}</h4>
                                <p className="text-sm text-muted-foreground">
                                  From:{" "}
                                  <Button variant="link" className="p-0 h-auto text-sm" asChild>
                                    <Link href={`/profile/${request.businessId || item?.businessId}`}>
                                      {item?.businessName || "Unknown Business"}
                                    </Link>
                                  </Button>
                                </p>
                              </div>
                              <Badge
                                variant={
                                  request.status === "completed"
                                    ? "default"
                                    : request.status === "approved"
                                      ? "secondary"
                                      : "outline"
                                }
                              >
                                {request.status}
                              </Badge>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-muted-foreground">
                                Requested: {request.requestedQuantity} • {request.createdAt?.toLocaleDateString()}
                              </span>
                              <div className="flex space-x-2">
                                {request.status === "approved" && (
                                  <Button size="sm" onClick={() => handleMarkReceived(request.id)}>
                                    Mark as Received
                                  </Button>
                                )}
                                <Button size="sm" variant="outline" asChild>
                                  <Link href={`/chat/${[userData?.uid, request.businessId].sort().join("_")}`}>
                                    <MessageCircle className="h-3 w-3 mr-1" />
                                    Chat
                                  </Link>
                                </Button>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Donations History</CardTitle>
                  <CardDescription>Items you have successfully received</CardDescription>
                </CardHeader>
                <CardContent>
                  {completedRequests.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No completed donations yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {completedRequests.map((request) => {
                        const item = allItems.find((i) => i.id === request.itemId)
                        return (
                          <div key={request.id} className="border rounded-lg p-4 bg-green-50 dark:bg-green-950/20">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h4 className="font-medium">{item?.itemName || "Unknown Item"}</h4>
                                <p className="text-sm text-muted-foreground">
                                  From:{" "}
                                  <Button variant="link" className="p-0 h-auto text-sm" asChild>
                                    <Link href={`/profile/${request.businessId || item?.businessId}`}>
                                      {item?.businessName || "Unknown Business"}
                                    </Link>
                                  </Button>
                                </p>
                              </div>
                              <Badge variant="default">Completed</Badge>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-muted-foreground">
                                Received: {request.requestedQuantity} • {request.updatedAt?.toLocaleDateString()}
                              </span>
                              <Button size="sm" variant="outline" asChild>
                                <Link href={`/profile/${request.businessId}`}>View Business</Link>
                              </Button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics">
              <NGOAnalytics requests={myRequests} />
            </TabsContent>

            <TabsContent value="chats">
              <ChatList userRole="ngo" />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {selectedItem && (
        <RequestItemDialog
          open={showRequestDialog}
          onOpenChange={setShowRequestDialog}
          item={selectedItem}
          ngoId={userData?.uid || ""}
          ngoName={userData?.businessName || ""}
        />
      )}
    </ProtectedRoute>
  )
}

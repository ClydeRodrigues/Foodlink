"use client"

import { useState, useEffect } from "react"
import { collection, query, where, onSnapshot, updateDoc, doc, deleteDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/contexts/auth-context"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AddItemDialog } from "@/components/add-item-dialog"
import { ItemAnalytics } from "@/components/item-analytics"
import { ChatList } from "@/components/chat-list"
import { Package, TrendingUp, MessageCircle, Plus, Trash2, Check } from "lucide-react"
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

export default function BusinessDashboard() {
  const { userData } = useAuth()
  const [items, setItems] = useState<Item[]>([])
  const [incomingRequests, setIncomingRequests] = useState<Request[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)

  useEffect(() => {
    if (!userData?.uid) return

    const q = query(collection(db, "items"), where("businessId", "==", userData.uid))

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const itemsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      })) as Item[]

      setItems(itemsData)
      setLoading(false)
    })

    const requestsQuery = query(collection(db, "requests"), where("businessId", "==", userData.uid))

    const unsubscribeRequests = onSnapshot(requestsQuery, (snapshot) => {
      const requestsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      })) as Request[]

      setIncomingRequests(requestsData)
    })

    return () => {
      unsubscribe()
      unsubscribeRequests()
    }
  }, [userData?.uid])

  const handleApproveItem = async (itemId: string) => {
    try {
      await updateDoc(doc(db, "items", itemId), {
        isApproved: true,
        updatedAt: new Date(),
      })
      toast.success("Item is now available for NGOs to request.")
    } catch (error) {
      console.error("Error approving item:", error)
      toast.error("Failed to approve item.")
    }
  }

  const handleDeleteItem = async (itemId: string) => {
    try {
      await deleteDoc(doc(db, "items", itemId))
      toast.success("Item has been removed from your listings.")
    } catch (error) {
      console.error("Error deleting item:", error)
      toast.error("Failed to delete item.")
    }
  }

  const handleApproveRequest = async (requestId: string) => {
    try {
      const request = incomingRequests.find((r) => r.id === requestId)
      if (!request) {
        toast.error("Request not found.")
        return
      }

      const item = items.find((i) => i.id === request.itemId)
      if (!item) {
        toast.error("Item not found.")
        return
      }

      if (item.quantity < request.requestedQuantity) {
        toast.error("Not enough quantity available for this request.")
        return
      }

      const newQuantity = item.quantity - request.requestedQuantity

      // Update request status
      await updateDoc(doc(db, "requests", requestId), {
        status: "approved",
        updatedAt: new Date(),
      })

      await updateDoc(doc(db, "items", request.itemId), {
        quantity: newQuantity,
        isAvailable: newQuantity > 0, // Set to false if no quantity left
        updatedAt: new Date(),
      })

      toast.success(`Request approved! ${request.requestedQuantity} items allocated. ${newQuantity} remaining.`)
    } catch (error) {
      console.error("Error approving request:", error)
      toast.error("Failed to approve request.")
    }
  }

  const stats = {
    totalItems: items.length,
    approvedItems: items.filter((item) => item.isApproved).length,
    availableItems: items.filter((item) => item.isAvailable && item.isApproved).length,
    donatedItems: incomingRequests.filter((req) => req.status === "completed").length,
  }

  const pendingRequests = incomingRequests.filter((req) => req.status === "pending").length

  return (
    <ProtectedRoute requiredRole="business">
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold">Business Dashboard</h1>
              <p className="text-muted-foreground">Manage your food donations and connect with NGOs</p>
            </div>
            <Button onClick={() => setShowAddDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>

          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Items</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalItems}</div>
                <p className="text-xs text-muted-foreground">Items listed</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.approvedItems}</div>
                <p className="text-xs text-muted-foreground">Ready for donation</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Available</CardTitle>
                <MessageCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.availableItems}</div>
                <p className="text-xs text-muted-foreground">Currently available</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Items Donated</CardTitle>
                <MessageCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.donatedItems}</div>
                <p className="text-xs text-muted-foreground">Successfully donated</p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="items" className="space-y-6">
            <TabsList>
              <TabsTrigger value="items">My Items</TabsTrigger>
              <TabsTrigger value="requests">Requests ({pendingRequests})</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="chats">Messages</TabsTrigger>
            </TabsList>

            <TabsContent value="items" className="space-y-6">
              {items.length === 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle>No Items Yet</CardTitle>
                    <CardDescription>Start by adding your first food item to help your community.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={() => setShowAddDialog(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Item
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.map((item) => (
                    <Card key={item.id} className="overflow-hidden">
                      <div className="aspect-video relative">
                        <img
                          src={item.imageUrl || "/placeholder.svg?height=200&width=300&query=food"}
                          alt={item.itemName}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 right-2">
                          <Badge variant={item.isApproved ? "default" : "secondary"}>
                            {item.isApproved ? "Approved" : "Pending"}
                          </Badge>
                        </div>
                      </div>
                      <CardHeader>
                        <CardTitle className="text-lg">{item.itemName}</CardTitle>
                        <CardDescription>Quantity: {item.quantity}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {item.description && <p className="text-sm text-muted-foreground mb-4">{item.description}</p>}
                        <div className="flex justify-between items-center">
                          <div className="flex space-x-2">
                            {!item.isApproved && (
                              <Button size="sm" onClick={() => handleApproveItem(item.id)} className="h-8">
                                <Check className="h-3 w-3 mr-1" />
                                Approve
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeleteItem(item.id)}
                              className="h-8"
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Delete
                            </Button>
                          </div>
                          <Badge variant={item.isAvailable ? "default" : "secondary"}>
                            {item.isAvailable ? "Available" : "Taken"}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="requests" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Incoming Requests</CardTitle>
                  <CardDescription>Manage requests from NGOs for your food items</CardDescription>
                </CardHeader>
                <CardContent>
                  {incomingRequests.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No requests yet. NGOs will see your approved items!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {incomingRequests.map((request) => {
                        const item = items.find((i) => i.id === request.itemId)
                        return (
                          <div key={request.id} className="border rounded-lg p-4">
                            <div className="flex justify-between items-start mb-4">
                              <div className="flex-1">
                                <div className="flex items-center space-x-3 mb-2">
                                  <h4 className="font-medium">{item?.itemName || "Unknown Item"}</h4>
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
                                <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-2">
                                  <span>
                                    From:{" "}
                                    <Button variant="link" className="p-0 h-auto text-sm" asChild>
                                      <Link href={`/profile/${request.ngoId}`}>{request.ngoName}</Link>
                                    </Button>
                                  </span>
                                  <span>Requested: {request.requestedQuantity}</span>
                                  <span>{request.createdAt?.toLocaleDateString()}</span>
                                </div>
                                {request.message && (
                                  <p className="text-sm bg-muted p-2 rounded mt-2">{request.message}</p>
                                )}
                              </div>
                              <div className="flex space-x-2">
                                {request.status === "pending" && (
                                  <Button size="sm" onClick={() => handleApproveRequest(request.id)}>
                                    <Check className="h-3 w-3 mr-1" />
                                    Approve
                                  </Button>
                                )}
                                <Button size="sm" variant="outline" asChild>
                                  <Link href={`/chat/${[userData?.uid, request.ngoId].sort().join("_")}`}>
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
            </TabsContent>

            <TabsContent value="analytics">
              <ItemAnalytics items={items} requests={incomingRequests} />
            </TabsContent>

            <TabsContent value="chats">
              <ChatList userRole="business" />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <AddItemDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        businessId={userData?.uid || ""}
        businessName={userData?.businessName || ""}
      />
    </ProtectedRoute>
  )
}

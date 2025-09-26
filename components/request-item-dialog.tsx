"use client"

import type React from "react"

import { useState } from "react"
import { collection, addDoc, doc, getDoc, setDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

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

interface RequestItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: Item
  ngoId: string
  ngoName: string
}

export function RequestItemDialog({ open, onOpenChange, item, ngoId, ngoName }: RequestItemDialogProps) {
  const [loading, setLoading] = useState(false)
  const [requestedQuantity, setRequestedQuantity] = useState("1")
  const [message, setMessage] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const quantity = Number.parseInt(requestedQuantity)
    if (!quantity || quantity <= 0 || quantity > item.quantity) {
      toast.error(`Please enter a valid quantity between 1 and ${item.quantity}.`)
      return
    }

    setLoading(true)
    try {
      // Create request
      await addDoc(collection(db, "requests"), {
        ngoId,
        ngoName,
        itemId: item.id,
        businessId: item.businessId,
        status: "pending",
        requestedQuantity: quantity,
        message: message.trim(),
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      // Create or update chat
      const chatId = [ngoId, item.businessId].sort().join("_")
      const chatRef = doc(db, "chats", chatId)
      const chatDoc = await getDoc(chatRef)

      const initialMessage = `Hi! I'm interested in requesting ${quantity} ${item.itemName}${
        message.trim() ? `. ${message.trim()}` : "."
      }`

      if (!chatDoc.exists()) {
        // Create new chat
        await setDoc(chatRef, {
          participants: [ngoId, item.businessId],
          participantNames: [ngoName, item.businessName],
          lastMessage: initialMessage,
          lastMessageTime: new Date(),
          createdAt: new Date(),
        })

        // Add initial message
        await addDoc(collection(db, "chats", chatId, "messages"), {
          senderId: ngoId,
          senderName: ngoName,
          message: initialMessage,
          timestamp: new Date(),
          read: false,
        })
      } else {
        // Add message to existing chat
        await addDoc(collection(db, "chats", chatId, "messages"), {
          senderId: ngoId,
          senderName: ngoName,
          message: initialMessage,
          timestamp: new Date(),
          read: false,
        })

        // Update chat's last message
        await setDoc(
          chatRef,
          {
            lastMessage: initialMessage,
            lastMessageTime: new Date(),
          },
          { merge: true },
        )
      }

      toast.success("Your request has been sent and a chat has been started!")

      setRequestedQuantity("1")
      setMessage("")
      onOpenChange(false)
    } catch (error) {
      console.error("Error creating request:", error)
      toast.error("Failed to send request. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Request Item</DialogTitle>
          <DialogDescription>Send a request to {item.businessName} for this item.</DialogDescription>
        </DialogHeader>

        <div className="mb-4">
          <div className="flex items-center space-x-4">
            <img
              src={item.imageUrl || "/placeholder.svg?height=60&width=60&query=food"}
              alt={item.itemName}
              className="w-15 h-15 object-cover rounded"
            />
            <div>
              <h4 className="font-medium">{item.itemName}</h4>
              <p className="text-sm text-muted-foreground">Available: {item.quantity}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="quantity">Requested Quantity *</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max={item.quantity}
              value={requestedQuantity}
              onChange={(e) => setRequestedQuantity(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message (Optional)</Label>
            <Textarea
              id="message"
              placeholder="Add a message to the business..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Send Request & Start Chat
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

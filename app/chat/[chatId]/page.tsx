"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { collection, query, orderBy, onSnapshot, addDoc, doc, getDoc, updateDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/contexts/auth-context"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ArrowLeft, Send, Loader2 } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { Navbar } from "@/components/navbar"

interface Message {
  id: string
  senderId: string
  senderName: string
  message: string
  timestamp: Date
  read: boolean
}

interface Chat {
  id: string
  participants: string[]
  participantNames: string[]
  lastMessage: string
  lastMessageTime: Date
  createdAt: Date
}

export default function ChatPage() {
  const params = useParams()
  const router = useRouter()
  const { userData } = useAuth()
  const [chat, setChat] = useState<Chat | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const chatId = params.chatId as string

  useEffect(() => {
    if (!userData?.uid || !chatId) return

    // Fetch chat details
    const fetchChat = async () => {
      try {
        const chatDoc = await getDoc(doc(db, "chats", chatId))
        if (chatDoc.exists()) {
          const chatData = {
            id: chatDoc.id,
            ...chatDoc.data(),
            lastMessageTime: chatDoc.data().lastMessageTime?.toDate(),
            createdAt: chatDoc.data().createdAt?.toDate(),
          } as Chat

          // Check if user is participant
          if (!chatData.participants.includes(userData.uid)) {
            toast.error("You don't have access to this chat.")
            router.push(userData.role === "business" ? "/business/dashboard" : "/ngo/dashboard")
            return
          }

          setChat(chatData)
        } else {
          toast.error("This chat doesn't exist.")
          router.push(userData.role === "business" ? "/business/dashboard" : "/ngo/dashboard")
          return
        }
      } catch (error) {
        console.error("Error fetching chat:", error)
        toast.error("Failed to load chat.")
      }
    }

    fetchChat()

    // Listen to messages
    const messagesQuery = query(collection(db, "chats", chatId, "messages"), orderBy("timestamp", "asc"))

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      const messagesData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate(),
      })) as Message[]

      setMessages(messagesData)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [userData?.uid, chatId, router])

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newMessage.trim() || !userData || !chat) return

    setSending(true)
    try {
      // Add message to subcollection
      await addDoc(collection(db, "chats", chatId, "messages"), {
        senderId: userData.uid,
        senderName: userData.displayName || userData.businessName || "Unknown User",
        message: newMessage.trim(),
        timestamp: new Date(),
        read: false,
      })

      // Update chat's last message
      await updateDoc(doc(db, "chats", chatId), {
        lastMessage: newMessage.trim(),
        lastMessageTime: new Date(),
      })

      setNewMessage("")
    } catch (error) {
      console.error("Error sending message:", error)
      toast.error("Failed to send message.")
    } finally {
      setSending(false)
    }
  }

  if (loading) {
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

  if (!chat) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-background">
          <Navbar />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">Chat not found.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  const otherParticipantIndex = chat.participants.findIndex((p) => p !== userData?.uid)
  const otherParticipantName = chat.participantNames[otherParticipantIndex] || "Unknown User"

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Button variant="ghost" asChild className="mb-4">
              <Link href={userData?.role === "business" ? "/business/dashboard" : "/ngo/dashboard"}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Link>
            </Button>
          </div>

          <Card className="flex flex-col" style={{ height: "calc(100vh - 200px)" }}>
            <CardHeader className="border-b flex-shrink-0">
              <CardTitle className="flex items-center space-x-3">
                <Avatar>
                  <AvatarFallback>{otherParticipantName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium">{otherParticipantName}</h3>
                  <p className="text-sm text-muted-foreground">{userData?.role === "business" ? "NGO" : "Business"}</p>
                </div>
              </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col p-0 min-h-0">
              <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                {messages.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.senderId === userData?.uid ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.senderId === userData?.uid
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        <p className="text-sm">{message.message}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {message.timestamp?.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="border-t p-4 flex-shrink-0">
                <form onSubmit={handleSendMessage} className="flex space-x-2">
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                    disabled={sending}
                    className="flex-1"
                  />
                  <Button type="submit" disabled={sending || !newMessage.trim()}>
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  )
}

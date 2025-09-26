"use client"

import { useState, useEffect } from "react"
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore"
import { db } from "@/lib/firebase"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Clock } from "lucide-react"
import Link from "next/link"

interface Chat {
  id: string
  participants: string[]
  participantNames: string[]
  lastMessage: string
  lastMessageTime: Date
  createdAt: Date
}

interface ChatListProps {
  userRole: "business" | "ngo"
}

export function ChatList({ userRole }: ChatListProps) {
  const { userData } = useAuth()
  const [chats, setChats] = useState<Chat[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userData?.uid) return

    const q = query(
      collection(db, "chats"),
      where("participants", "array-contains", userData.uid),
      orderBy("lastMessageTime", "desc"),
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        lastMessageTime: doc.data().lastMessageTime?.toDate(),
        createdAt: doc.data().createdAt?.toDate(),
      })) as Chat[]

      setChats(chatsData)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [userData?.uid])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Messages</CardTitle>
          <CardDescription>Loading your conversations...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (chats.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Messages Yet</CardTitle>
          <CardDescription>
            {userRole === "business"
              ? "NGOs will be able to message you about your food donations."
              : "Start conversations with businesses about their available food items."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <MessageCircle className="h-12 w-12 text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Messages</CardTitle>
          <CardDescription>Your recent conversations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {chats.map((chat) => {
            const otherParticipantIndex = chat.participants.findIndex((p) => p !== userData?.uid)
            const otherParticipantName = chat.participantNames[otherParticipantIndex] || "Unknown User"

            // Check if message is recent (within last hour)
            const isRecent = chat.lastMessageTime && new Date().getTime() - chat.lastMessageTime.getTime() < 3600000

            return (
              <div
                key={chat.id}
                className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <Avatar>
                  <AvatarFallback>{otherParticipantName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <p className="font-medium truncate">{otherParticipantName}</p>
                    {isRecent && (
                      <Badge variant="secondary" className="text-xs">
                        New
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{chat.lastMessage}</p>
                  <div className="flex items-center text-xs text-muted-foreground mt-1">
                    <Clock className="h-3 w-3 mr-1" />
                    {chat.lastMessageTime?.toLocaleDateString()} at{" "}
                    {chat.lastMessageTime?.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
                <Button asChild size="sm">
                  <Link href={`/chat/${chat.id}`}>Open Chat</Link>
                </Button>
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}

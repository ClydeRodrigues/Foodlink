"use client"

import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {  ResponsiveContainer,  YAxis } from "recharts"

import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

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
  itemId: string
  userId: string
  businessId: string
  requestedQuantity: number
  status: "pending" | "approved" | "completed" | "rejected"
  createdAt: Date
  updatedAt: Date
}

interface ItemAnalyticsProps {
  items: Item[]
  requests?: Request[]
}

const chartConfig = {
              items: {
                label: "Items Added",
                color: "var(--chart-1)",
              },
              quantity: {
                label: "Total Quantity",
                color: "var(--chart-2)",
              },
              donated: {
                label: "Items Donated",
                color: "var(--chart-2)",
              },
} satisfies ChartConfig

export function ItemAnalytics({ items, requests = [] }: ItemAnalyticsProps) {
  const chartData = useMemo(() => {
    // Group items by date for the last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - i))
      return date.toISOString().split("T")[0]
    })

    return last7Days.map((date) => {
      const dayItems = items.filter((item) => item.createdAt && item.createdAt.toISOString().split("T")[0] === date)
      const dayRequests = requests.filter(
        (req) => req.status === "completed" && req.updatedAt && req.updatedAt.toISOString().split("T")[0] === date,
      )

      return {
        date: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
        items: dayItems.length,
        quantity: dayItems.reduce((sum, item) => sum + item.quantity, 0),
        approved: dayItems.filter((item) => item.isApproved).length,
        donated: dayRequests.length,
      }
    })
  }, [items, requests])

  const completedRequests = requests.filter((req) => req.status === "completed")
  const totalDonated = completedRequests.length
  const totalQuantityDonated = completedRequests.reduce((sum, req) => sum + req.requestedQuantity, 0)

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Items Donated</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDonated}</div>
            <p className="text-xs text-muted-foreground">Successfully donated items</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Quantity Donated</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalQuantityDonated}</div>
            <p className="text-xs text-muted-foreground">Total quantity donated</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Approval Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {items.length > 0 ? Math.round((items.filter((item) => item.isApproved).length / items.length) * 100) : 0}
              %
            </div>
            <p className="text-xs text-muted-foreground">Items approved for donation</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Activity</CardTitle>
          <CardDescription>Your donation activity over the last 7 days</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={chartConfig}
            // className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} accessibilityLayer>
              
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value.slice(0, 3)} />
                {/* <YAxis /> */}
                <defs>
              <linearGradient id="fillDesktop" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-desktop)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-desktop)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillMobile" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-mobile)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-mobile)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="natural"
                  dataKey="items"
    fill="url(#fillMobile)"
              fillOpacity={0.4}
              stroke="var(--color-mobile)"
              stackId="a"
                />
                <Area
                  type="natural"
                  dataKey="donated"
        fill="url(#fillDesktop)"
              fillOpacity={0.4}
              stroke="var(--color-desktop)"
              stackId="a"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}

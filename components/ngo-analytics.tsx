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

interface NGOAnalyticsProps {
  requests: Request[]
}

const chartConfig = {
                requests: {
                label: "Requests Made",
                color: "var(--chart-1)",
              },
              received: {
                label: "Items Received",
                color: "var(--chart-2)",
              },

} satisfies ChartConfig

export function NGOAnalytics({ requests }: NGOAnalyticsProps) {
  const chartData = useMemo(() => {
    // Group requests by date for the last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - i))
      return date.toISOString().split("T")[0]
    })

    return last7Days.map((date) => {
      const dayRequests = requests.filter(
        (request) => request.createdAt && request.createdAt.toISOString().split("T")[0] === date,
      )

      const completedRequests = dayRequests.filter((request) => request.status === "completed")

      return {
        date: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
        requests: dayRequests.length,
        received: completedRequests.length,
        quantity: completedRequests.reduce((sum, request) => sum + request.requestedQuantity, 0),
      }
    })
  }, [requests])

  const completedRequests = requests.filter((request) => request.status === "completed")
  const totalReceived = completedRequests.length
  const totalQuantity = completedRequests.reduce((sum, request) => sum + request.requestedQuantity, 0)
  const successRate = requests.length > 0 ? Math.round((completedRequests.length / requests.length) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Items Received</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReceived}</div>
            <p className="text-xs text-muted-foreground">Successfully received items</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Quantity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalQuantity}</div>
            <p className="text-xs text-muted-foreground">Items received in total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{successRate}%</div>
            <p className="text-xs text-muted-foreground">Requests successfully fulfilled</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Activity</CardTitle>
          <CardDescription>Your request and received activity over the last 7 days</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={chartConfig}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}  accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" 
                              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value.slice(0, 3)}/>
                {/* <YAxis /> */}
                <ChartTooltip content={<ChartTooltipContent />} />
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
        <Area
          type="natural"
          dataKey="requests"
          fill="url(#fillMobile)"
          fillOpacity={0.4}
          stroke="var(--color-mobile)"
          stackId="a"
        />
        <Area
          type="natural"
          dataKey="received"
          fill="url(#fillMobile)"
          fillOpacity={0.4}
          stroke="var(--color-mobile)"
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

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye } from "lucide-react"
import Link from "next/link"

interface RecentOrder {
  orderId: number
  customerName: string
  totalAmount: number
  status: string
  createdAt: string
  itemCount: number
}

interface RecentOrdersTableProps {
  orders: RecentOrder[]
}

const statusColors = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
}

export function RecentOrdersTable({ orders }: RecentOrdersTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Orders</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.orderId} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-4">
                <div>
                  <p className="font-medium">Order #{order.orderId}</p>
                  <p className="text-sm text-muted-foreground">{order.customerName}</p>
                </div>
                <Badge variant="secondary" className={statusColors[order.status as keyof typeof statusColors]}>
                  {order.status}
                </Badge>
              </div>
              <div className="text-right">
                <p className="font-medium">${order.totalAmount.toFixed(2)}</p>
                <p className="text-sm text-muted-foreground">
                  {order.itemCount} item{order.itemCount !== 1 ? "s" : ""}
                </p>
              </div>
              <Link href={`/admin/orders/${order.orderId}`}>
                <Button variant="outline" size="sm">
                  <Eye className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <Link href="/admin/orders">
            <Button variant="outline" className="w-full bg-transparent">
              View All Orders
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}

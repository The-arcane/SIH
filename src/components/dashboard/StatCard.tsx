import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type StatCardProps = {
  title: string
  value: string
  icon: LucideIcon
  variant?: "default" | "warning" | "success" | "muted"
}

export function StatCard({ title, value, icon: Icon, variant = "default" }: StatCardProps) {
    const variantClasses = {
        default: "text-primary",
        warning: "text-chart-4",
        success: "text-accent",
        muted: "text-muted-foreground",
    };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={cn("h-4 w-4", variantClasses[variant])} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  )
}

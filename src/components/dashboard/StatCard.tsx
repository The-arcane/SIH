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
        warning: "text-yellow-500",
        success: "text-green-500",
        muted: "text-slate-500",
    };

  return (
    <Card className="transition-all hover:shadow-2xl hover:-translate-y-1">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={cn("h-6 w-6", variantClasses[variant])} />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value}</div>
      </CardContent>
    </Card>
  )
}

"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltipContent,
} from "@/components/ui/chart"

const chartConfig = {
  documents: {
    label: "Documents",
  },
  HR: {
    label: "HR",
    color: "hsl(var(--chart-1))",
  },
  Legal: {
    label: "Legal",
    color: "hsl(var(--chart-2))",
  },
  Safety: {
    label: "Safety",
    color: "hsl(var(--chart-3))",
  },
  IT: {
    label: "IT",
    color: "hsl(var(--chart-4))",
  },
  Finance: {
    label: "Finance",
    color: "hsl(var(--chart-5))",
  },
  Operations: {
    label: "Operations",
    color: "hsl(var(--chart-1))",
  },
  Marketing: {
    label: "Marketing",
    color: "hsl(var(--chart-2))",
  },
  Sales: {
    label: "Sales",
    color: "hsl(var(--chart-3))",
  },
  Other: {
    label: "Other",
    color: "hsl(var(--muted))",
  },
} satisfies ChartConfig

type DepartmentChartProps = {
    data: { name: string; documents: number }[];
}

export function DepartmentChart({ data }: DepartmentChartProps) {
  if (!data || data.length === 0) {
    return <div className="flex h-[250px] w-full items-center justify-center text-sm text-muted-foreground">No data to display.</div>
  }
  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
        <ResponsiveContainer>
            <BarChart data={data} layout="vertical" margin={{left: 10, right: 30}}>
                <CartesianGrid horizontal={false} />
                <YAxis
                    dataKey="name"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12 }}
                    width={80}
                />
                <XAxis dataKey="documents" type="number" hide />
                <Tooltip
                    cursor={{ fill: 'hsl(var(--muted))' }}
                    content={<ChartTooltipContent />}
                />
                <Bar dataKey="documents" layout="vertical" radius={4}>
                    {data.map((entry, index) => (
                         <rect key={`cell-${index}`} fill={chartConfig[entry.name as keyof typeof chartConfig]?.color || "hsl(var(--muted))"} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    </ChartContainer>
  )
}

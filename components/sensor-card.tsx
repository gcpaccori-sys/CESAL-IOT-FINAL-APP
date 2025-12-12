"use client"

import { useAuth } from "../hooks/use-auth"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown } from "lucide-react"
import { SensorCardVariants } from "./sensor-card-variants"
import type { LucideIcon } from "lucide-react"

interface SensorCardProps {
  title: string
  value: number
  unit: string
  icon: LucideIcon
  min?: number
  max?: number
  avg?: number
  status?: "normal" | "warning" | "critical" | "offline"
  trend?: "up" | "down" | "stable"
  className?: string
  variant?: "default" | "gauge" | "minimal" | "animated" | "gradient"
  lastUpdate?: string
  subtitle?: string
}

export function SensorCard({
  title,
  value,
  unit,
  icon: Icon,
  min,
  max,
  avg,
  status = "normal",
  trend = "stable",
  className = "",
  variant = "default",
  lastUpdate,
  subtitle,
}: SensorCardProps) {
  const { hasPermission } = useAuth()

  const getStatusColor = () => {
    switch (status) {
      case "warning":
        return "bg-yellow-50 text-yellow-900 border-yellow-200"
      case "critical":
        return "bg-red-50 text-red-900 border-red-200"
      case "offline":
        return "bg-gray-50 text-gray-900 border-gray-200"
      default:
        return "bg-green-50 text-green-900 border-green-200"
    }
  }

  const getStatusBadge = () => {
    switch (status) {
      case "warning":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Alerta</Badge>
      case "critical":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Crítico</Badge>
      case "offline":
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Sin datos</Badge>
      default:
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Normal</Badge>
    }
  }

  const getTrendIcon = () => {
    switch (trend) {
      case "up":
        return <TrendingUp className="w-4 h-4 text-green-600" />
      case "down":
        return <TrendingDown className="w-4 h-4 text-red-600" />
      default:
        return <div className="w-4 h-4" />
    }
  }

  return (
    <SensorCardVariants
      {...{ title, value, unit, icon: Icon, min, max, avg, status, trend, className, variant, lastUpdate, subtitle }}
    />
  )
}

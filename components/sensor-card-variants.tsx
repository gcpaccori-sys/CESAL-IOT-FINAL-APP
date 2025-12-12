"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"
import { TrendingUp, TrendingDown, Settings, GaugeIcon } from "lucide-react"
import type { LucideIcon } from "lucide-react"

interface SensorCardVariantsProps {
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
  onVariantChange?: (variant: string) => void
}

export function SensorCardVariants({
  title,
  value,
  unit,
  icon: Icon,
  min = 0,
  max = 100,
  avg,
  status = "normal",
  trend = "stable",
  className = "",
  variant = "default",
  onVariantChange,
}: SensorCardVariantsProps) {
  const [currentVariant, setCurrentVariant] = useState(variant)

  const getStatusColor = () => {
    switch (status) {
      case "warning":
        return "border-yellow-200 bg-yellow-50"
      case "critical":
        return "border-red-200 bg-red-50"
      case "offline":
        return "border-gray-200 bg-gray-50"
      default:
        return "border-green-200 bg-green-50"
    }
  }

  const getStatusBadge = () => {
    switch (status) {
      case "warning":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 text-xs">Alerta</Badge>
      case "critical":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100 text-xs">Crítico</Badge>
      case "offline":
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100 text-xs">Sin datos</Badge>
      default:
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 text-xs">Normal</Badge>
    }
  }

  const getTrendIcon = () => {
    switch (trend) {
      case "up":
        return <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
      case "down":
        return <TrendingDown className="w-3 h-3 sm:w-4 sm:h-4 text-red-600" />
      default:
        return <div className="w-3 h-3 sm:w-4 sm:h-4" />
    }
  }

  const numericValue = typeof value === "number" ? value : Number.parseFloat(value?.toString() || "0")
  const percentage = min !== max ? ((numericValue - min) / (max - min)) * 100 : 50

  const handleVariantChange = (newVariant: string) => {
    setCurrentVariant(newVariant)
    onVariantChange?.(newVariant)
  }

  // Componente Gauge SVG - Responsive
  const GaugeComponent = ({
    value,
    min,
    max,
    size = 120,
  }: { value: number; min: number; max: number; size?: number }) => {
    // Hacer el gauge responsivo
    const responsiveSize = typeof window !== "undefined" && window.innerWidth < 640 ? 100 : size
    const numValue = typeof value === "number" ? value : Number.parseFloat(value?.toString() || "0")
    const gaugePercentage = min !== max ? ((numValue - min) / (max - min)) * 100 : 50
    const angle = (gaugePercentage / 100) * 180 - 90
    const radius = responsiveSize / 2 - 10
    const centerX = responsiveSize / 2
    const centerY = responsiveSize / 2

    return (
      <div className="relative w-full flex justify-center">
        <svg width={responsiveSize} height={responsiveSize * 0.7} className="overflow-visible max-w-full h-auto">
          {/* Background arc */}
          <path
            d={`M 10 ${centerY} A ${radius} ${radius} 0 0 1 ${responsiveSize - 10} ${centerY}`}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Value arc */}
          <path
            d={`M 10 ${centerY} A ${radius} ${radius} 0 0 1 ${responsiveSize - 10} ${centerY}`}
            fill="none"
            stroke={
              status === "critical"
                ? "#ef4444"
                : status === "warning"
                  ? "#f59e0b"
                  : status === "offline"
                    ? "#6b7280"
                    : "#10b981"
            }
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(gaugePercentage / 100) * Math.PI * radius} ${Math.PI * radius}`}
            className="transition-all duration-1000 ease-out"
          />
          {/* Needle */}
          <line
            x1={centerX}
            y1={centerY}
            x2={centerX + Math.cos((angle * Math.PI) / 180) * (radius - 20)}
            y2={centerY + Math.sin((angle * Math.PI) / 180) * (radius - 20)}
            stroke="#374151"
            strokeWidth="3"
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
          {/* Center dot */}
          <circle cx={centerX} cy={centerY} r="4" fill="#374151" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pt-4">
          <div className="text-center">
            <div className="text-lg sm:text-2xl font-bold">{numValue.toFixed(1)}</div>
            <div className="text-xs sm:text-sm text-gray-600">{unit}</div>
          </div>
        </div>
      </div>
    )
  }

  const renderVariant = () => {
    switch (currentVariant) {
      case "gauge":
        return (
          <Card
            className={`${className} ${getStatusColor()} border-2 hover:shadow-lg transition-all duration-200 relative group`}
          >
            <CardHeader className="pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
              <div className="flex items-center justify-between gap-1 sm:gap-2">
                <div className="flex items-center gap-1 sm:gap-2 min-w-0 flex-1">
                  <div className="p-1 sm:p-2 bg-white/70 rounded-lg flex-shrink-0">
                    <Icon className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                  <CardTitle className="text-xs sm:text-sm font-medium truncate">{title}</CardTitle>
                </div>
                <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                  {getStatusBadge()}
                  <Select value={currentVariant} onValueChange={handleVariantChange}>
                    <SelectTrigger className="w-16 sm:w-20 h-5 sm:h-6 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                      <GaugeIcon className="w-2 h-2 sm:w-3 sm:h-3" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Clásico</SelectItem>
                      <SelectItem value="gauge">Gauge</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                      <SelectItem value="animated">Animado</SelectItem>
                      <SelectItem value="gradient">Gradiente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-2 px-3 sm:px-6 pb-3 sm:pb-6">
              <GaugeComponent value={numericValue} min={min} max={max} size={window.innerWidth < 640 ? 100 : 120} />
              {avg !== undefined && (
                <div className="text-xs text-gray-600 text-center">
                  Promedio: {avg.toFixed(1)} {unit}
                </div>
              )}
            </CardContent>
          </Card>
        )

      case "minimal":
        return (
          <Card
            className={`${className} border-l-4 ${status === "critical" ? "border-l-red-500" : status === "warning" ? "border-l-yellow-500" : status === "offline" ? "border-l-gray-500" : "border-l-green-500"} bg-white hover:shadow-md transition-all duration-200 relative group`}
          >
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center justify-between gap-1 sm:gap-3">
                <div className="flex items-center gap-1 sm:gap-3 min-w-0 flex-1">
                  <Icon
                    className={`w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 ${status === "critical" ? "text-red-500" : status === "warning" ? "text-yellow-500" : status === "offline" ? "text-gray-500" : "text-green-500"}`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-gray-600 uppercase tracking-wide truncate">{title}</div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-lg sm:text-2xl font-bold">{numericValue.toFixed(1)}</span>
                      <span className="text-xs sm:text-sm text-gray-600">{unit}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  {getTrendIcon()}
                  <Select value={currentVariant} onValueChange={handleVariantChange}>
                    <SelectTrigger className="w-16 sm:w-20 h-5 sm:h-6 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                      <Settings className="w-2 h-2 sm:w-3 sm:h-3" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Clásico</SelectItem>
                      <SelectItem value="gauge">Gauge</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                      <SelectItem value="animated">Animado</SelectItem>
                      <SelectItem value="gradient">Gradiente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        )

      case "animated":
        return (
          <Card
            className={`${className} ${getStatusColor()} border-2 hover:shadow-xl transition-all duration-300 relative group overflow-hidden`}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            <CardHeader className="pb-2 relative z-10 px-3 sm:px-6 pt-3 sm:pt-6">
              <div className="flex items-center justify-between gap-1 sm:gap-2">
                <div className="flex items-center gap-1 sm:gap-2 min-w-0 flex-1">
                  <div className="p-1 sm:p-2 bg-white/70 rounded-lg animate-pulse flex-shrink-0">
                    <Icon className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                  <CardTitle className="text-xs sm:text-sm font-medium truncate">{title}</CardTitle>
                </div>
                <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                  {getStatusBadge()}
                  <Select value={currentVariant} onValueChange={handleVariantChange}>
                    <SelectTrigger className="w-16 sm:w-20 h-5 sm:h-6 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                      <Settings className="w-2 h-2 sm:w-3 sm:h-3" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Clásico</SelectItem>
                      <SelectItem value="gauge">Gauge</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                      <SelectItem value="animated">Animado</SelectItem>
                      <SelectItem value="gradient">Gradiente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 relative z-10 px-3 sm:px-6 pb-3 sm:pb-6">
              <div className="flex items-center justify-between gap-1 sm:gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-xl sm:text-3xl font-bold animate-pulse">{numericValue.toFixed(1)}</span>
                  <span className="text-xs sm:text-sm text-gray-600">{unit}</span>
                </div>
                <div className="animate-bounce">{getTrendIcon()}</div>
              </div>
              <div className="space-y-2">
                <Progress value={percentage} className="h-1.5 sm:h-2 animate-pulse" />
                {avg !== undefined && (
                  <div className="grid grid-cols-3 gap-1 sm:gap-2 text-xs">
                    <div className="text-center">
                      <div className="font-medium">Min</div>
                      <div className="text-gray-600">{min.toFixed(1)}</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">Prom</div>
                      <div className="text-gray-600">{avg.toFixed(1)}</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">Max</div>
                      <div className="text-gray-600">{max.toFixed(1)}</div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )

      case "gradient":
        return (
          <Card
            className={`${className} bg-gradient-to-br ${status === "critical" ? "from-red-50 via-red-100 to-red-200" : status === "warning" ? "from-yellow-50 via-yellow-100 to-yellow-200" : status === "offline" ? "from-gray-50 via-gray-100 to-gray-200" : "from-green-50 via-green-100 to-green-200"} border-0 shadow-lg hover:shadow-xl transition-all duration-300 relative group`}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent rounded-lg"></div>
            <CardHeader className="pb-2 relative z-10 px-3 sm:px-6 pt-3 sm:pt-6">
              <div className="flex items-center justify-between gap-1 sm:gap-2">
                <div className="flex items-center gap-1 sm:gap-2 min-w-0 flex-1">
                  <div
                    className={`p-1 sm:p-2 rounded-full ${status === "critical" ? "bg-red-500" : status === "warning" ? "bg-yellow-500" : status === "offline" ? "bg-gray-500" : "bg-green-500"} shadow-lg flex-shrink-0`}
                  >
                    <Icon className="w-3 h-3 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <CardTitle className="text-xs sm:text-sm font-medium text-gray-800 truncate">{title}</CardTitle>
                </div>
                <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                  {getStatusBadge()}
                  <Select value={currentVariant} onValueChange={handleVariantChange}>
                    <SelectTrigger className="w-16 sm:w-20 h-5 sm:h-6 text-xs opacity-0 group-hover:opacity-100 transition-opacity bg-white/50">
                      <Settings className="w-2 h-2 sm:w-3 sm:h-3" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Clásico</SelectItem>
                      <SelectItem value="gauge">Gauge</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                      <SelectItem value="animated">Animado</SelectItem>
                      <SelectItem value="gradient">Gradiente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 sm:space-y-4 relative z-10 px-3 sm:px-6 pb-3 sm:pb-6">
              <div className="flex items-center justify-between gap-1 sm:gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl sm:text-4xl font-bold text-gray-800">{numericValue.toFixed(1)}</span>
                  <span className="text-sm sm:text-lg text-gray-600">{unit}</span>
                </div>
                {getTrendIcon()}
              </div>
              <div className="space-y-3">
                <div className="relative">
                  <div className="h-2 sm:h-3 bg-white/50 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ease-out ${status === "critical" ? "bg-red-500" : status === "warning" ? "bg-yellow-500" : status === "offline" ? "bg-gray-500" : "bg-green-500"}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
                {avg !== undefined && (
                  <div className="grid grid-cols-3 gap-1 sm:gap-2 text-xs">
                    <div className="text-center bg-white/30 rounded-lg p-1 sm:p-2">
                      <div className="font-medium text-gray-700">Min</div>
                      <div className="text-gray-600">{min.toFixed(1)}</div>
                    </div>
                    <div className="text-center bg-white/30 rounded-lg p-1 sm:p-2">
                      <div className="font-medium text-gray-700">Prom</div>
                      <div className="text-gray-600">{avg.toFixed(1)}</div>
                    </div>
                    <div className="text-center bg-white/30 rounded-lg p-1 sm:p-2">
                      <div className="font-medium text-gray-700">Max</div>
                      <div className="text-gray-600">{max.toFixed(1)}</div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )

      default: // "default"
        return (
          <Card
            className={`${className} ${getStatusColor()} border-2 hover:shadow-lg transition-all duration-200 relative group`}
          >
            <CardHeader className="pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
              <div className="flex items-center justify-between gap-1 sm:gap-2">
                <div className="flex items-center gap-1 sm:gap-2 min-w-0 flex-1">
                  <div className="p-1 sm:p-2 bg-white/70 rounded-lg flex-shrink-0">
                    <Icon className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                  <CardTitle className="text-xs sm:text-sm font-medium truncate">{title}</CardTitle>
                </div>
                <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                  {getStatusBadge()}
                  <Select value={currentVariant} onValueChange={handleVariantChange}>
                    <SelectTrigger className="w-16 sm:w-20 h-5 sm:h-6 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                      <Settings className="w-2 h-2 sm:w-3 sm:h-3" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Clásico</SelectItem>
                      <SelectItem value="gauge">Gauge</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                      <SelectItem value="animated">Animado</SelectItem>
                      <SelectItem value="gradient">Gradiente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 px-3 sm:px-6 pb-3 sm:pb-6">
              <div className="flex items-center justify-between gap-1 sm:gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-lg sm:text-2xl font-bold">{numericValue.toFixed(1)}</span>
                  <span className="text-xs sm:text-sm text-gray-600">{unit}</span>
                </div>
                {getTrendIcon()}
              </div>
              {avg !== undefined && (
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-1 sm:gap-2 text-xs">
                    <div className="text-center">
                      <div className="font-medium">Min</div>
                      <div className="text-gray-600">{min.toFixed(1)}</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">Prom</div>
                      <div className="text-gray-600">{avg.toFixed(1)}</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium">Max</div>
                      <div className="text-gray-600">{max.toFixed(1)}</div>
                    </div>
                  </div>
                  <Progress value={percentage} className="h-1" />
                </div>
              )}
            </CardContent>
          </Card>
        )
    }
  }

  return renderVariant()
}

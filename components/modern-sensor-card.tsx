"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Thermometer,
  Droplets,
  Sun,
  Wind,
  CloudRain,
  Leaf,
  Activity,
  TrendingUp,
  Navigation,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Database,
} from "lucide-react"
import { format, parseISO } from "date-fns"
import { es } from "date-fns/locale"

interface ModernSensorCardProps {
  sensor: {
    id: string
    nombre: string
    tipo_nombre?: string
    tipo?: string
    unidad: string
    ultimo_valor: number | null
    ultima_lectura: string | null
    estado: string
  }
  onViewHistory: (sensorId: string) => void
}

export function ModernSensorCard({ sensor, onViewHistory }: ModernSensorCardProps) {
  const [isAnimating, setIsAnimating] = useState(false)
  const [previousValue, setPreviousValue] = useState<number | null>(sensor.ultimo_valor)

  useEffect(() => {
    if (sensor.ultimo_valor !== previousValue) {
      setIsAnimating(true)
      setPreviousValue(sensor.ultimo_valor)
      const timer = setTimeout(() => setIsAnimating(false), 1000)
      return () => clearTimeout(timer)
    }
  }, [sensor.ultimo_valor, previousValue])

  const getSensorIcon = (tipo: string) => {
    if (!tipo) return Activity

    const tipoLower = tipo.toLowerCase()
    if (tipoLower.includes("temperatura") || tipoLower.includes("temp")) return Thermometer
    if (tipoLower.includes("humedad") || tipoLower.includes("hum")) return Droplets
    if (tipoLower.includes("radiacion") || tipoLower.includes("solar")) return Sun
    if (tipoLower.includes("velocidad") && tipoLower.includes("viento")) return Wind
    if (tipoLower.includes("direccion") && tipoLower.includes("viento")) return Navigation
    if (tipoLower.includes("direccion_viento")) return Navigation
    if (tipoLower.includes("lluvia") || tipoLower.includes("precipitacion")) return CloudRain
    if (
      tipoLower.includes("suelo") ||
      tipoLower.includes("ph") ||
      tipoLower.includes("conductividad") ||
      tipoLower.includes("nitrogeno") ||
      tipoLower.includes("fosforo") ||
      tipoLower.includes("potasio") ||
      tipoLower.includes("nutriente")
    )
      return Leaf
    return Activity
  }

  const getSensorStatus = (valor: number | null, tipo: string) => {
    if (valor === null)
      return {
        status: "offline",
        color: "rgb(156, 163, 175)",
        bgGradient: "bg-gradient-to-br from-gray-50 to-gray-100",
        borderColor: "border-gray-300",
        textColor: "text-gray-600",
      }

    if (!tipo)
      return {
        status: "normal",
        color: "rgb(34, 197, 94)",
        bgGradient: "bg-gradient-to-br from-green-50 to-green-100",
        borderColor: "border-green-300",
        textColor: "text-green-700",
      }

    const tipoLower = (tipo || "").toLowerCase()

    if (tipoLower.includes("temperatura")) {
      if (valor >= 18 && valor <= 25) {
        return {
          status: "perfect",
          color: "rgb(255, 255, 255)",
          bgGradient: "bg-gradient-to-br from-white to-green-50",
          borderColor: "border-green-200",
          textColor: "text-green-800",
        }
      }
      if ((valor >= 15 && valor < 18) || (valor > 25 && valor <= 30)) {
        return {
          status: "good",
          color: "rgb(34, 197, 94)",
          bgGradient: "bg-gradient-to-br from-green-50 to-green-100",
          borderColor: "border-green-300",
          textColor: "text-green-700",
        }
      }
      if ((valor >= 10 && valor < 15) || (valor > 30 && valor <= 35)) {
        return {
          status: "warning",
          color: "rgb(245, 158, 11)",
          bgGradient: "bg-gradient-to-br from-yellow-50 to-orange-100",
          borderColor: "border-orange-300",
          textColor: "text-orange-700",
        }
      }
      return {
        status: "critical",
        color: "rgb(239, 68, 68)",
        bgGradient: "bg-gradient-to-br from-red-50 to-red-100",
        borderColor: "border-red-300",
        textColor: "text-red-700",
      }
    }

    if (tipoLower.includes("humedad")) {
      if (valor >= 50 && valor <= 70) {
        return {
          status: "perfect",
          color: "rgb(255, 255, 255)",
          bgGradient: "bg-gradient-to-br from-white to-blue-50",
          borderColor: "border-blue-200",
          textColor: "text-blue-800",
        }
      }
      if ((valor >= 40 && valor < 50) || (valor > 70 && valor <= 80)) {
        return {
          status: "good",
          color: "rgb(59, 130, 246)",
          bgGradient: "bg-gradient-to-br from-blue-50 to-blue-100",
          borderColor: "border-blue-300",
          textColor: "text-blue-700",
        }
      }
      if ((valor >= 30 && valor < 40) || (valor > 80 && valor <= 90)) {
        return {
          status: "warning",
          color: "rgb(245, 158, 11)",
          bgGradient: "bg-gradient-to-br from-yellow-50 to-orange-100",
          borderColor: "border-orange-300",
          textColor: "text-orange-700",
        }
      }
      return {
        status: "critical",
        color: "rgb(239, 68, 68)",
        bgGradient: "bg-gradient-to-br from-red-50 to-red-100",
        borderColor: "border-red-300",
        textColor: "text-red-700",
      }
    }

    if (tipoLower.includes("velocidad") && tipoLower.includes("viento")) {
      if (valor >= 2 && valor <= 8) {
        return {
          status: "perfect",
          color: "rgb(255, 255, 255)",
          bgGradient: "bg-gradient-to-br from-white to-cyan-50",
          borderColor: "border-cyan-200",
          textColor: "text-cyan-800",
        }
      }
      if ((valor >= 1 && valor < 2) || (valor > 8 && valor <= 12)) {
        return {
          status: "good",
          color: "rgb(6, 182, 212)",
          bgGradient: "bg-gradient-to-br from-cyan-50 to-cyan-100",
          borderColor: "border-cyan-300",
          textColor: "text-cyan-700",
        }
      }
      if (valor > 12 && valor <= 18) {
        return {
          status: "warning",
          color: "rgb(245, 158, 11)",
          bgGradient: "bg-gradient-to-br from-yellow-50 to-orange-100",
          borderColor: "border-orange-300",
          textColor: "text-orange-700",
        }
      }
      if (valor > 18) {
        return {
          status: "critical",
          color: "rgb(239, 68, 68)",
          bgGradient: "bg-gradient-to-br from-red-50 to-red-100",
          borderColor: "border-red-300",
          textColor: "text-red-700",
        }
      }
    }

    return {
      status: "good",
      color: "rgb(34, 197, 94)",
      bgGradient: "bg-gradient-to-br from-green-50 to-green-100",
      borderColor: "border-green-300",
      textColor: "text-green-700",
    }
  }

  const MiniGauge = ({
    value,
    min = 0,
    max = 100,
    unit,
  }: { value: number; min?: number; max?: number; unit: string }) => {
    const percentage = Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100)
    const statusInfo = getSensorStatus(value, sensor.tipo_nombre || sensor.tipo || "")

    return (
      <div className="relative w-20 h-20 mx-auto">
        <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="32" fill="none" stroke="#e5e7eb" strokeWidth="3" />
          <circle
            cx="40"
            cy="40"
            r="32"
            fill="none"
            stroke={statusInfo.color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${(percentage / 100) * 201.06} 201.06`}
            className={`transition-all duration-1000 ease-out ${isAnimating ? "animate-pulse" : ""}`}
            style={{
              filter: `drop-shadow(0 0 4px ${statusInfo.color}40)`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-lg font-bold ${statusInfo.textColor} ${isAnimating ? "animate-pulse" : ""}`}>
            {value.toFixed(1)}
          </span>
          <span className="text-xs text-gray-500">{unit}</span>
        </div>
      </div>
    )
  }

  const formatTimestamp = (timestamp: string | null) => {
    if (!timestamp) return "Sin datos"

    try {
      const date = parseISO(timestamp)
      return format(date, "dd/MM/yyyy HH:mm:ss", { locale: es })
    } catch {
      return timestamp
    }
  }

  const numericValue = sensor.ultimo_valor ? Number.parseFloat(sensor.ultimo_valor.toString()) : 0
  const isValidValue = sensor.ultimo_valor !== null && !isNaN(numericValue)
  const IconComponent = getSensorIcon(sensor.tipo_nombre || sensor.tipo || "")
  const statusInfo = getSensorStatus(sensor.ultimo_valor, sensor.tipo_nombre || sensor.tipo || "")

  if (
    (sensor.tipo_nombre?.toLowerCase().includes("direccion") && sensor.tipo_nombre?.toLowerCase().includes("viento")) ||
    sensor.tipo?.toLowerCase().includes("direccion_viento")
  ) {
    return (
      <Card
        className={`relative hover:shadow-xl transition-all duration-500 ${statusInfo.bgGradient} ${statusInfo.borderColor} border-2 group transform hover:scale-105 ${isAnimating ? "animate-bounce" : ""}`}
        style={{
          boxShadow: `0 4px 20px ${statusInfo.color}20`,
        }}
      >
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-lg bg-white/80 shadow-sm ${isAnimating ? "animate-spin" : ""}`}>
                <Navigation className={`w-5 h-5 ${statusInfo.textColor}`} />
              </div>
              <div>
                <CardTitle className="text-sm font-semibold">{sensor.nombre}</CardTitle>
                <p className="text-xs text-gray-600">Dirección del Viento</p>
              </div>
            </div>
            <Badge className={`${statusInfo.bgGradient} ${statusInfo.textColor} border-0 shadow-sm`}>
              {isValidValue ? "Activo" : "Sin datos"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative w-24 h-24 mx-auto">
            <div className="absolute inset-0 rounded-full border-3 border-gray-300 bg-gradient-to-br from-white to-gray-50 shadow-inner">
              <div className="absolute inset-2 rounded-full border border-gray-200 bg-white">
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 text-xs font-bold text-gray-700">
                  N
                </div>
                <div className="absolute right-0 top-1/2 transform translate-x-2 -translate-y-1/2 text-xs font-bold text-gray-700">
                  E
                </div>
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-2 text-xs font-bold text-gray-700">
                  S
                </div>
                <div className="absolute left-0 top-1/2 transform -translate-x-2 -translate-y-1/2 text-xs font-bold text-gray-700">
                  O
                </div>

                {isValidValue && (
                  <div
                    className={`absolute inset-0 flex items-center justify-center transition-transform duration-1000 ${isAnimating ? "animate-pulse" : ""}`}
                    style={{ transform: `rotate(${numericValue}deg)` }}
                  >
                    <div className="w-1 h-8 bg-gradient-to-t from-blue-600 to-blue-400 relative rounded-full shadow-lg">
                      <div className="absolute -top-1 -left-1 w-0 h-0 border-l-2 border-r-2 border-b-4 border-transparent border-b-blue-600"></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="text-center">
            <div className={`text-xl font-bold ${statusInfo.textColor}`}>
              {isValidValue ? `${numericValue.toFixed(0)}°` : "--"}
            </div>
            <div className="text-xs text-gray-600">{sensor.unidad || "grados"}</div>
          </div>

          {sensor.ultima_lectura && (
            <div className="flex items-center gap-2 bg-blue-50 p-2 rounded text-xs">
              <Database className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-blue-900 font-semibold">Llegada a BD:</p>
                <p className="text-blue-700 font-mono text-xs">{formatTimestamp(sensor.ultima_lectura)}</p>
              </div>
            </div>
          )}

          <Button
            size="sm"
            variant="outline"
            className="w-full bg-white/80 hover:bg-white transition-all duration-300 shadow-sm"
            onClick={() => onViewHistory(sensor.id)}
          >
            <TrendingUp className="h-3 w-3 mr-2" />
            Ver Historial
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card
      className={`relative hover:shadow-xl transition-all duration-500 ${statusInfo.bgGradient} ${statusInfo.borderColor} border-2 group transform hover:scale-105 ${isAnimating ? "animate-pulse scale-105" : ""}`}
      style={{
        boxShadow: `0 4px 20px ${statusInfo.color}20`,
      }}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg bg-white/80 shadow-sm ${isAnimating ? "animate-bounce" : ""}`}>
              <IconComponent className={`w-5 h-5 ${statusInfo.textColor}`} />
            </div>
            <div className="min-w-0">
              <CardTitle className="text-sm font-semibold truncate">{sensor.nombre}</CardTitle>
              <p className="text-xs text-gray-600 truncate">{sensor.tipo_nombre || sensor.tipo || "Sensor"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {statusInfo.status === "perfect" && <CheckCircle className="w-4 h-4 text-white" />}
            {statusInfo.status === "good" && <CheckCircle className="w-4 h-4 text-green-500" />}
            {statusInfo.status === "warning" && <AlertTriangle className="w-4 h-4 text-orange-500" />}
            {statusInfo.status === "critical" && <XCircle className="w-4 h-4 text-red-500" />}
            {statusInfo.status === "offline" && <XCircle className="w-4 h-4 text-gray-500" />}
            <Badge className={`${statusInfo.bgGradient} ${statusInfo.textColor} border-0 shadow-sm text-xs`}>
              {statusInfo.status === "perfect"
                ? "Perfecto"
                : statusInfo.status === "good"
                  ? "Óptimo"
                  : statusInfo.status === "warning"
                    ? "Alerta"
                    : statusInfo.status === "critical"
                      ? "Crítico"
                      : "Sin datos"}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {isValidValue ? (
          <MiniGauge
            value={numericValue}
            min={0}
            max={
              (sensor.tipo_nombre || sensor.tipo || "").toLowerCase().includes("temperatura")
                ? 50
                : (sensor.tipo_nombre || sensor.tipo || "").toLowerCase().includes("humedad")
                  ? 100
                  : (sensor.tipo_nombre || sensor.tipo || "").toLowerCase().includes("viento")
                    ? 20
                    : 100
            }
            unit={sensor.unidad || ""}
          />
        ) : (
          <div className="text-center py-6">
            <div className="text-3xl font-bold text-gray-400">--</div>
            <div className="text-sm text-gray-500">{sensor.unidad || "Sin datos"}</div>
          </div>
        )}

        {sensor.ultima_lectura && (
          <div className="flex items-center gap-2 bg-blue-50 p-2 rounded text-xs">
            <Database className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-blue-900 font-semibold">Llegada a BD:</p>
              <p className="text-blue-700 font-mono text-xs">{formatTimestamp(sensor.ultima_lectura)}</p>
            </div>
          </div>
        )}

        <Button
          size="sm"
          variant="outline"
          className="w-full bg-white/80 hover:bg-white transition-all duration-300 shadow-sm group-hover:shadow-md"
          onClick={() => onViewHistory(sensor.id)}
        >
          <TrendingUp className="h-3 w-3 mr-2" />
          Ver Historial
        </Button>
      </CardContent>
    </Card>
  )
}

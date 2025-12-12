"use client"

import { useState, useEffect, useRef } from "react"
import { useApi } from "@/hooks/use-api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle,
  Clock,
  MapPin,
  Thermometer,
  Zap,
  X,
  Bell,
  BellOff,
  Loader2,
  Activity,
} from "lucide-react"

interface AlertData {
  id: number
  tipo: "critical" | "warning" | "info"
  mensaje: string
  parcela_id: number | null
  estacion_id: number | null
  sensor_id: string | null
  resuelta: boolean
  fecha_creacion: string
  fecha_resolucion: string | null
  alerta_configurada_id: number | null
  regla_nombre: string | null
  regla_categoria: string | null
  nivel_severidad: string | null
  parcela_nombre: string | null
  zona_nombre: string | null
  estacion_nombre: string | null
}

export function ActiveAlerts() {
  const { alerts: alertsApi, isLoading } = useApi()
  const [alerts, setAlerts] = useState<AlertData[]>([])
  const [filter, setFilter] = useState<"all" | "critical" | "warning" | "info">("all")
  const [showResolved, setShowResolved] = useState(false)
  const [loadingAlerts, setLoadingAlerts] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const isFetchingRef = useRef(false)

  useEffect(() => {
    const loadAlerts = async () => {
      if (isFetchingRef.current) {
        console.log("[v0] Already fetching alerts, skipping...")
        return
      }

      try {
        isFetchingRef.current = true
        setLoadingAlerts(true)
        setError(null)
        console.log("[v0] Loading real alerts from API")
        const response = await alertsApi.getActive()
        if (response && Array.isArray(response)) {
          setAlerts(response)
          console.log("[v0] Loaded real alerts:", response.length)
        } else {
          console.log("[v0] No alerts found or API error")
          setAlerts([])
        }
      } catch (error) {
        console.error("[v0] Error loading alerts:", error)
        setError(error instanceof Error ? error.message : "Error desconocido")
        setAlerts([])
      } finally {
        setLoadingAlerts(false)
        isFetchingRef.current = false
      }
    }

    loadAlerts()

    const interval = setInterval(loadAlerts, 300000)
    return () => clearInterval(interval)
  }, [])

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "critical":
        return <AlertCircle className="w-5 h-5 text-red-600" />
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />
      case "info":
        return <Info className="w-5 h-5 text-blue-600" />
      default:
        return <AlertCircle className="w-5 h-5 text-gray-600" />
    }
  }

  const getAlertBadge = (type: string) => {
    switch (type) {
      case "critical":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Crítico</Badge>
      case "warning":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Alerta</Badge>
      case "info":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Info</Badge>
      default:
        return <Badge variant="secondary">Desconocido</Badge>
    }
  }

  const getSeverityBadge = (severity: string | null) => {
    if (!severity) return null

    const colors: Record<string, string> = {
      CRITICAL: "bg-red-100 text-red-800 border-red-300",
      HIGH: "bg-orange-100 text-orange-800 border-orange-300",
      MEDIUM: "bg-yellow-100 text-yellow-800 border-yellow-300",
      LOW: "bg-blue-100 text-blue-800 border-blue-300",
      INFO: "bg-gray-100 text-gray-800 border-gray-300",
    }

    return <Badge className={colors[severity] || "bg-gray-100 text-gray-800"}>{severity}</Badge>
  }

  const resolveAlert = async (alertId: number) => {
    try {
      await alertsApi.resolve(alertId)
      setAlerts((prev) => prev.map((alert) => (alert.id === alertId ? { ...alert, resuelta: true } : alert)))
    } catch (error) {
      console.error("[v0] Error resolving alert:", error)
      alert("Error al resolver la alerta")
    }
  }

  const dismissAlert = (alertId: number) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== alertId))
  }

  const filteredAlerts = alerts.filter((alert) => {
    if (!showResolved && alert.resuelta) return false
    if (filter === "all") return true
    return alert.tipo === filter
  })

  const criticalCount = alerts.filter((a) => a.tipo === "critical" && !a.resuelta).length
  const warningCount = alerts.filter((a) => a.tipo === "warning" && !a.resuelta).length
  const infoCount = alerts.filter((a) => a.tipo === "info" && !a.resuelta).length
  const unresolvedCount = alerts.filter((a) => !a.resuelta).length

  if (loadingAlerts) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin" />
          <span className="ml-2">Cargando alertas...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="text-red-800">Error al cargar alertas</AlertTitle>
          <AlertDescription className="text-red-700">{error}</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertas Críticas</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{criticalCount}</div>
            <p className="text-xs text-muted-foreground">Requieren acción inmediata</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Advertencias</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{warningCount}</div>
            <p className="text-xs text-muted-foreground">Monitoreo requerido</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Información</CardTitle>
            <Info className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{infoCount}</div>
            <p className="text-xs text-muted-foreground">Notificaciones generales</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sin Resolver</CardTitle>
            <Bell className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{unresolvedCount}</div>
            <p className="text-xs text-muted-foreground">Pendientes de resolución</p>
          </CardContent>
        </Card>
      </div>

      {/* Alertas más recientes destacadas */}
      {criticalCount > 0 && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="text-red-800">¡Atención Requerida!</AlertTitle>
          <AlertDescription className="text-red-700">
            Tienes {criticalCount} alerta{criticalCount > 1 ? "s" : ""} crítica{criticalCount > 1 ? "s" : ""} que
            requiere{criticalCount > 1 ? "n" : ""} atención inmediata.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Button variant={filter === "all" ? "default" : "outline"} size="sm" onClick={() => setFilter("all")}>
            Todas ({filteredAlerts.length})
          </Button>
          <Button
            variant={filter === "critical" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter("critical")}
          >
            Críticas ({criticalCount})
          </Button>
          <Button variant={filter === "warning" ? "default" : "outline"} size="sm" onClick={() => setFilter("warning")}>
            Advertencias ({warningCount})
          </Button>
          <Button variant={filter === "info" ? "default" : "outline"} size="sm" onClick={() => setFilter("info")}>
            Info ({infoCount})
          </Button>
        </div>

        <Button variant="outline" size="sm" onClick={() => setShowResolved(!showResolved)}>
          {showResolved ? <BellOff className="w-4 h-4 mr-2" /> : <Bell className="w-4 h-4 mr-2" />}
          {showResolved ? "Ocultar Resueltas" : "Mostrar Resueltas"}
        </Button>
      </div>

      {/* Lista de alertas */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">¡Todo en orden!</h3>
              <p className="text-gray-600">No hay alertas activas en este momento.</p>
            </CardContent>
          </Card>
        ) : (
          filteredAlerts.map((alert) => (
            <Card
              key={alert.id}
              className={`border-l-4 ${
                alert.tipo === "critical"
                  ? "border-l-red-500"
                  : alert.tipo === "warning"
                    ? "border-l-yellow-500"
                    : "border-l-blue-500"
              } ${alert.resuelta ? "opacity-60" : ""}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    {getAlertIcon(alert.tipo)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <CardTitle className="text-base">{alert.regla_nombre || "Alerta del Sistema"}</CardTitle>
                        {getAlertBadge(alert.tipo)}
                        {getSeverityBadge(alert.nivel_severidad)}
                        {alert.regla_categoria && (
                          <Badge variant="outline" className="text-xs">
                            {alert.regla_categoria}
                          </Badge>
                        )}
                        {alert.resuelta && (
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-100 text-xs">Resuelta</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{alert.mensaje}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                        {alert.parcela_nombre && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {alert.parcela_nombre}
                          </div>
                        )}
                        {alert.zona_nombre && (
                          <div className="flex items-center gap-1">
                            <Activity className="w-3 h-3" />
                            Zona: {alert.zona_nombre}
                          </div>
                        )}
                        {alert.estacion_nombre && (
                          <div className="flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            Estación: {alert.estacion_nombre}
                          </div>
                        )}
                        {alert.sensor_id && (
                          <div className="flex items-center gap-1">
                            <Thermometer className="w-3 h-3" />
                            Sensor: {alert.sensor_id}
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(alert.fecha_creacion).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {!alert.resuelta && (
                      <Button variant="outline" size="sm" onClick={() => resolveAlert(alert.id)}>
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Resolver
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => dismissAlert(alert.id)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

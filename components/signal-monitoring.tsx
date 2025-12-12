"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Activity, Wifi, Battery, AlertTriangle, CheckCircle, RefreshCw, Radio, Zap } from "lucide-react"

interface StationStats {
  id: number
  nombre: string
  codigo: string
  estado: string
  nivel_bateria: number
  intensidad_senal: number
  parcela_nombre: string
  zona_nombre: string
  estadisticas_24h: {
    total_senales: number
    senales_exitosas: number
    senales_error: number
    total_datos: number
    tasa_exito: number
  }
  ultima_senal: string
  ultimo_dato: string
  estado_conexion: string
}

interface GlobalStats {
  total_estaciones: number
  estaciones_online: number
  estaciones_warning: number
  estaciones_offline: number
  total_senales_24h: number
  senales_exitosas_24h: number
  tasa_exito_global: number
  promedio_bateria: number
  promedio_senal: number
}

export function SignalMonitoring() {
  const [stations, setStations] = useState<StationStats[]>([])
  const [globalStats, setGlobalStats] = useState<GlobalStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStationStats = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/stations/get_statistics.php")
      if (!response.ok) throw new Error("Error al cargar estadísticas")

      const data = await response.json()
      if (data.success) {
        setStations(data.estaciones)
        setGlobalStats(data.estadisticas_globales)
      } else {
        throw new Error(data.error || "Error desconocido")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchStationStats()
    const interval = setInterval(fetchStationStats, 30000) // Actualizar cada 30 segundos
    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case "online":
        return "bg-green-100 text-green-800"
      case "warning":
        return "bg-yellow-100 text-yellow-800"
      case "offline":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getConnectionColor = (conexion: string) => {
    switch (conexion) {
      case "excelente":
        return "text-green-600"
      case "buena":
        return "text-blue-600"
      case "regular":
        return "text-yellow-600"
      case "mala":
        return "text-red-600"
      default:
        return "text-gray-600"
    }
  }

  const getBatteryIcon = (nivel: number) => {
    if (nivel > 60) return <Battery className="w-4 h-4 text-green-600" />
    if (nivel > 30) return <Battery className="w-4 h-4 text-yellow-600" />
    return <Battery className="w-4 h-4 text-red-600" />
  }

  const getSignalIcon = (intensidad: number) => {
    if (intensidad > 70) return <Wifi className="w-4 h-4 text-green-600" />
    if (intensidad > 40) return <Wifi className="w-4 h-4 text-yellow-600" />
    return <Wifi className="w-4 h-4 text-red-600" />
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="w-6 h-6 animate-spin mr-2" />
        <span>Cargando estadísticas de estaciones...</span>
      </div>
    )
  }

  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      {/* Estadísticas Globales */}
      {globalStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Radio className="w-4 h-4 text-blue-600" />
                Estaciones Totales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{globalStats.total_estaciones}</div>
              <div className="text-xs text-gray-600 mt-1">
                Online: {globalStats.estaciones_online} | Warning: {globalStats.estaciones_warning} | Offline:{" "}
                {globalStats.estaciones_offline}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Activity className="w-4 h-4 text-green-600" />
                Señales 24h
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{globalStats.total_senales_24h}</div>
              <div className="text-xs text-gray-600 mt-1">Exitosas: {globalStats.senales_exitosas_24h}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Tasa de Éxito
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{globalStats.tasa_exito_global}%</div>
              <div className="text-xs text-gray-600 mt-1">Últimas 24 horas</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-600" />
                Promedios
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm">
                <div>Batería: {globalStats.promedio_bateria}%</div>
                <div>Señal: {globalStats.promedio_senal}%</div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Lista de Estaciones */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Monitoreo de Estaciones IoT</CardTitle>
          <Button onClick={fetchStationStats} size="sm" variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Actualizar
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stations.map((station) => (
              <div key={station.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold">{station.nombre}</h3>
                    <p className="text-sm text-gray-600">
                      {station.codigo} - {station.parcela_nombre} ({station.zona_nombre})
                    </p>
                  </div>
                  <Badge className={getStatusColor(station.estado)}>{station.estado}</Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                  <div className="flex items-center gap-2">
                    {getBatteryIcon(station.nivel_bateria)}
                    <span className="text-sm">Batería: {station.nivel_bateria}%</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {getSignalIcon(station.intensidad_senal)}
                    <span className="text-sm">Señal: {station.intensidad_senal}%</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-600" />
                    <span className="text-sm">Señales: {station.estadisticas_24h.total_senales}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Éxito: {station.estadisticas_24h.tasa_exito}%</span>
                  </div>
                </div>

                <div className="text-xs text-gray-600 grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div>
                    Última señal: {station.ultima_senal ? new Date(station.ultima_senal).toLocaleString() : "N/A"}
                  </div>
                  <div>Último dato: {station.ultimo_dato ? new Date(station.ultimo_dato).toLocaleString() : "N/A"}</div>
                </div>

                {station.estadisticas_24h.senales_error > 0 && (
                  <Alert className="mt-2 border-yellow-200 bg-yellow-50">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      {station.estadisticas_24h.senales_error} señales con error en las últimas 24h
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

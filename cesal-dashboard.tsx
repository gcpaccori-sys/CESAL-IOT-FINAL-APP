"use client"

import { useState, useEffect } from "react"

import { useAuth, AuthProvider } from "./hooks/use-auth"
import { useApi } from "@/hooks/use-api"

import { AppSidebar } from "./components/app-sidebar"
import { ZoneMap } from "./components/zone-map"
import { AlertsSystemAdmin } from "./components/alerts-system-admin"
import { LoginModal } from "./components/login-modal"
import { UserMenu } from "./components/user-menu"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"

import { ModernSensorCard } from "./components/modern-sensor-card"
import { ZonesManagement } from "./components/zones-management"
import { ParcelsManagement } from "./components/parcels-management"
import { StationsManagement } from "./components/stations-management"
import { SensorChartsView } from "./components/sensor-charts-view"
import { SensorComparison } from "./components/sensor-comparison"
import { UsersManagement } from "./components/users-management"
import { PermissionsManagement } from "./components/permissions-management"
import { AuditLogs } from "./components/audit-logs"
import { ConnectionStatusBanner } from "./components/connection-status-banner"
import { DroneImageViewer } from "./components/drone-image-viewer"
import { StationCard } from "./components/station-card"
import { TeamAdministration } from "./components/team-administration"
import { AccessControl } from "./components/access-control"

import { APP_CONFIG } from "./config/app-config"

import {
  Leaf,
  Activity,
  RefreshCw,
  LogIn,
  Calendar,
  Clock,
  ArrowLeft,
  MapPin,
  Eye,
  Handshake,
  ShieldCheck,
  ChevronDown,
} from "lucide-react"

interface Zona {
  id: number
  nombre: string
  descripcion?: string
  distrito?: string
  region?: string
  cultivo?: string
  estado: string
  total_parcelas?: number
  total_estaciones?: number
  total_sensores?: number
}

interface Parcela {
  id: number
  nombre: string
  zona_id: number
  zona_nombre?: string
  total_estaciones?: number
  total_sensores?: number
  ultima_lectura?: string
}

interface Estacion {
  id: number
  nombre: string
  codigo: string
  parcela_id: number
  parcela_nombre?: string
  zona_nombre?: string
  total_sensores?: number
  ultima_lectura?: string
  estado?: string
  nivel_bateria?: string
  latitud?: number
  longitud?: number
}

interface Sensor {
  id: string
  nombre: string
  tipo_sensor_id: number
  tipo_nombre: string
  unidad: string
  estacion_id: number
  parcela_id: number
  zona_id: number
  estacion_nombre: string
  parcela_nombre: string
  zona_nombre: string
  ultimo_valor: number | null
  ultima_lectura: string | null
  estado: string
  mostrar_en_dashboard: boolean
}

function LiveClock() {
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground shrink-0">
      <Clock className="h-4 w-4" />
      <span className="font-mono">
        {currentTime.toLocaleTimeString("es-PE", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })}
      </span>
      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
    </div>
  )
}

/**
 * ✅ Login ultra responsivo:
 * - Botones ARRIBA para acceso inmediato (y sin overflow).
 * - Etiquetas cortas en móvil.
 * - Botones con wrap: whitespace-normal + h-auto.
 * - “Actualidad” colapsable en móvil (details).
 */
function CesalLoginLanding({
  onLogin,
  onExplorePublic,
}: {
  onLogin: () => void
  onExplorePublic: () => void
}) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-br from-background via-blue-50/40 to-green-50/40">
      <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-6xl">
          {/* Top mini header (no overflow) */}
          <div className="mb-4 sm:mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-9 w-9 rounded-xl border bg-white/70 shadow-sm grid place-items-center shrink-0">
                <Leaf className="h-5 w-5 text-green-600" />
              </div>
              <div className="leading-tight min-w-0">
                <p className="text-sm font-semibold truncate">CESAL</p>
                <p className="text-xs text-muted-foreground truncate">Apurímac · Ñawpariy Avanza</p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:justify-end">
              <Badge variant="outline" className="bg-white/70 max-w-full">
                <ShieldCheck className="h-3.5 w-3.5 mr-1 text-green-600 shrink-0" />
                <span className="sm:hidden">Seguro</span>
                <span className="hidden sm:inline">Acceso seguro</span>
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-stretch">
            {/* HERO IMAGE */}
            <div className="relative overflow-hidden rounded-2xl border bg-card shadow-sm">
              <div className="relative aspect-[16/11] sm:aspect-[16/10] md:aspect-auto md:min-h-[560px]">
                <img
                  src="https://i.ibb.co/rGB83jjp/Imagen-de-Whats-App-2025-12-12-a-las-10-23-14-8d11ddc8.jpg"
                  alt="CESAL Apurímac"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
                  <div className="inline-flex items-center gap-2 rounded-full bg-black/35 px-3 py-1 text-white backdrop-blur">
                    <Handshake className="h-4 w-4 shrink-0" />
                    <span className="text-xs sm:text-sm font-medium">Monitoreo colaborativo</span>
                  </div>

                  <h1 className="mt-3 text-xl sm:text-2xl md:text-3xl font-bold leading-tight text-white">
                    Agricultura de precisión para decisiones oportunas
                  </h1>

                  <p className="mt-2 text-sm sm:text-base text-white/90">
                    Datos IoT en tiempo real para cooperativas, asociaciones y familias productoras.
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant="secondary" className="bg-white/15 text-white border-white/20">
                      Palta
                    </Badge>
                    <Badge variant="secondary" className="bg-white/15 text-white border-white/20">
                      Quinua
                    </Badge>
                    <Badge variant="secondary" className="bg-white/15 text-white border-white/20">
                      IoT
                    </Badge>
                    <Badge variant="secondary" className="bg-white/15 text-white border-white/20">
                      Resiliencia climática
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* ACTION CARD */}
            <div className="flex">
              <Card className="w-full rounded-2xl shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2">
                    <Leaf className="h-6 w-6 text-green-600" />
                    CESAL Dashboard
                  </CardTitle>
                  <CardDescription className="text-sm">
                    Acceso rápido en móvil • Simple • Profesional • Cooperativo
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* ✅ Buttons FIRST (arriba / medio) + NO overflow */}
                  <div className="grid gap-2">
                    <Button
                      onClick={onLogin}
                      className="w-full whitespace-normal h-auto py-3 leading-snug"
                      size="lg"
                    >
                      <LogIn className="h-4 w-4 mr-2 shrink-0" />
                      Iniciar sesión
                    </Button>

                    <Button
                      onClick={onExplorePublic}
                      variant="outline"
                      className="w-full whitespace-normal h-auto py-3 leading-snug"
                      size="lg"
                    >
                      <Eye className="h-4 w-4 mr-2 shrink-0" />
                      <span className="sm:hidden">Ver dashboard (público)</span>
                      <span className="hidden sm:inline">Explorar dashboard (modo público)</span>
                    </Button>
                  </div>

                  <div className="rounded-xl border bg-background p-3">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      <span className="font-medium text-foreground">Modo público</span> = solo lectura. Para gestionar
                      zonas, usuarios, permisos o auditoría, inicia sesión.
                    </p>
                  </div>

                  <Separator />

                  {/* ✅ Collapsible on mobile (keeps login compact) */}
                  <details className="group rounded-xl border bg-white/60 p-4">
                    <summary className="list-none cursor-pointer select-none flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <Handshake className="h-4 w-4 text-blue-600 shrink-0" />
                        <p className="text-sm font-semibold truncate">Actualidad (resumen)</p>
                      </div>
                      <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180 shrink-0" />
                    </summary>

                    <div className="mt-3">
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li className="flex gap-2">
                          <Activity className="h-4 w-4 mt-0.5 text-green-700 shrink-0" />
                          <span>Monitoreo IoT/IA para mejorar manejo de palta y decisiones en campo.</span>
                        </li>
                        <li className="flex gap-2">
                          <Activity className="h-4 w-4 mt-0.5 text-blue-700 shrink-0" />
                          <span>Trabajo con organizaciones: mejora productiva y cadena de valor (quinua/palta).</span>
                        </li>
                        <li className="flex gap-2">
                          <Activity className="h-4 w-4 mt-0.5 text-purple-700 shrink-0" />
                          <span>Articulación tecnológica para productividad y resiliencia climática.</span>
                        </li>
                      </ul>
                    </div>
                  </details>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                      Sistema activo
                    </span>
                    <span className="hidden sm:inline">CESAL · Apurímac</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="mt-4 sm:mt-6 text-center text-xs text-muted-foreground">
            Diseñado para campo: táctil, legible y perfecto en móvil.
          </div>
        </div>
      </div>
    </div>
  )
}

function DashboardContent() {
  const { user, hasPermission } = useAuth()
  useApi()

  const [estaciones, setEstaciones] = useState<Estacion[]>([])
  const [sensors, setSensors] = useState<Sensor[]>([])

  const [selectedEstacionId, setSelectedEstacionId] = useState<number | null>(null)
  const [selectedSensor, setSelectedSensor] = useState<string | null>(null)
  const [selectedParcela, setSelectedParcela] = useState<string | null>(null)
  const [activeModule, setActiveModule] = useState("dashboard")

  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [activeView, setActiveView] = useState("dashboard")
  const [isLoadingData, setIsLoadingData] = useState(false)

  const [selectedSensorForHistory, setSelectedSensorForHistory] = useState<Sensor | null>(null)

  const [showDroneViewer, setShowDroneViewer] = useState(false)
  const [selectedDroneImageId, setSelectedDroneImageId] = useState<number | null>(null)

  const [isPublicMode, setIsPublicMode] = useState(false)

  const authToken = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
  const isAuthenticated = !!user

  const loadEstaciones = async () => {
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" }
      if (authToken) headers.Authorization = `Bearer ${authToken}`

      const response = await fetch(`${APP_CONFIG.API_BASE_URL}/stations`, { headers })
      if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`)

      const result = await response.json()
      if (result.success && result.data) {
        const estacionesData = Array.isArray(result.data) ? result.data : [result.data]
        setEstaciones(estacionesData)
      } else {
        setEstaciones([])
      }
    } catch (err) {
      console.error(`[v0] Error loading estaciones:`, err)
      setEstaciones([])
    }
  }

  const loadSensors = async (estacionId: number) => {
    setIsLoadingData(true)
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" }
      if (authToken) headers.Authorization = `Bearer ${authToken}`

      const url = `${APP_CONFIG.API_BASE_URL}/sensors?estacion_id=${estacionId}`
      const response = await fetch(url, { headers })
      if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`)

      const result = await response.json()
      if (result.success && result.data) {
        const sensorsData = Array.isArray(result.data) ? result.data : [result.data]
        setSensors(sensorsData)
        setLastUpdate(new Date())
      } else {
        setSensors([])
      }
    } catch (err) {
      console.error(`[CESAL] Error cargando sensores:`, err)
      setSensors([])
    } finally {
      setIsLoadingData(false)
    }
  }

  useEffect(() => {
    loadEstaciones()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (selectedEstacionId) {
      loadSensors(selectedEstacionId)
      setSelectedSensorForHistory(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEstacionId])

  useEffect(() => {
    if (activeView === "dashboard" && selectedEstacionId) {
      const interval = setInterval(() => loadSensors(selectedEstacionId), 30000)
      return () => clearInterval(interval)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView, selectedEstacionId])

  useEffect(() => {
    if (!selectedEstacionId && !selectedSensor && !selectedParcela && activeModule === "dashboard") {
      const autoRefreshInterval = setInterval(() => loadEstaciones(), 5 * 60 * 1000)
      return () => clearInterval(autoRefreshInterval)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEstacionId, selectedSensor, selectedParcela, activeModule])

  const handleViewSensorHistory = (sensorId: string) => {
    const sensor = sensors.find((s) => s.id === sensorId)
    if (sensor) {
      setSelectedSensorForHistory(sensor)
      setActiveView("sensor-charts")
    }
  }

  const handleViewStationSensors = (stationId: number) => {
    setSelectedEstacionId(stationId)
  }

  const handleViewStationLocation = (_stationId: number, _lat: number, _lng: number) => {
    setActiveView("map")
  }

  const renderSensors = () => {
    if (isLoadingData) {
      return (
        <div className="flex items-center justify-center p-8">
          <RefreshCw className="h-6 w-6 animate-spin mr-2" />
          <span>Cargando sensores...</span>
        </div>
      )
    }

    if (sensors.length === 0) {
      return (
        <div className="text-center p-8 text-muted-foreground">
          <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No hay sensores disponibles para esta estación</p>
        </div>
      )
    }

    const selectedStation = estaciones.find((e) => e.id === selectedEstacionId)

    return (
      <Card className="border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                {selectedStation?.nombre || "Estación"}
              </CardTitle>
              <CardDescription className="flex items-center gap-2">
                <Leaf className="w-4 h-4 text-green-600" />
                {selectedStation?.parcela_nombre || "Parcela"} - {selectedStation?.zona_nombre || "Zona"}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                {sensors.length} sensores
              </Badge>
              <Button variant="outline" size="sm" onClick={() => setSelectedEstacionId(null)}>
                ← Volver
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {sensors.map((sensor, index) => (
              <div
                key={sensor.id}
                className="transition-all duration-300 ease-out"
                style={{
                  animationDelay: `${index * 100}ms`,
                  animation: isLoadingData ? "none" : "fadeInUp 0.5s ease-out forwards",
                }}
              >
                <ModernSensorCard sensor={sensor} onViewHistory={handleViewSensorHistory} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  const getViewTitle = (view: string) => {
    const titles = {
      dashboard: "Dashboard Principal",
      map: "Mapa de Zonas",
      alerts: "Alertas Activas",
      analytics: "Análisis de Datos",
      zones: "Gestión de Zonas",
      parcels: "Gestión de Parcelas",
      stations: "Estaciones de Monitoreo",
      "sensor-logs": "Logs de Señales",
      sensors: "Configuración de Sensores",
      "sensor-mapping": "Personalización de Sensores",
      "sensor-data-assignment": "Asignación de Datos",
      "sensor-charts": "Gráficos de Sensores",
      "sensor-comparison": "Comparación de Sensores",
      reports: "Generación de Informes",
      users: "Gestión de Usuarios",
      permissions: "Gestión de Permisos",
      team: "Administración del Equipo",
      access: "Control de Acceso",
      "audit-logs": "Logs de Auditoría",
      "drone-images": "Gestión de Imágenes de Drones",
      "drone-viewer": "Visor de Imágenes de Drones",
    }
    return titles[view as keyof typeof titles] || "Sistema"
  }

  const renderDashboardMain = () => {
    const selectedStation = estaciones.find((e) => e.id === selectedEstacionId)

    return (
      <div className="space-y-4 sm:space-y-6">
        <Card className="bg-gradient-to-r from-green-50 via-blue-50 to-green-50 border-green-200">
          <CardContent className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0">
                  <img src="/images/cesal-logo.png" alt="CESAL Logo" className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-bold text-gray-900">Ñawpariy Avanza Apurímac</h2>
                  <p className="text-xs sm:text-sm text-gray-600">Agricultura de Precisión · Monitoreo IoT para Palta</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isPublicMode && (
                  <Badge variant="outline" className="bg-white/60">
                    <Eye className="h-3.5 w-3.5 mr-1" />
                    Modo público
                  </Badge>
                )}
                <Badge variant="outline" className="bg-white/60">
                  <Calendar className="h-3.5 w-3.5 mr-1" />
                  {lastUpdate.toLocaleString("es-PE")}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {!selectedEstacionId ? (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Estaciones de Monitoreo</h3>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={loadEstaciones} disabled={isLoadingData}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoadingData ? "animate-spin" : ""}`} />
                  Actualizar
                </Button>

                {isPublicMode && (
                  <Button size="sm" onClick={() => setShowLoginModal(true)}>
                    <LogIn className="h-4 w-4 mr-2" />
                    Iniciar sesión
                  </Button>
                )}
              </div>
            </div>

            {estaciones.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No hay estaciones de monitoreo disponibles</p>
                  {isPublicMode && (
                    <p className="text-xs mt-2">
                      Si tu API requiere autenticación para /stations, inicia sesión para ver los datos.
                    </p>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {estaciones.map((estacion) => (
                  <StationCard
                    key={estacion.id}
                    station={estacion}
                    onViewSensors={handleViewStationSensors}
                    onViewLocation={handleViewStationLocation}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <Button
                variant="ghost"
                onClick={() => setSelectedEstacionId(null)}
                className="text-blue-600 hover:text-blue-700"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver
              </Button>

              {isPublicMode && (
                <Button variant="outline" size="sm" onClick={() => setShowLoginModal(true)}>
                  <LogIn className="h-4 w-4 mr-2" />
                  Iniciar sesión
                </Button>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold mb-2">{selectedStation?.nombre || "Estación"}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                  <MapPin className="h-4 w-4" />
                  {selectedStation?.latitud && selectedStation?.longitud ? (
                    <span>
                      Lat: {Number.parseFloat(String(selectedStation.latitud)).toFixed(4)}, Lon:{" "}
                      {Number.parseFloat(String(selectedStation.longitud)).toFixed(4)}
                    </span>
                  ) : (
                    <span>Sin coordenadas GPS</span>
                  )}
                </div>
              </div>
            </div>

            {renderSensors()}
          </div>
        )}
      </div>
    )
  }

  const renderContent = () => {
    switch (activeView) {
      case "map":
        return <ZoneMap onBackToDashboard={() => setActiveView("dashboard")} />
      case "alerts":
        return <AlertsSystemAdmin onBackToDashboard={() => setActiveView("dashboard")} />
      case "zones":
        return <ZonesManagement onBackToDashboard={() => setActiveView("dashboard")} />
      case "parcels":
        return <ParcelsManagement onBackToDashboard={() => setActiveView("dashboard")} />
      case "stations":
        return <StationsManagement onBackToDashboard={() => setActiveView("dashboard")} />
      case "sensor-charts":
        return (
          <SensorChartsView
            selectedSensor={selectedSensorForHistory}
            selectedParcela={selectedSensorForHistory?.parcela_id?.toString()}
            parcelaData={undefined}
            onBackToDashboard={() => {
              setActiveView("dashboard")
              setSelectedSensorForHistory(null)
            }}
          />
        )
      case "sensor-comparison":
        return <SensorComparison onBackToDashboard={() => setActiveView("dashboard")} />
      case "users":
        return hasPermission("users:manage") ? <UsersManagement onBackToDashboard={() => setActiveView("dashboard")} /> : null
      case "permissions":
        return hasPermission("users:manage") ? <PermissionsManagement onBackToDashboard={() => setActiveView("dashboard")} /> : null
      case "team":
        return hasPermission("manage_users") ? <TeamAdministration onBackToDashboard={() => setActiveView("dashboard")} /> : null
      case "access":
        return hasPermission("manage_users") ? <AccessControl onBackToDashboard={() => setActiveView("dashboard")} /> : null
      case "audit-logs":
        return hasPermission("logs:view") ? <AuditLogs onBackToDashboard={() => setActiveView("dashboard")} /> : null
      default:
        return renderDashboardMain()
    }
  }

  if (!isAuthenticated) {
    if (!isPublicMode) {
      return (
        <>
          <CesalLoginLanding
            onLogin={() => setShowLoginModal(true)}
            onExplorePublic={() => {
              setIsPublicMode(true)
              setActiveView("dashboard")
            }}
          />
          <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
        </>
      )
    }

    // ✅ Public mode header: fully responsive, no overflow
    return (
      <div className="min-h-screen bg-background overflow-x-hidden">
        <header className="border-b px-4 py-3 sm:py-0 sm:h-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2 sm:h-full">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Leaf className="h-5 w-5 text-green-600 shrink-0" />
              <h1 className="font-semibold truncate">CESAL Dashboard</h1>
              <Badge variant="outline" className="ml-1 shrink-0">
                <Eye className="h-3.5 w-3.5 mr-1" />
                Público
              </Badge>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <LiveClock />

              <div className="grid grid-cols-2 gap-2 w-full sm:w-auto sm:flex sm:items-center sm:gap-2">
                <Button variant="outline" className="w-full sm:w-auto" onClick={() => setIsPublicMode(false)}>
                  <span className="sm:hidden">Login</span>
                  <span className="hidden sm:inline">← Volver al login</span>
                </Button>

                <Button className="w-full sm:w-auto" onClick={() => setShowLoginModal(true)}>
                  <LogIn className="h-4 w-4 mr-2 shrink-0" />
                  <span className="sm:hidden">Entrar</span>
                  <span className="hidden sm:inline">Iniciar sesión</span>
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 space-y-4 p-4 pt-6">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
              <p className="text-muted-foreground">Monitoreo en tiempo real (modo público: solo lectura)</p>
            </div>
            <Button variant="outline" size="sm" onClick={loadEstaciones} disabled={isLoadingData} className="shrink-0">
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoadingData ? "animate-spin" : ""}`} />
              Actualizar
            </Button>
          </div>

          {lastUpdate && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
              <Calendar className="h-4 w-4" />
              Última actualización: {lastUpdate.toLocaleString("es-PE")}
            </div>
          )}

          {renderDashboardMain()}

          <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
        </div>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <AppSidebar activeView={activeView} onViewChange={setActiveView} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <div className="flex items-center gap-2 flex-1">
            <Leaf className="h-5 w-5 text-green-600" />
            <h1 className="font-semibold">CESAL Dashboard</h1>
          </div>
          <LiveClock />
          <UserMenu />
        </header>

        <ConnectionStatusBanner />

        <div className="flex-1 space-y-4 p-4 pt-6">
          {activeView !== "dashboard" && (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight">{getViewTitle(activeView)}</h2>
                  <p className="text-muted-foreground">
                    {activeView === "zones" && "Gestión de zonas de cultivo"}
                    {activeView === "parcels" && "Gestión de parcelas"}
                    {activeView === "stations" && "Gestión de estaciones de monitoreo"}
                    {activeView === "sensor-charts" && "Visualización de datos de sensores"}
                    {activeView === "sensor-comparison" && "Comparación entre sensores"}
                    {activeView === "map" && "Mapa interactivo de zonas"}
                    {activeView === "alerts" && "Sistema completo de alertas: activas, configuradas y notificaciones"}
                    {activeView === "users" && "Gestión de usuarios del sistema"}
                    {activeView === "permissions" && "Gestión de permisos"}
                    {activeView === "team" && "Administración del equipo"}
                    {activeView === "access" && "Control de acceso"}
                    {activeView === "audit-logs" && "Registro de actividades del sistema"}
                  </p>
                </div>

                {activeView === "sensor-charts" && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setActiveView("dashboard")
                      setSelectedSensorForHistory(null)
                    }}
                  >
                    ← Volver al Dashboard
                  </Button>
                )}
              </div>

              {renderContent()}
            </>
          )}

          {activeView === "dashboard" && (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                  <p className="text-muted-foreground">Monitoreo en tiempo real de sensores agrícolas</p>
                </div>

                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" onClick={loadEstaciones} disabled={isLoadingData}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${isLoadingData ? "animate-spin" : ""}`} />
                    Actualizar
                  </Button>
                </div>
              </div>

              {lastUpdate && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                  <Calendar className="h-4 w-4" />
                  Última actualización: {lastUpdate.toLocaleString("es-PE")}
                </div>
              )}

              {renderContent()}
            </>
          )}
        </div>

        <DroneImageViewer
          imageId={selectedDroneImageId}
          isOpen={showDroneViewer}
          onClose={() => {
            setShowDroneViewer(false)
            setSelectedDroneImageId(null)
          }}
        />
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function CESALDashboard() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  )
}

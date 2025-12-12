"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MapPin, Activity, Clock } from "lucide-react"
import { format, differenceInMinutes, differenceInHours, differenceInDays } from "date-fns"
import { es } from "date-fns/locale"
import { useEffect, useRef, useState } from "react"

interface StationCardProps {
  station: {
    id: number
    nombre: string
    codigo: string
    parcela_id: number
    parcela_nombre?: string
    zona_nombre?: string
    latitud?: number | string
    longitud?: number | string
    altitud?: number
    ultima_lectura?: string
    estado?: string
    nivel_bateria?: number
    intensidad_senal?: number
    total_sensores?: number
  }
  onViewSensors: (stationId: number) => void
  onViewLocation: (stationId: number, lat: number, lng: number) => void
}

export function StationCard({ station, onViewSensors, onViewLocation }: StationCardProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletMapRef = useRef<any>(null)
  const [mapLoaded, setMapLoaded] = useState(false)

  const lat = station.latitud ? Number(station.latitud) : null
  const lng = station.longitud ? Number(station.longitud) : null

  useEffect(() => {
    if (!mapRef.current || !lat || !lng || isNaN(lat) || isNaN(lng)) return
    if (leafletMapRef.current) return // Already initialized

    const initMap = async () => {
      try {
        const L = (await import("leaflet")).default

        // Import CSS
        const link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        document.head.appendChild(link)

        // Fix Leaflet default icon issue
        delete (L.Icon.Default.prototype as any)._getIconUrl
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
          iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
          shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        })

        const map = L.map(mapRef.current, {
          center: [lat, lng],
          zoom: 14,
          zoomControl: false,
          dragging: false,
          scrollWheelZoom: false,
          doubleClickZoom: false,
          touchZoom: false,
        })

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap",
        }).addTo(map)

        L.marker([lat, lng]).addTo(map).bindPopup(`<b>${station.nombre}</b><br>${station.codigo}`)

        leafletMapRef.current = map
        setMapLoaded(true)
      } catch (error) {
        console.error("[v0] Error loading Leaflet map:", error)
      }
    }

    initMap()

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove()
        leafletMapRef.current = null
      }
    }
  }, [lat, lng, station.nombre, station.codigo])

  const getStatusColor = () => {
    if (!station.ultima_lectura) return "red"

    const lastReading = new Date(station.ultima_lectura)
    const now = new Date()
    const minutesDiff = differenceInMinutes(now, lastReading)

    if (minutesDiff <= 20) return "green"
    if (differenceInDays(now, lastReading) < 1) return "yellow"
    return "red"
  }

  const getStatusText = () => {
    if (!station.ultima_lectura) return "Sin datos"

    const lastReading = new Date(station.ultima_lectura)
    const now = new Date()
    const minutesDiff = differenceInMinutes(now, lastReading)

    if (minutesDiff <= 20) return "En línea"
    if (differenceInDays(now, lastReading) < 1) return "Datos recientes"
    return "Desconectado"
  }

  const getTimeAgo = () => {
    if (!station.ultima_lectura) return "Nunca"

    const lastReading = new Date(station.ultima_lectura)
    const now = new Date()
    const minutesDiff = differenceInMinutes(now, lastReading)
    const hoursDiff = differenceInHours(now, lastReading)
    const daysDiff = differenceInDays(now, lastReading)

    if (minutesDiff < 1) return "Hace menos de 1 min"
    if (minutesDiff < 60) return `Hace ${minutesDiff} min`
    if (hoursDiff < 24) return `Hace ${hoursDiff} h`
    return `Hace ${daysDiff} días`
  }

  const statusColor = getStatusColor()
  const statusBgColor =
    statusColor === "green" ? "bg-green-100" : statusColor === "yellow" ? "bg-yellow-100" : "bg-red-100"
  const statusTextColor =
    statusColor === "green" ? "text-green-800" : statusColor === "yellow" ? "text-yellow-800" : "text-red-800"
  const statusDotColor =
    statusColor === "green" ? "bg-green-500" : statusColor === "yellow" ? "bg-yellow-500" : "bg-red-500"

  return (
    <Card className="hover:shadow-lg transition-shadow bg-white">
      <CardHeader className="pb-3 bg-white">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              Estación {station.id}
            </CardTitle>
            <div className="text-sm text-muted-foreground mt-1">{station.nombre}</div>
            <div className="text-xs text-muted-foreground">Código: {station.codigo}</div>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${statusBgColor}`}>
            <div className={`w-2 h-2 rounded-full ${statusDotColor} animate-pulse`} />
            <span className={`text-xs font-medium ${statusTextColor}`}>{getStatusText()}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 bg-white">
        {/* Location info */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="w-4 h-4 text-gray-500" />
            <span className="font-medium">Zona:</span>
            <span className="text-muted-foreground">{station.zona_nombre || "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="w-4 h-4 text-gray-500" />
            <span className="font-medium">Parcela:</span>
            <span className="text-muted-foreground">{station.parcela_nombre || "N/A"}</span>
          </div>
          {lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng) && (
            <div className="flex items-center gap-2 text-sm bg-gray-50 px-3 py-2 rounded">
              <MapPin className="w-4 h-4 text-blue-500" />
              <span className="font-mono text-xs">
                {lat.toFixed(6)}, {lng.toFixed(6)}
              </span>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-blue-500" />
            <div>
              <div className="text-xs text-muted-foreground">Última lectura</div>
              <div className="font-medium">{getTimeAgo()}</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Activity className="w-4 h-4 text-green-500" />
            <div>
              <div className="text-xs text-muted-foreground">Sensores</div>
              <div className="font-medium">{station.total_sensores || 0}</div>
            </div>
          </div>
        </div>

        {/* Last reading timestamp */}
        {station.ultima_lectura && (
          <div className="text-xs text-muted-foreground bg-gray-50 px-3 py-2 rounded">
            {format(new Date(station.ultima_lectura), "dd/MM/yyyy HH:mm:ss", { locale: es })}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-2 pt-2">
          <Button onClick={() => onViewSensors(station.id)} className="flex-1" variant="default">
            <Activity className="w-4 h-4 mr-2" />
            Ver Sensores
          </Button>
          {lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng) && (
            <Button onClick={() => onViewLocation(station.id, lat, lng)} variant="outline" className="flex-1">
              <MapPin className="w-4 h-4 mr-2" />
              Ver Mapa
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

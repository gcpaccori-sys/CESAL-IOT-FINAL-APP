"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { MapPin, Navigation } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useEffect, useRef, useState } from "react"

interface StationLocationModalProps {
  isOpen: boolean
  onClose: () => void
  station: {
    nombre: string
    codigo: string
    latitud: number | string
    longitud: number | string
    altitud?: number
    zona_nombre?: string
    parcela_nombre?: string
  } | null
}

export function StationLocationModal({ isOpen, onClose, station }: StationLocationModalProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletMapRef = useRef<any>(null)
  const [mapLoaded, setMapLoaded] = useState(false)

  const lat = station?.latitud ? Number(station.latitud) : null
  const lng = station?.longitud ? Number(station.longitud) : null

  useEffect(() => {
    if (!isOpen || !mapRef.current || !lat || !lng || isNaN(lat) || isNaN(lng)) return

    const initMap = async () => {
      try {
        // Clean up existing map
        if (leafletMapRef.current) {
          leafletMapRef.current.remove()
          leafletMapRef.current = null
        }

        const L = (await import("leaflet")).default

        // Import CSS
        const link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        if (!document.querySelector(`link[href="${link.href}"]`)) {
          document.head.appendChild(link)
        }

        // Fix Leaflet default icon issue
        delete (L.Icon.Default.prototype as any)._getIconUrl
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
          iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
          shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        })

        const map = L.map(mapRef.current, {
          center: [lat, lng],
          zoom: 15,
        })

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 19,
        }).addTo(map)

        L.marker([lat, lng]).addTo(map).bindPopup(`<b>${station?.nombre}</b><br>${station?.codigo}`).openPopup()

        leafletMapRef.current = map
        setMapLoaded(true)

        // Force map to resize after modal animation
        setTimeout(() => {
          map.invalidateSize()
        }, 300)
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
      setMapLoaded(false)
    }
  }, [isOpen, lat, lng, station?.nombre, station?.codigo])

  if (!station || !lat || !lng || isNaN(lat) || isNaN(lng)) return null

  const openInGoogleMaps = () => {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, "_blank")
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            Ubicación: {station.nombre}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex gap-2">
            <Badge variant="outline">{station.codigo}</Badge>
            {station.zona_nombre && <Badge variant="secondary">{station.zona_nombre}</Badge>}
            {station.parcela_nombre && <Badge variant="secondary">{station.parcela_nombre}</Badge>}
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Latitud:</span>
              <span className="ml-2 font-mono">{lat.toFixed(6)}</span>
            </div>
            <div>
              <span className="font-medium">Longitud:</span>
              <span className="ml-2 font-mono">{lng.toFixed(6)}</span>
            </div>
            {station.altitud && (
              <div>
                <span className="font-medium">Altitud:</span>
                <span className="ml-2">{station.altitud} msnm</span>
              </div>
            )}
          </div>

          <div className="relative h-96 bg-gray-100 rounded-lg overflow-hidden border">
            <div ref={mapRef} className="w-full h-full" />
            {!mapLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                <div className="text-sm text-muted-foreground">Cargando mapa...</div>
              </div>
            )}
          </div>

          <Button onClick={openInGoogleMaps} className="w-full">
            <Navigation className="w-4 h-4 mr-2" />
            Abrir en Google Maps
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

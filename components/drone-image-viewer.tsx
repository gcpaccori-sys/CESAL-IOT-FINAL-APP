"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  X,
  ZoomIn,
  ZoomOut,
  Maximize,
  Minimize,
  RotateCcw,
  Download,
  Info,
  MapPin,
  Calendar,
  Camera,
  Ruler,
  RefreshCw,
} from "lucide-react"

interface DroneImageViewerProps {
  imageId: number | null
  isOpen: boolean
  onClose: () => void
}

interface DroneImageData {
  id: number
  nombre: string
  descripcion: string
  fecha_captura_formatted: string
  latitud: number | null
  longitud: number | null
  altitud_vuelo: number | null
  condiciones_climaticas: string
  equipo_usado: string
  resolucion_original: string
  bounds_norte: number
  bounds_sur: number
  bounds_este: number
  bounds_oeste: number
  zoom_min: number
  zoom_max: number
}

export function DroneImageViewer({ imageId, isOpen, onClose }: DroneImageViewerProps) {
  const [imageData, setImageData] = useState<DroneImageData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showInfo, setShowInfo] = useState(true)
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletMapRef = useRef<any>(null)

  useEffect(() => {
    if (isOpen && imageId) {
      loadImageData()
    }
  }, [isOpen, imageId])

  useEffect(() => {
    if (isOpen && imageData && mapRef.current) {
      initializeMap()
    }

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove()
        leafletMapRef.current = null
      }
    }
  }, [isOpen, imageData])

  const loadImageData = async () => {
    if (!imageId) return

    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/drone-images/get-images.php?id=${imageId}`)
      const data = await response.json()

      if (data.success && data.data.length > 0) {
        setImageData(data.data[0])
      } else {
        setError("No se pudo cargar la información de la imagen")
      }
    } catch (err) {
      setError("Error al cargar los datos de la imagen")
    } finally {
      setLoading(false)
    }
  }

  const initializeMap = async () => {
    if (!imageData || !mapRef.current) return

    try {
      // Importar Leaflet dinámicamente
      const L = await import("leaflet")
      await import("leaflet/dist/leaflet.css")

      // Limpiar mapa existente
      if (leafletMapRef.current) {
        leafletMapRef.current.remove()
      }

      // Configurar bounds de la imagen
      const bounds = [
        [imageData.bounds_sur, imageData.bounds_oeste],
        [imageData.bounds_norte, imageData.bounds_este],
      ]

      // Crear mapa
      const map = L.map(mapRef.current, {
        crs: L.CRS.Simple,
        minZoom: imageData.zoom_min,
        maxZoom: imageData.zoom_max,
        zoomControl: false,
      })

      // Añadir controles de zoom personalizados
      L.control
        .zoom({
          position: "topright",
        })
        .addTo(map)

      // Crear capa de tiles personalizada
      const tileLayer = L.tileLayer(`/api/drone-images/get-tiles.php?imagen_id=${imageData.id}&z={z}&x={x}&y={y}`, {
        attribution: `© ${imageData.nombre}`,
        tileSize: 256,
        noWrap: true,
        bounds: bounds,
      })

      tileLayer.addTo(map)

      // Ajustar vista inicial
      map.fitBounds(bounds)

      // Añadir marcador en el centro si hay coordenadas
      if (imageData.latitud && imageData.longitud) {
        const marker = L.marker([imageData.latitud, imageData.longitud])
          .addTo(map)
          .bindPopup(
            `<strong>${imageData.nombre}</strong><br/>
             Lat: ${imageData.latitud}<br/>
             Lng: ${imageData.longitud}<br/>
             Altitud: ${imageData.altitud_vuelo}m`,
          )
      }

      // Eventos del mapa
      map.on("zoomend", () => {
        console.log("Zoom level:", map.getZoom())
      })

      map.on("moveend", () => {
        console.log("Map bounds:", map.getBounds())
      })

      leafletMapRef.current = map
    } catch (err) {
      console.error("Error inicializando mapa:", err)
      setError("Error al cargar el visor de imágenes")
    }
  }

  const handleZoomIn = () => {
    if (leafletMapRef.current) {
      leafletMapRef.current.zoomIn()
    }
  }

  const handleZoomOut = () => {
    if (leafletMapRef.current) {
      leafletMapRef.current.zoomOut()
    }
  }

  const handleResetView = () => {
    if (leafletMapRef.current && imageData) {
      const bounds = [
        [imageData.bounds_sur, imageData.bounds_oeste],
        [imageData.bounds_norte, imageData.bounds_este],
      ]
      leafletMapRef.current.fitBounds(bounds)
    }
  }

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
  }

  const handleDownload = () => {
    if (imageData) {
      // Implementar descarga de la imagen original
      window.open(`/api/drone-images/download.php?id=${imageData.id}`, "_blank")
    }
  }

  if (!isOpen) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={`${
          isFullscreen ? "max-w-[100vw] max-h-[100vh] w-full h-full" : "max-w-7xl max-h-[90vh]"
        } p-0 overflow-hidden`}
      >
        {loading ? (
          <div className="flex items-center justify-center h-96">
            <RefreshCw className="w-8 h-8 animate-spin mr-3" />
            <span>Cargando imagen...</span>
          </div>
        ) : error ? (
          <div className="p-6">
            <Alert className="border-red-200 bg-red-50">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        ) : imageData ? (
          <div className="flex flex-col h-full">
            {/* Header */}
            <DialogHeader className="flex-shrink-0 p-4 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <DialogTitle className="text-xl">{imageData.nombre}</DialogTitle>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {imageData.fecha_captura_formatted}
                    </div>
                    {imageData.latitud && imageData.longitud && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {imageData.latitud.toFixed(4)}, {imageData.longitud.toFixed(4)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setShowInfo(!showInfo)}>
                    <Info className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleDownload}>
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={toggleFullscreen}>
                    {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                  </Button>
                  <Button variant="outline" size="sm" onClick={onClose}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </DialogHeader>

            {/* Content */}
            <div className="flex flex-1 overflow-hidden">
              {/* Map Container */}
              <div className="flex-1 relative">
                <div ref={mapRef} className="w-full h-full" />

                {/* Map Controls */}
                <div className="absolute top-4 left-4 flex flex-col gap-2 z-[1000]">
                  <Button size="sm" variant="outline" className="bg-white" onClick={handleZoomIn}>
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" className="bg-white" onClick={handleZoomOut}>
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" className="bg-white" onClick={handleResetView}>
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>

                {/* Scale/Info Overlay */}
                <div className="absolute bottom-4 left-4 bg-white bg-opacity-90 rounded-lg p-2 text-xs z-[1000]">
                  <div className="flex items-center gap-2">
                    <Ruler className="w-3 h-3" />
                    <span>Resolución: {imageData.resolucion_original}</span>
                  </div>
                </div>
              </div>

              {/* Info Panel */}
              {showInfo && (
                <div className="w-80 border-l bg-gray-50 overflow-y-auto">
                  <Card className="m-4 border-0 shadow-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Camera className="w-4 h-4" />
                        Información de la Imagen
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {imageData.descripcion && (
                        <div>
                          <h4 className="font-medium text-sm mb-1">Descripción</h4>
                          <p className="text-sm text-gray-700">{imageData.descripcion}</p>
                        </div>
                      )}

                      <Separator />

                      <div className="space-y-3">
                        <h4 className="font-medium text-sm">Datos Técnicos</h4>

                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="font-medium">Resolución:</span>
                            <br />
                            {imageData.resolucion_original}
                          </div>
                          {imageData.altitud_vuelo && (
                            <div>
                              <span className="font-medium">Altitud:</span>
                              <br />
                              {imageData.altitud_vuelo}m
                            </div>
                          )}
                        </div>

                        {imageData.equipo_usado && (
                          <div>
                            <span className="font-medium text-xs">Equipo:</span>
                            <br />
                            <span className="text-xs">{imageData.equipo_usado}</span>
                          </div>
                        )}

                        {imageData.condiciones_climaticas && (
                          <div>
                            <span className="font-medium text-xs">Condiciones:</span>
                            <br />
                            <span className="text-xs">{imageData.condiciones_climaticas}</span>
                          </div>
                        )}
                      </div>

                      <Separator />

                      <div className="space-y-3">
                        <h4 className="font-medium text-sm">Ubicación</h4>

                        {imageData.latitud && imageData.longitud ? (
                          <div className="space-y-2 text-xs">
                            <div>
                              <span className="font-medium">Coordenadas:</span>
                              <br />
                              Lat: {imageData.latitud.toFixed(6)}
                              <br />
                              Lng: {imageData.longitud.toFixed(6)}
                            </div>

                            <div>
                              <span className="font-medium">Bounds:</span>
                              <br />
                              N: {imageData.bounds_norte.toFixed(6)}
                              <br />
                              S: {imageData.bounds_sur.toFixed(6)}
                              <br />
                              E: {imageData.bounds_este.toFixed(6)}
                              <br />
                              O: {imageData.bounds_oeste.toFixed(6)}
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-gray-500">No hay datos de ubicación</p>
                        )}
                      </div>

                      <Separator />

                      <div className="space-y-3">
                        <h4 className="font-medium text-sm">Configuración del Visor</h4>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="font-medium">Zoom Min:</span>
                            <br />
                            {imageData.zoom_min}
                          </div>
                          <div>
                            <span className="font-medium">Zoom Max:</span>
                            <br />
                            {imageData.zoom_max}
                          </div>
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">Estado</h4>
                        <Badge className="bg-green-100 text-green-800">Listo para visualizar</Badge>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="m-4 border-0 shadow-sm">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Controles</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="text-xs space-y-1">
                        <p>
                          <strong>Zoom:</strong> Rueda del mouse o botones +/-
                        </p>
                        <p>
                          <strong>Pan:</strong> Arrastrar con el mouse
                        </p>
                        <p>
                          <strong>Reset:</strong> Botón de reinicio para vista completa
                        </p>
                        <p>
                          <strong>Fullscreen:</strong> Botón de maximizar
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

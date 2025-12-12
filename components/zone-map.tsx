"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Leaf,
  AlertTriangle,
  XCircle,
  Ruler,
  Layers,
  Navigation,
  Radio,
  WifiOff,
  Loader2,
  MapPin,
  ArrowLeft,
} from "lucide-react"
import { useApi } from "@/hooks/use-api"

interface Point {
  lat: number
  lng: number
}

interface Station {
  id: number
  nombre: string
  codigo: string
  parcela_id: number
  parcela_nombre: string
  zona_nombre: string
  latitud: number
  longitud: number
  altitud: number
  estado: "online" | "offline" | "warning"
  nivel_bateria: number
  intensidad_senal: number
  ultima_lectura?: string
  total_sensores: number
}

interface Parcel {
  id: number
  nombre: string
  zona_id: number
  zona_nombre: string
  coordenadas_gps: Point[]
  area_hectareas: number
  tipo_cultivo: string
  estado: string
}

interface Zone {
  id: number
  nombre: string
  descripcion: string
  cultivo: string
  area_hectareas: number
  altitud: number
  distrito: string
  region: string
  estado: string
  color: string
  created_at?: string
  updated_at?: string
}

interface ZoneMapProps {
  onBackToDashboard?: () => void
}

const toNumber = (value: any): number => {
  if (typeof value === "number") return value
  if (typeof value === "string") return Number.parseFloat(value) || 0
  return 0
}

const extractArray = (res: any): any[] => {
  // Soporta:
  // 1) [ ... ]
  // 2) { success, data: [ ... ] }
  // 3) { data: { data: [ ... ] } } (por si tu wrapper anida)
  if (Array.isArray(res)) return res
  if (Array.isArray(res?.data)) return res.data
  if (Array.isArray(res?.data?.data)) return res.data.data
  return []
}

const normalizePoint = (p: any): Point => {
  // Soporta {lat,lng} o {latitud,longitud}
  const lat = toNumber(p?.lat ?? p?.latitud)
  const lng = toNumber(p?.lng ?? p?.longitud)
  return { lat, lng }
}

declare global {
  interface Window {
    L?: any
    __leafletLoaderPromise__?: Promise<any>
  }
}

const ensureLeaflet = (): Promise<any> => {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"))
  if (window.L) return Promise.resolve(window.L)
  if (window.__leafletLoaderPromise__) return window.__leafletLoaderPromise__

  window.__leafletLoaderPromise__ = new Promise((resolve, reject) => {
    // CSS
    const cssId = "leaflet-css"
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link")
      link.id = cssId
      link.rel = "stylesheet"
      link.href = "https://unpkg.com/leaflet@1.9.3/dist/leaflet.css"
      document.head.appendChild(link)
    }

    // JS
    const scriptId = "leaflet-js"
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null
    if (existing) {
      const t0 = Date.now()
      const tick = () => {
        if (window.L) return resolve(window.L)
        if (Date.now() - t0 > 15000) return reject(new Error("Leaflet load timeout"))
        requestAnimationFrame(tick)
      }
      tick()
      return
    }

    const script = document.createElement("script")
    script.id = scriptId
    script.src = "https://unpkg.com/leaflet@1.9.3/dist/leaflet.js"
    script.async = true
    script.onload = () => (window.L ? resolve(window.L) : reject(new Error("Leaflet loaded but window.L missing")))
    script.onerror = () => reject(new Error("Failed to load Leaflet"))
    document.head.appendChild(script)
  })

  return window.__leafletLoaderPromise__
}

export function ZoneMap({ onBackToDashboard }: ZoneMapProps) {
  const api = useApi()
  const { zones, parcels, stations } = api

  // Guardar clients en ref para que NO disparen useEffect por cambio de referencia
  const apiRef = useRef({ zones, parcels, stations })
  useEffect(() => {
    apiRef.current = { zones, parcels, stations }
  }, [zones, parcels, stations])

  // Datos
  const [zonesData, setZonesData] = useState<Zone[]>([])
  const [parcelsData, setParcelsData] = useState<Parcel[]>([])
  const [stationsData, setStationsData] = useState<Station[]>([])

  // UI estado
  const [activeTab, setActiveTab] = useState("map")
  const [dataLoading, setDataLoading] = useState(false)
  const [dataError, setDataError] = useState<string | null>(null)

  // Leaflet estado
  const [leafletReady, setLeafletReady] = useState(false)
  const [mapReady, setMapReady] = useState(false)

  // Refs Leaflet
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const parcelsLayerRef = useRef<any>(null)
  const stationsLayerRef = useRef<any>(null)
  const hasFittedOnceRef = useRef(false)

  // Anti-loop / anti-spam de requests
  const inFlightRef = useRef(false)
  const lastFetchAtRef = useRef(0)

  const loadData = useCallback(async () => {
    // throttle: no permitas re-fetch en menos de 2s (por si algo llama doble)
    const now = Date.now()
    if (inFlightRef.current) return
    if (now - lastFetchAtRef.current < 2000) return

    inFlightRef.current = true
    lastFetchAtRef.current = now
    setDataLoading(true)
    setDataError(null)

    try {
      const { zones, parcels, stations } = apiRef.current

      const [zonesRes, parcelsRes, stationsRes] = await Promise.all([
        zones.getList(),
        parcels.getList(),
        stations.getList(),
      ])

      const z = extractArray(zonesRes) as Zone[]
      const pRaw = extractArray(parcelsRes)
      const sRaw = extractArray(stationsRes)

      setZonesData(z)

      const processedParcels: Parcel[] = pRaw
        .map((parcel: any) => {
          let coords: any[] = []
          if (parcel.coordenadas_gps) {
            try {
              coords =
                typeof parcel.coordenadas_gps === "string" ? JSON.parse(parcel.coordenadas_gps) : parcel.coordenadas_gps
            } catch {
              coords = []
            }
          }

          const norm = Array.isArray(coords) ? coords.map(normalizePoint).filter((c) => c.lat !== 0 && c.lng !== 0) : []
          return { ...parcel, coordenadas_gps: norm }
        })
        .filter((p: any) => p.coordenadas_gps && p.coordenadas_gps.length >= 3)

      setParcelsData(processedParcels)

      const processedStations: Station[] = sRaw.map((st: any) => {
        const battery = toNumber(st.nivel_bateria)
        const apiEstado = String(st.estado || "").toLowerCase()
        const estado: Station["estado"] = apiEstado === "online" ? "online" : battery < 30 ? "warning" : "offline"
        return { ...st, estado }
      })

      setStationsData(processedStations)
    } catch (err: any) {
      console.error(err)
      setDataError(err?.message || "Error cargando datos del mapa")
    } finally {
      inFlightRef.current = false
      setDataLoading(false)
    }
  }, [])

  // Cargar datos SOLO una vez al montar (no depende de zones/parcels/stations)
  useEffect(() => {
    loadData()
  }, [loadData])

  // Init mapa una sola vez
  const initMapIfNeeded = useCallback(async () => {
    if (typeof window === "undefined") return
    if (!mapRef.current) return
    if (mapInstanceRef.current) return

    try {
      const L = await ensureLeaflet()
      setLeafletReady(true)

      // safety: borrar id interno si algo raro pasó antes
      try {
        // @ts-ignore
        if ((mapRef.current as any)._leaflet_id) delete (mapRef.current as any)._leaflet_id
      } catch {}

      const map = L.map(mapRef.current, {
        center: [-13.635, -72.881],
        zoom: 13,
        zoomControl: true,
        attributionControl: true,
      })

      const osmLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      })

      const satelliteLayer = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { attribution: "© Esri", maxZoom: 19 },
      )

      const terrainLayer = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenTopoMap contributors",
        maxZoom: 17,
      })

      osmLayer.addTo(map)
      L.control.layers({ Mapa: osmLayer, Satélite: satelliteLayer, Terreno: terrainLayer }).addTo(map)

      parcelsLayerRef.current = L.layerGroup().addTo(map)
      stationsLayerRef.current = L.layerGroup().addTo(map)

      mapInstanceRef.current = map
      setMapReady(true)

      requestAnimationFrame(() => {
        try {
          map.invalidateSize(true)
        } catch {}
      })
    } catch (e) {
      console.error("Leaflet init error:", e)
      setLeafletReady(false)
      setMapReady(false)
    }
  }, [])

  useEffect(() => {
    initMapIfNeeded()
  }, [initMapIfNeeded])

  // Fix tab
  useEffect(() => {
    if (activeTab !== "map") return
    const map = mapInstanceRef.current
    if (!map) return
    const t = setTimeout(() => {
      try {
        map.invalidateSize(true)
      } catch {}
    }, 80)
    return () => clearTimeout(t)
  }, [activeTab])

  const updateMapElements = useCallback(() => {
    const map = mapInstanceRef.current
    // @ts-ignore
    const L = typeof window !== "undefined" ? window.L : null
    if (!map || !L) return
    if (!parcelsLayerRef.current || !stationsLayerRef.current) return

    parcelsLayerRef.current.clearLayers()
    stationsLayerRef.current.clearLayers()

    const boundsFeatures: any[] = []
    const colors = ["#10B981", "#F59E0B", "#8B5CF6", "#EF4444", "#3B82F6", "#F97316"]

    parcelsData.forEach((parcel, index) => {
      if (!parcel.coordenadas_gps || parcel.coordenadas_gps.length < 3) return
      const coordinates = parcel.coordenadas_gps.map((c) => [toNumber(c.lat), toNumber(c.lng)])
      const color = colors[index % colors.length]

      const polygon = L.polygon(coordinates, {
        color,
        fillColor: color,
        fillOpacity: 0.3,
        weight: 2,
      })

      polygon.bindPopup(`
        <div style="padding:8px;">
          <div style="font-weight:700;">${parcel.nombre}</div>
          <div style="font-size:12px;">Zona: ${parcel.zona_nombre}</div>
          <div style="font-size:12px;color:#6b7280;">Cultivo: ${parcel.tipo_cultivo || "N/A"}</div>
          <div style="font-size:12px;color:#6b7280;">Área: ${toNumber(parcel.area_hectareas).toFixed(1)} ha</div>
          <div style="font-size:12px;color:#6b7280;">Puntos GPS: ${parcel.coordenadas_gps.length}</div>
        </div>
      `)

      polygon.addTo(parcelsLayerRef.current)
      boundsFeatures.push(polygon)
    })

    stationsData.forEach((station) => {
      const lat = toNumber(station.latitud)
      const lng = toNumber(station.longitud)
      if (!lat || !lng) return

      let iconHtml = ""
      if (station.estado === "online") {
        iconHtml = `
          <div class="relative">
            <div class="w-8 h-8 bg-green-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center animate-pulse">
              <div class="w-4 h-4 bg-white rounded-full"></div>
            </div>
            <div class="absolute inset-0 w-8 h-8 bg-green-400 rounded-full animate-ping opacity-75"></div>
          </div>
        `
      } else if (station.estado === "warning") {
        iconHtml = `
          <div class="w-8 h-8 bg-yellow-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
            <div class="w-4 h-4 bg-white rounded-full"></div>
          </div>
        `
      } else {
        iconHtml = `
          <div class="w-8 h-8 bg-red-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center relative">
            <div class="w-4 h-4 bg-white rounded-full"></div>
            <div class="absolute inset-0 flex items-center justify-center">
              <div class="w-6 h-0.5 bg-white transform rotate-45"></div>
              <div class="w-6 h-0.5 bg-white transform -rotate-45 absolute"></div>
            </div>
          </div>
        `
      }

      const customIcon = L.divIcon({
        html: iconHtml,
        className: "custom-marker",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      })

      const marker = L.marker([lat, lng], { icon: customIcon })

      marker.bindPopup(`
        <div style="padding:8px;">
          <div style="font-weight:700;">${station.nombre}</div>
          <div style="font-size:12px;">Código: ${station.codigo}</div>
          <div style="font-size:12px;margin-bottom:6px;">Estado: ${
            station.estado === "online" ? "En línea" : station.estado === "warning" ? "Alerta" : "Desconectada"
          }</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11px;">
            <div>Parcela: ${station.parcela_nombre}</div>
            <div>Zona: ${station.zona_nombre}</div>
            <div>Altitud: ${toNumber(station.altitud)}m</div>
            <div>Sensores: ${station.total_sensores}</div>
          </div>
          <div style="font-size:11px;color:#6b7280;margin-top:6px;">
            ${lat.toFixed(6)}°, ${lng.toFixed(6)}°
          </div>
        </div>
      `)

      marker.addTo(stationsLayerRef.current)
      boundsFeatures.push(marker)
    })

    // Fit SOLO una vez (evita saltos)
    if (!hasFittedOnceRef.current && boundsFeatures.length > 0) {
      const fg = L.featureGroup(boundsFeatures)
      const b = fg.getBounds()
      if (b && b.isValid && b.isValid()) {
        map.fitBounds(b, { padding: [50, 50], maxZoom: 15 })
        hasFittedOnceRef.current = true
      }
    }

    if (activeTab === "map") {
      requestAnimationFrame(() => {
        try {
          map.invalidateSize(true)
        } catch {}
      })
    }
  }, [parcelsData, stationsData, activeTab])

  useEffect(() => {
    if (!mapReady) return
    updateMapElements()
  }, [mapReady, updateMapElements])

  // Cleanup
  useEffect(() => {
    return () => {
      try {
        parcelsLayerRef.current?.clearLayers?.()
        stationsLayerRef.current?.clearLayers?.()
        parcelsLayerRef.current = null
        stationsLayerRef.current = null
        mapInstanceRef.current?.remove?.()
        mapInstanceRef.current = null
      } catch {}
    }
  }, [])

  const getStatusBadge = (status: string, type: "zone" | "station") => {
    const colors = {
      zone: {
        activa: "bg-green-100 text-green-800",
        mantenimiento: "bg-yellow-100 text-yellow-800",
        inactiva: "bg-red-100 text-red-800",
      },
      station: {
        online: "bg-green-100 text-green-800",
        warning: "bg-yellow-100 text-yellow-800",
        offline: "bg-red-100 text-red-800",
      },
    }

    const labels = {
      zone: {
        activa: "Activa",
        mantenimiento: "Mantenimiento",
        inactiva: "Inactiva",
      },
      station: {
        online: "En Línea",
        warning: "Alerta",
        offline: "Desconectada",
      },
    }

    return (
      <Badge
        className={`${colors[type][status as keyof (typeof colors)[typeof type]]} hover:${colors[type][status as keyof (typeof colors)[typeof type]]}`}
      >
        {labels[type][status as keyof (typeof labels)[typeof type]]}
      </Badge>
    )
  }

  const getStationIcon = (status: string) => {
    switch (status) {
      case "online":
        return <Radio className="w-4 h-4 text-green-600 animate-pulse" />
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />
      case "offline":
        return <WifiOff className="w-4 h-4 text-red-600" />
      default:
        return <XCircle className="w-4 h-4 text-gray-400" />
    }
  }

  const formatLastUpdate = (dateString?: string) => {
    if (!dateString) return "N/A"
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
    if (diffHours > 0) return `${diffHours}h ${diffMinutes}m`
    return `${diffMinutes}m`
  }

  const hasAnyData = zonesData.length > 0 || parcelsData.length > 0 || stationsData.length > 0

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBackToDashboard} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Volver al Dashboard
      </Button>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Mapa de Zonas Agrícolas</h2>
          <p className="text-gray-600">
            {zonesData.length} zonas, {parcelsData.length} parcelas, {stationsData.length} estaciones
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          {dataLoading && (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Actualizando datos…</span>
            </>
          )}
        </div>
      </div>

      {dataError && (
        <Card>
          <CardContent className="py-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
            <div>
              <div className="font-semibold">Error al cargar datos</div>
              <div className="text-sm text-gray-600">{dataError}</div>
            </div>
          </CardContent>
        </Card>
      )}

      {!dataLoading && !dataError && !hasAnyData && (
        <Card>
          <CardContent className="text-center py-8">
            <MapPin className="w-10 h-10 text-gray-400 mx-auto mb-3" />
            <div className="font-semibold">No hay datos disponibles</div>
            <div className="text-sm text-gray-600">
              Igual deberías ver el mapa base; agrega zonas/parcelas/estaciones para ver overlays.
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="map">Mapa Interactivo</TabsTrigger>
          <TabsTrigger value="zones">Zonas ({zonesData.length})</TabsTrigger>
          <TabsTrigger value="stations">Estaciones ({stationsData.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="map" forceMount className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <span>Mapa Interactivo - Apurímac, Perú</span>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <div
                        className={`w-2 h-2 rounded-full ${mapReady ? "bg-green-500 animate-pulse" : "bg-yellow-500"}`}
                      />
                      <span>Leaflet.js</span>
                    </div>
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <div className="relative">
                    <div
                      ref={mapRef}
                      className="w-full h-96 rounded-lg border-2 border-gray-200 overflow-hidden"
                      style={{ minHeight: "400px" }}
                    />

                    {activeTab === "map" && (!leafletReady || !mapReady) && (
                      <div className="absolute inset-0 flex items-center justify-center bg-gray-100/80">
                        <div className="text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2" />
                          <p className="text-gray-600">{!leafletReady ? "Cargando Leaflet…" : "Inicializando mapa…"}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Navigation className="w-4 h-4" />
                        <span>Apurímac, Perú</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4" />
                        <span>Capas: Mapa, Satélite, Terreno</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${mapReady ? "bg-green-500 animate-pulse" : "bg-yellow-500"}`}
                      />
                      <span>{mapReady ? "Listo" : "Cargando…"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Parcelas con GPS</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {parcelsData.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-4">No hay parcelas con coordenadas GPS</p>
                  ) : (
                    parcelsData.map((parcel, index) => {
                      const colors = ["#10B981", "#F59E0B", "#8B5CF6", "#EF4444", "#3B82F6", "#F97316"]
                      const color = colors[index % colors.length]

                      return (
                        <div
                          key={parcel.id}
                          className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                              <span className="font-medium text-sm">{parcel.nombre}</span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {parcel.coordenadas_gps.length} puntos
                            </Badge>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                            <div className="flex items-center gap-1">
                              <Ruler className="w-3 h-3" />
                              <span>{toNumber(parcel.area_hectareas).toFixed(1)} ha</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Leaf className="w-3 h-3" />
                              <span>{parcel.tipo_cultivo || "N/A"}</span>
                            </div>
                          </div>

                          <div className="mt-2 text-xs text-gray-500 truncate">{parcel.zona_nombre}</div>
                        </div>
                      )
                    })
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Leyenda</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm">
                    <div className="font-medium mb-2">Estados de Estaciones:</div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-xs">En línea (palpitante)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-yellow-500 rounded-full" />
                        <span className="text-xs">Alerta</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-red-500 rounded-full relative">
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-3 h-0.5 bg-white transform rotate-45" />
                            <div className="w-3 h-0.5 bg-white transform -rotate-45 absolute" />
                          </div>
                        </div>
                        <span className="text-xs">Desconectada</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-sm">
                    <div className="font-medium mb-2">Funciones:</div>
                    <div className="space-y-1 text-xs text-gray-600">
                      <div>• Zoom con rueda del mouse</div>
                      <div>• Arrastrar para mover</div>
                      <div>• Clic en elementos para info</div>
                      <div>• Control de capas en esquina</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="zones" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Zona</TableHead>
                    <TableHead>Cultivo</TableHead>
                    <TableHead>Área</TableHead>
                    <TableHead>Distrito</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Actualizada</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {zonesData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                        No hay zonas registradas
                      </TableCell>
                    </TableRow>
                  ) : (
                    zonesData.map((zone) => (
                      <TableRow key={zone.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{zone.nombre}</div>
                            <div className="text-sm text-gray-600 truncate max-w-[200px]">
                              {zone.descripcion || "Sin descripción"}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Leaf className="w-4 h-4 text-green-600" />
                            {zone.cultivo}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Ruler className="w-4 h-4 text-blue-600" />
                            {toNumber(zone.area_hectareas).toFixed(1)} ha
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{zone.distrito}</div>
                            <div className="text-gray-600">{zone.region}</div>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(zone.estado, "zone")}</TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {zone.updated_at ? new Date(zone.updated_at).toLocaleDateString() : "—"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stations" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Estación</TableHead>
                    <TableHead>Parcela</TableHead>
                    <TableHead>Coordenadas</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Batería</TableHead>
                    <TableHead>Señal</TableHead>
                    <TableHead>Última Actualización</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stationsData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        No hay estaciones registradas
                      </TableCell>
                    </TableRow>
                  ) : (
                    stationsData.map((station) => (
                      <TableRow key={station.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStationIcon(station.estado)}
                            <div>
                              <div className="font-medium">{station.nombre}</div>
                              <div className="text-sm text-gray-600">{station.codigo}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div className="font-medium">{station.parcela_nombre}</div>
                            <div className="text-gray-600">{station.zona_nombre}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-xs text-gray-600">
                            {toNumber(station.latitud).toFixed(4)}°, {toNumber(station.longitud).toFixed(4)}°
                          </div>
                          <div className="text-xs text-gray-500">Alt: {toNumber(station.altitud)}m</div>
                        </TableCell>
                        <TableCell>{getStatusBadge(station.estado, "station")}</TableCell>
                        <TableCell>{toNumber(station.nivel_bateria)}%</TableCell>
                        <TableCell>{toNumber(station.intensidad_senal)}%</TableCell>
                        <TableCell className="text-sm text-gray-600">
                          {formatLastUpdate(station.ultima_lectura)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

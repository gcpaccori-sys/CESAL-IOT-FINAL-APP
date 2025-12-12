"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  MapPin,
  Thermometer,
  Droplets,
  Wind,
  Sun,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Zap,
  Navigation,
  Loader2,
  Layers,
} from "lucide-react"
import { useApi } from "@/hooks/use-api"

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
  zona_nombre: string
  coordenadas_gps: { lat: number; lng: number }[]
  area_hectareas: number
  tipo_cultivo: string
}

export function StationMap() {
  const { stations, parcels, sensorData } = useApi()
  const [stationsList, setStationsList] = useState<Station[]>([])
  const [parcelsList, setParcelsList] = useState<Parcel[]>([])
  const [selectedStation, setSelectedStation] = useState<Station | null>(null)
  const [mapView, setMapView] = useState<"satellite" | "terrain">("terrain")
  const [loading, setLoading] = useState(true)
  const [sensorDataState, setSensorDataState] = useState<any>(null)

  useEffect(() => {
    loadMapData()
  }, [])

  const loadMapData = async () => {
    try {
      setLoading(true)
      console.log("[v0] === STARTING MAP DATA LOAD ===")

      console.log("[v0] Calling stations.getList()...")
      const stationsResponse = await stations.getList()
      console.log("[v0] Stations API response type:", typeof stationsResponse)
      console.log("[v0] Stations API response is array:", Array.isArray(stationsResponse))
      console.log("[v0] Stations API response:", JSON.stringify(stationsResponse, null, 2))

      console.log("[v0] Calling parcels.getList()...")
      const parcelsResponse = await parcels.getList()
      console.log("[v0] Parcels API response type:", typeof parcelsResponse)
      console.log("[v0] Parcels API response is array:", Array.isArray(parcelsResponse))
      console.log("[v0] Parcels API response:", JSON.stringify(parcelsResponse, null, 2))

      if (stationsResponse && Array.isArray(stationsResponse)) {
        console.log("[v0] Processing", stationsResponse.length, "stations")
        const processedStations = stationsResponse.map((station: any) => {
          console.log("[v0] Processing station:", station.nombre, "- Lat:", station.latitud, "Lng:", station.longitud)
          return {
            ...station,
            estado: station.estado === "online" ? "online" : station.nivel_bateria < 30 ? "warning" : "offline",
          }
        })
        setStationsList(processedStations)
        console.log("[v0] ✓ Loaded", processedStations.length, "stations successfully")
      } else {
        console.log("[v0] ✗ No stations data - response is not an array or is null")
        setStationsList([])
      }

      if (parcelsResponse && Array.isArray(parcelsResponse)) {
        console.log("[v0] Processing", parcelsResponse.length, "parcels")
        const processedParcels = parcelsResponse
          .map((parcel: any) => {
            console.log("[v0] Processing parcel:", parcel.nombre)
            console.log("[v0]   - coordenadas_gps type:", typeof parcel.coordenadas_gps)
            console.log("[v0]   - coordenadas_gps value:", parcel.coordenadas_gps)

            // Parse coordenadas_gps if it's a string
            let coordinates = []
            if (parcel.coordenadas_gps) {
              try {
                coordinates =
                  typeof parcel.coordenadas_gps === "string"
                    ? JSON.parse(parcel.coordenadas_gps)
                    : parcel.coordenadas_gps
                console.log("[v0]   - Parsed coordinates:", coordinates)
                console.log("[v0]   - Coordinates count:", coordinates.length)
              } catch (e) {
                console.error("[v0]   ✗ Error parsing coordinates for parcel", parcel.nombre, ":", e)
              }
            } else {
              console.log("[v0]   - No coordinates found for parcel", parcel.nombre)
            }

            return {
              ...parcel,
              coordenadas_gps: coordinates,
            }
          })
          .filter((p: any) => {
            const hasCoords = p.coordenadas_gps && p.coordenadas_gps.length >= 3
            if (!hasCoords) {
              console.log("[v0]   ✗ Filtering out parcel", p.nombre, "- insufficient coordinates")
            }
            return hasCoords
          })

        setParcelsList(processedParcels)
        console.log("[v0] ✓ Loaded", processedParcels.length, "parcels with valid coordinates")
      } else {
        console.log("[v0] ✗ No parcels data - response is not an array or is null")
        setParcelsList([])
      }

      console.log("[v0] === MAP DATA LOAD COMPLETE ===")
      console.log("[v0] Final counts - Stations:", stationsList.length, "Parcels:", parcelsList.length)
    } catch (error) {
      console.error("[v0] ✗✗✗ ERROR loading map data:", error)
      console.error("[v0] Error details:", error instanceof Error ? error.message : String(error))
      console.error("[v0] Error stack:", error instanceof Error ? error.stack : "No stack trace")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (selectedStation) {
      loadSensorData(selectedStation.parcela_id)
    }
  }, [selectedStation])

  const loadSensorData = async (parcelaId: number) => {
    try {
      const data = await sensorData.getLatest({ parcela_id: parcelaId, limit: 1 })
      if (data && Array.isArray(data) && data.length > 0) {
        setSensorDataState(data[0])
      }
    } catch (error) {
      console.error("[v0] Error loading sensor data:", error)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "online":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />
      case "offline":
        return <XCircle className="w-4 h-4 text-red-600" />
      default:
        return <XCircle className="w-4 h-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-green-500"
      case "warning":
        return "bg-yellow-500"
      case "offline":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "online":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">En Línea</Badge>
      case "warning":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Alerta</Badge>
      case "offline":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Desconectada</Badge>
      default:
        return <Badge variant="secondary">Desconocido</Badge>
    }
  }

  const onlineStations = stationsList.filter((s) => s.estado === "online").length
  const warningStations = stationsList.filter((s) => s.estado === "warning").length
  const offlineStations = stationsList.filter((s) => s.estado === "offline").length

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="ml-2">Cargando mapa...</span>
      </div>
    )
  }

  if (stationsList.length === 0 && parcelsList.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No hay datos disponibles</h3>
          <p className="text-gray-600 mb-4">
            No se encontraron estaciones ni parcelas con coordenadas en la base de datos.
          </p>
          <p className="text-sm text-gray-500">
            Verifica la consola del navegador para más detalles sobre la carga de datos.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Estaciones</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stationsList.length}</div>
            <p className="text-xs text-muted-foreground">Red de monitoreo</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Línea</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{onlineStations}</div>
            <p className="text-xs text-muted-foreground">Funcionando normal</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Con Alertas</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{warningStations}</div>
            <p className="text-xs text-muted-foreground">Requieren atención</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Parcelas</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{parcelsList.length}</div>
            <p className="text-xs text-muted-foreground">Con coordenadas GPS</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="map" className="space-y-4">
        <TabsList>
          <TabsTrigger value="map">Mapa Interactivo</TabsTrigger>
          <TabsTrigger value="list">Lista de Estaciones</TabsTrigger>
          <TabsTrigger value="details">Detalles</TabsTrigger>
        </TabsList>

        <TabsContent value="map" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Mapa de Estaciones y Parcelas</CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant={mapView === "terrain" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setMapView("terrain")}
                  >
                    Terreno
                  </Button>
                  <Button
                    variant={mapView === "satellite" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setMapView("satellite")}
                  >
                    Satélite
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="relative w-full h-96 bg-gradient-to-br from-green-100 to-blue-100 rounded-lg border-2 border-gray-200 overflow-hidden">
                {/* Fondo del mapa */}
                <div className="absolute inset-0 opacity-20">
                  <div className="w-full h-full bg-gradient-to-br from-green-200 via-yellow-100 to-brown-200"></div>
                </div>

                {/* Título del mapa */}
                <div className="absolute top-4 left-4 bg-white/90 px-3 py-2 rounded-lg shadow-md z-10">
                  <h3 className="font-semibold text-sm">Región Apurímac</h3>
                  <p className="text-xs text-gray-600">
                    {stationsList.length} Estaciones | {parcelsList.length} Parcelas
                  </p>
                </div>

                {/* Leyenda */}
                <div className="absolute top-4 right-4 bg-white/90 px-3 py-2 rounded-lg shadow-md z-10">
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span>En línea</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <span>Alerta</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span>Desconectada</span>
                    </div>
                    <div className="border-t pt-1 mt-1">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 border-2 border-blue-500 bg-blue-100"></div>
                        <span>Parcelas</span>
                      </div>
                    </div>
                  </div>
                </div>

                {parcelsList.map((parcel, index) => {
                  if (!parcel.coordenadas_gps || parcel.coordenadas_gps.length < 3) return null

                  // Simple positioning (this would be better with a real map library)
                  const left = 20 + (index % 3) * 30
                  const top = 20 + Math.floor(index / 3) * 30

                  return (
                    <div
                      key={`parcel-${parcel.id}`}
                      className="absolute border-2 border-blue-400 bg-blue-100/30 rounded-lg"
                      style={{
                        left: `${left}%`,
                        top: `${top}%`,
                        width: "20%",
                        height: "20%",
                      }}
                    >
                      <div className="absolute top-1 left-1 bg-white/90 px-2 py-1 rounded text-xs font-medium">
                        {parcel.nombre}
                      </div>
                      <div className="absolute bottom-1 right-1 bg-white/90 px-1 py-0.5 rounded text-xs">
                        {parcel.area_hectareas} ha
                      </div>
                    </div>
                  )
                })}

                {stationsList.map((station, index) => (
                  <div
                    key={station.id}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-20"
                    style={{
                      left: `${25 + index * 20}%`,
                      top: `${30 + index * 15}%`,
                    }}
                    onClick={() => setSelectedStation(station)}
                  >
                    {/* Marcador de estación */}
                    <div
                      className={`w-6 h-6 ${getStatusColor(station.estado)} rounded-full border-2 border-white shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform`}
                    >
                      <MapPin className="w-3 h-3 text-white" />
                    </div>

                    {/* Tooltip */}
                    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {station.nombre}
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-t-4 border-l-transparent border-r-transparent border-t-black/80"></div>
                    </div>

                    {/* Pulso para estaciones en línea */}
                    {station.estado === "online" && (
                      <div
                        className={`absolute inset-0 ${getStatusColor(station.estado)} rounded-full animate-ping opacity-75`}
                      ></div>
                    )}
                  </div>
                ))}

                {/* Rosa de los vientos */}
                <div className="absolute bottom-4 left-4 w-16 h-16 bg-white/90 rounded-full border-2 border-gray-300 flex items-center justify-center z-10">
                  <Navigation className="w-8 h-8 text-gray-600" />
                  <div className="absolute -top-6 text-xs font-bold">N</div>
                </div>

                {/* Escala */}
                <div className="absolute bottom-4 right-4 bg-white/90 px-2 py-1 rounded text-xs z-10">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-0.5 bg-black"></div>
                    <span>5 km</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="list" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stationsList.map((station) => (
              <Card
                key={station.id}
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedStation(station)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 ${getStatusColor(station.estado)} rounded-full`}></div>
                      <div>
                        <CardTitle className="text-base">{station.nombre}</CardTitle>
                        <p className="text-sm text-gray-600">{station.parcela_nombre}</p>
                      </div>
                    </div>
                    {getStatusBadge(station.estado)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-blue-500" />
                      <span>
                        {station.latitud?.toFixed(4)}, {station.longitud?.toFixed(4)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-yellow-500" />
                      <span>{station.nivel_bateria}%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-xs text-gray-500 pt-2 border-t">
                    <span>Alt: {station.altitud}m</span>
                    <span>Sensores: {station.total_sensores}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="details" className="space-y-4">
          {selectedStation ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {getStatusIcon(selectedStation.estado)}
                      {selectedStation.nombre}
                    </CardTitle>
                    <p className="text-gray-600">
                      {selectedStation.parcela_nombre} - {selectedStation.zona_nombre}
                    </p>
                  </div>
                  {getStatusBadge(selectedStation.estado)}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Información de ubicación */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <div className="text-sm text-gray-600">Latitud</div>
                    <div className="font-semibold">{selectedStation.latitud?.toFixed(4)}°</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-600">Longitud</div>
                    <div className="font-semibold">{selectedStation.longitud?.toFixed(4)}°</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-gray-600">Altitud</div>
                    <div className="font-semibold">{selectedStation.altitud} m</div>
                  </div>
                </div>

                {sensorDataState && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-red-50 rounded-lg">
                      <Thermometer className="w-6 h-6 text-red-500 mx-auto mb-2" />
                      <div className="text-lg font-bold">{sensorDataState.temp_ambiente?.toFixed(1) || "N/A"}°C</div>
                      <div className="text-xs text-gray-600">Temperatura</div>
                    </div>
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <Droplets className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                      <div className="text-lg font-bold">{sensorDataState.humedad_ambiente?.toFixed(1) || "N/A"}%</div>
                      <div className="text-xs text-gray-600">Humedad</div>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                      <Sun className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
                      <div className="text-lg font-bold">{sensorDataState.radiacion?.toFixed(0) || "N/A"}</div>
                      <div className="text-xs text-gray-600">W/m²</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <Wind className="w-6 h-6 text-green-500 mx-auto mb-2" />
                      <div className="text-lg font-bold">{sensorDataState.viento_vel?.toFixed(1) || "N/A"}</div>
                      <div className="text-xs text-gray-600">m/s</div>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center text-sm text-gray-600 pt-4 border-t">
                  <span>
                    Última actualización:{" "}
                    {selectedStation.ultima_lectura ? new Date(selectedStation.ultima_lectura).toLocaleString() : "N/A"}
                  </span>
                  <span>Batería: {selectedStation.nivel_bateria}%</span>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Selecciona una estación para ver los detalles</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

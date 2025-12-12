"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { SensorChart } from "./sensor-chart"
import { Search, X, BarChart3, ArrowLeft, Database } from "lucide-react"
import { useApi } from "@/hooks/use-api"
import { format } from "date-fns"
import { es } from "date-fns/locale"

interface Sensor {
  id: string
  nombre: string
  tipo_nombre?: string
  tipo?: string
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

interface SensorChartsViewProps {
  selectedSensor?: Sensor | null
  selectedParcela?: string
  parcelaData?: any
  onBackToDashboard?: () => void
}

export function SensorChartsView({
  selectedSensor,
  selectedParcela,
  parcelaData,
  onBackToDashboard,
}: SensorChartsViewProps) {
  const [sensors, setSensors] = useState<Sensor[]>([])
  const [filteredSensors, setFilteredSensors] = useState<Sensor[]>([])
  const [selectedSensorForChart, setSelectedSensorForChart] = useState<Sensor | null>(selectedSensor || null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [loading, setLoading] = useState(true)

  const { fetchParcelas, fetchSensorData } = useApi()

  useEffect(() => {
    const loadRealSensors = async () => {
      try {
        setLoading(true)
        console.log(`[v0] Loading sensors for charts view. Selected sensor:`, selectedSensor)
        console.log(`[v0] Selected parcela:`, selectedParcela)

        if (selectedSensor) {
          console.log(`[v0] Using pre-selected sensor:`, selectedSensor)
          setSensors([selectedSensor])
          setFilteredSensors([selectedSensor])
          setSelectedSensorForChart(selectedSensor)
        } else if (selectedParcela) {
          console.log(`[v0] Loading all sensors for parcela: ${selectedParcela}`)

          const parcelas = await fetchParcelas()
          const parcela = parcelas.find((p) => p.id === selectedParcela)

          if (!parcela) {
            console.log(`[v0] Parcela ${selectedParcela} not found`)
            setSensors([])
            setFilteredSensors([])
            setLoading(false)
            return
          }

          const realSensors: Sensor[] = []
          const sensorTypes = [
            { field: "temp_amb", name: "Temperatura Ambiente", type: "temperatura", unit: "°C" },
            { field: "hum_amb", name: "Humedad Ambiente", type: "humedad", unit: "%" },
            { field: "rad", name: "Radiación Solar", type: "radiacion", unit: "W/m²" },
            { field: "v_viento", name: "Velocidad del Viento", type: "viento", unit: "m/s" },
            { field: "lluvia", name: "Precipitación", type: "lluvia", unit: "ml" },
            { field: "hum_suelo", name: "Humedad del Suelo", type: "humedad_suelo", unit: "%" },
            { field: "temp_suelo", name: "Temperatura del Suelo", type: "temperatura_suelo", unit: "°C" },
            { field: "cond", name: "Conductividad", type: "conductividad", unit: "µS/cm" },
            { field: "ph", name: "pH del Suelo", type: "ph", unit: "pH" },
            { field: "n", name: "Nitrógeno", type: "nitrogeno", unit: "ppm" },
            { field: "p", name: "Fósforo", type: "fosforo", unit: "ppm" },
            { field: "k", name: "Potasio", type: "potasio", unit: "ppm" },
          ]

          try {
            const sensorData = await fetchSensorData(Number.parseInt(selectedParcela))
            if (sensorData) {
              sensorTypes.forEach((sensorType) => {
                if (sensorData[sensorType.field] !== undefined && sensorData[sensorType.field] !== null) {
                  const fechaEnvio = sensorData.fecha_envio || new Date().toISOString()

                  realSensors.push({
                    id: `${selectedParcela}_${sensorType.field}`,
                    nombre: sensorType.name,
                    tipo_nombre: sensorType.name,
                    tipo: sensorType.type,
                    unidad: sensorType.unit,
                    estacion_id: Number.parseInt(selectedParcela),
                    parcela_id: Number.parseInt(selectedParcela),
                    zona_id: parcela.zona_id || 1,
                    estacion_nombre: `Estación ${selectedParcela}`,
                    parcela_nombre: parcela.nombre,
                    zona_nombre: parcela.zona_nombre || "Zona Desconocida",
                    ultimo_valor: sensorData[sensorType.field],
                    ultima_lectura: fechaEnvio,
                    estado: "activo",
                    mostrar_en_dashboard: true,
                  })
                }
              })
            }
          } catch (error) {
            console.log(`[v0] No data available for parcela ${selectedParcela}`)
          }

          console.log(`[v0] Created ${realSensors.length} sensors for parcela ${selectedParcela}`)
          setSensors(realSensors)
          setFilteredSensors(realSensors)
        } else {
          console.log(`[v0] No sensor or parcela selected`)
          setSensors([])
          setFilteredSensors([])
        }
      } catch (error) {
        console.error(`[v0] Error loading sensors:`, error)
        setSensors([])
        setFilteredSensors([])
      } finally {
        setLoading(false)
      }
    }

    loadRealSensors()
  }, [selectedSensor, selectedParcela])

  useEffect(() => {
    let filtered = sensors

    if (searchTerm) {
      filtered = filtered.filter(
        (sensor) =>
          sensor.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (sensor.tipo_nombre || sensor.tipo || "").toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (filterType !== "all") {
      filtered = filtered.filter((sensor) => (sensor.tipo_nombre || sensor.tipo) === filterType)
    }

    setFilteredSensors(filtered)
  }, [sensors, searchTerm, filterType])

  const clearFilters = () => {
    setSearchTerm("")
    setFilterType("all")
  }

  const getUniqueTypes = () => {
    return Array.from(new Set(sensors.map((sensor) => sensor.tipo_nombre || sensor.tipo || ""))).sort()
  }

  const formatTimestamp = (timestamp: string | null) => {
    if (!timestamp) return "N/A"
    try {
      const date = new Date(timestamp)
      return format(date, "dd/MM/yyyy HH:mm:ss", { locale: es })
    } catch {
      return "N/A"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 rounded-full border-4 border-blue-600 border-t-transparent mx-auto mb-4" />
          <p className="text-gray-600">Cargando sensores...</p>
        </div>
      </div>
    )
  }

  if (selectedSensorForChart) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => {
              setSelectedSensorForChart(null)
              if (onBackToDashboard) {
                onBackToDashboard()
              }
            }}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Dashboard
          </Button>
          <div>
            <h2 className="text-xl font-bold">{selectedSensorForChart.nombre}</h2>
            <p className="text-gray-600">
              {selectedSensorForChart.zona_nombre} → {selectedSensorForChart.parcela_nombre} →{" "}
              {selectedSensorForChart.estacion_nombre}
            </p>
          </div>
        </div>

        <SensorChart
          sensorId={selectedSensorForChart.id}
          sensorName={selectedSensorForChart.nombre}
          sensorType={selectedSensorForChart.tipo || selectedSensorForChart.tipo_nombre || ""}
          unit={selectedSensorForChart.unidad}
          stationId={selectedSensorForChart.estacion_id.toString()}
          stationName={selectedSensorForChart.estacion_nombre}
          parcelName={selectedSensorForChart.parcela_nombre}
          zoneName={selectedSensorForChart.zona_nombre}
          parcelaId={selectedSensorForChart.parcela_id.toString()}
        />
      </div>
    )
  }

  if (!selectedParcela && !selectedSensor) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-medium mb-2">Selecciona una parcela o sensor</h3>
          <p className="text-gray-600 mb-4">
            Selecciona una parcela desde el dashboard principal para ver sus gráficos de sensores
          </p>
          {onBackToDashboard && (
            <Button variant="outline" onClick={onBackToDashboard}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver al Dashboard
            </Button>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Gráficos de Sensores - {sensors.length > 0 ? sensors[0].parcela_nombre : `Parcela ${selectedParcela}`}
            </CardTitle>
            {onBackToDashboard && (
              <Button variant="outline" onClick={onBackToDashboard}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver al Dashboard
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar por nombre o tipo de sensor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" onClick={clearFilters} className="flex items-center gap-2 bg-transparent">
              <X className="w-4 h-4" />
              Limpiar
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Tipo de Sensor</label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los tipos</SelectItem>
                  {getUniqueTypes().map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Mostrando {filteredSensors.length} de {sensors.length} sensores
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSensors.map((sensor) => (
          <Card key={sensor.id} className="cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02]">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{sensor.nombre}</CardTitle>
                <Badge className="bg-green-100 text-green-800">Activo</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-gray-600">
                <div>
                  <strong>Zona:</strong> {sensor.zona_nombre}
                </div>
                <div>
                  <strong>Parcela:</strong> {sensor.parcela_nombre}
                </div>
                <div>
                  <strong>Estación:</strong> {sensor.estacion_nombre}
                </div>
                <div>
                  <strong>Tipo:</strong>{" "}
                  {(sensor.tipo_nombre || sensor.tipo || "").charAt(0).toUpperCase() +
                    (sensor.tipo_nombre || sensor.tipo || "").slice(1)}
                </div>
                <div>
                  <strong>Unidad:</strong> {sensor.unidad}
                </div>
                {sensor.ultimo_valor !== null && (
                  <div className="bg-blue-50 p-2 rounded mt-2">
                    <strong>Último valor:</strong> {sensor.ultimo_valor} {sensor.unidad}
                  </div>
                )}
                {sensor.ultima_lectura && (
                  <div className="bg-gray-50 p-2 rounded mt-2 border-l-4 border-blue-500">
                    <div className="flex items-start gap-2">
                      <Database className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-700">Llegada a BD:</p>
                        <p className="text-xs text-gray-600 font-mono">{formatTimestamp(sensor.ultima_lectura)}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <Button
                className="w-full mt-4"
                onClick={() => setSelectedSensorForChart(sensor)}
                disabled={sensor.estado !== "activo"}
              >
                Ver Gráfico
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredSensors.length === 0 && !loading && (
        <Card>
          <CardContent className="text-center py-12">
            <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium mb-2">No se encontraron sensores</h3>
            <p className="text-gray-600 mb-4">
              {sensors.length === 0
                ? "No hay datos de sensores disponibles para esta parcela"
                : "Intenta ajustar los filtros o la búsqueda"}
            </p>
            <Button variant="outline" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

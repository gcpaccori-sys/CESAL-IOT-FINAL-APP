"use client"

import { useEffect, useState, useMemo } from "react"
import { useApi } from "@/hooks/use-api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Legend, Brush } from "recharts"
import { Download, Layers, Eye, Loader2, AlertTriangle, ArrowLeft } from "lucide-react"
import { format } from "date-fns"

interface Sensor {
  id: string
  name: string
  type: string
  unit: string
  parcelId: string
  parcelName: string
  zoneName: string
  zoneId: string
  stationId: string
  stationName: string
  color: string
  visible: boolean
}

interface ComparisonData {
  timestamp: number
  date: string
  time: string
  [key: string]: any
}

const SENSOR_COLORS = [
  "#ef4444",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
  "#f97316",
  "#6366f1",
]

const TIME_RANGES = [
  { value: "1h", label: "Última hora", hours: 1 },
  { value: "6h", label: "Últimas 6 horas", hours: 6 },
  { value: "24h", label: "Último día", hours: 24 },
  { value: "7d", label: "Última semana", hours: 168 },
  { value: "30d", label: "Último mes", hours: 720 },
  { value: "all", label: "Todos los datos", hours: null },
]

const COMPARISON_LEVELS = [
  { value: "station", label: "Misma Estación" },
  { value: "parcel", label: "Misma Parcela" },
  { value: "zone", label: "Misma Zona" },
  { value: "all", label: "Todas las Zonas" },
]

const SENSOR_TYPE_TO_FIELD: Record<string, string> = {
  temperatura: "temp_ambiente",
  humedad: "humedad_ambiente",
  radiacion: "radiacion",
  viento: "viento_vel",
  lluvia: "lluvia",
  suelo: "humedad_suelo",
  ph: "ph",
  conductividad: "conductividad",
  nitrogeno: "nitrogeno",
  fosforo: "fosforo",
  potasio: "potasio",
}

interface SensorComparisonProps {
  onBackToDashboard?: () => void
}

export function SensorComparison({ onBackToDashboard }: SensorComparisonProps) {
  const { sensors: sensorsApi, stations, fetchHistoricalData } = useApi()

  const [sensors, setSensors] = useState<Sensor[]>([])
  const [selectedSensors, setSelectedSensors] = useState<string[]>([])
  const [comparisonLevel, setComparisonLevel] = useState("all")
  const [timeRange, setTimeRange] = useState("24h")
  const [data, setData] = useState<ComparisonData[]>([])
  const [loadingSensors, setLoadingSensors] = useState(true)
  const [loadingData, setLoadingData] = useState(false)
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null)

  const formatXAxis = (value: string, index: number) => {
    if (timeRange === "all" || timeRange === "7d" || timeRange === "30d") {
      // Para rangos grandes, mostrar solo algunos puntos con fecha
      const point = data[index]
      if (point && index % Math.ceil(data.length / 10) === 0) {
        return point.date
      }
      return ""
    }
    return value
  }

  const getTickInterval = (dataLength: number) => {
    if (dataLength === 0) return 0
    if (dataLength <= 10) return 0 // Show all ticks
    if (dataLength <= 30) return 1 // Show every other tick
    if (dataLength <= 50) return 2 // Show every 3rd tick
    if (dataLength <= 100) return Math.floor(dataLength / 20) // Show ~20 ticks
    if (dataLength <= 300) return Math.floor(dataLength / 25) // Show ~25 ticks
    return Math.floor(dataLength / 30) // Show ~30 ticks for very large datasets
  }

  const chartConfig = useMemo(() => {
    return sensors
      .filter((s) => selectedSensors.includes(s.id))
      .reduce<Record<string, any>>((acc, s) => {
        acc[s.id] = { label: `${s.name} (${s.unit})`, color: s.color }
        return acc
      }, {})
  }, [sensors, selectedSensors])

  const visibleSensors = useMemo(() => {
    return sensors.filter((s) => selectedSensors.includes(s.id))
  }, [sensors, selectedSensors])

  useEffect(() => {
    loadSensors()
  }, [])

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message })
    setTimeout(() => setAlert(null), 5000)
  }

  const loadSensors = async () => {
    try {
      setLoadingSensors(true)
      console.log("[v0] Loading sensors from /sensors/list endpoint...")

      // Get all sensors from the API
      const sensorsResponse = await sensorsApi.getList()
      console.log("[v0] Sensors API response:", sensorsResponse)

      if (!sensorsResponse || !Array.isArray(sensorsResponse)) {
        console.log("[v0] No sensors found in API response")
        setSensors([])
        setLoadingSensors(false)
        return
      }

      // Get stations to map station names
      const stationsResponse = await stations.getList()
      const stationsMap = new Map(stationsResponse?.map((s: any) => [s.id, s]) || [])

      const realSensors: Sensor[] = []
      let colorIndex = 0

      // Process each sensor from the API
      sensorsResponse.forEach((sensor: any) => {
        const station = stationsMap.get(sensor.estacion_id)

        realSensors.push({
          id: sensor.id,
          name: sensor.nombre,
          type: sensor.tipo || sensor.tipo_nombre || "unknown",
          unit: sensor.unidad || "",
          parcelId: String(sensor.parcela_id || ""),
          parcelName: sensor.parcela_nombre || `Parcela ${sensor.parcela_id}`,
          zoneName: sensor.zona_nombre || "Zona Principal",
          zoneId: String(sensor.zona_id || "1"),
          stationId: String(sensor.estacion_id || ""),
          stationName: sensor.estacion_nombre || station?.nombre || `Estación ${sensor.estacion_id}`,
          color: SENSOR_COLORS[colorIndex % SENSOR_COLORS.length],
          visible: colorIndex < 3,
        })
        colorIndex++
      })

      console.log(`[v0] Loaded ${realSensors.length} sensors from API`)
      setSensors(realSensors)
      setSelectedSensors(realSensors.filter((s) => s.visible).map((s) => s.id))
    } catch (error: any) {
      console.error("[v0] Error loading sensors:", error)
      showAlert("error", `Error al cargar sensores: ${error.message}`)
      setSensors([])
    } finally {
      setLoadingSensors(false)
    }
  }

  useEffect(() => {
    if (selectedSensors.length > 0 && sensors.length > 0) {
      loadHistoricalData()
    } else {
      setData([])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSensors.join(","), timeRange])

  const loadHistoricalData = async () => {
    if (!selectedSensors.length || sensors.length === 0) {
      return
    }

    try {
      setLoadingData(true)

      let fechaInicio: string
      let fechaFin: string

      if (timeRange === "all") {
        // For "all" data, use a very old start date (e.g., 2 years ago)
        const endDate = new Date()
        const startDate = new Date()
        startDate.setFullYear(startDate.getFullYear() - 2)
        fechaInicio = format(startDate, "yyyy-MM-dd")
        fechaFin = format(endDate, "yyyy-MM-dd")
      } else {
        const hrs = TIME_RANGES.find((r) => r.value === timeRange)?.hours ?? 24
        const endDate = new Date()
        const startDate = new Date(endDate.getTime() - hrs * 60 * 60 * 1000)
        fechaInicio = format(startDate, "yyyy-MM-dd")
        fechaFin = format(endDate, "yyyy-MM-dd")
      }

      const allTimestamps = new Map<number, ComparisonData>()

      for (const sensorId of selectedSensors) {
        const sensor = sensors.find((s) => s.id === sensorId)
        if (!sensor) continue

        const campo = SENSOR_TYPE_TO_FIELD[sensor.type] || "temp_ambiente"

        const response = await fetchHistoricalData({
          parcela_id: sensor.parcelId,
          campo: campo,
          fecha_inicio: fechaInicio,
          fecha_fin: fechaFin,
        })

        if (response && response.datos && Array.isArray(response.datos)) {
          response.datos.forEach((point: any) => {
            const timestamp = point.timestamp

            if (!allTimestamps.has(timestamp)) {
              const date = new Date(timestamp)
              allTimestamps.set(timestamp, {
                timestamp,
                date: date.toLocaleDateString("es-PE"),
                time: date.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }),
              })
            }

            const dataPoint = allTimestamps.get(timestamp)!
            dataPoint[sensorId] = Number(point.valor) || 0
          })
        }
      }

      const historicalData = Array.from(allTimestamps.values()).sort((a, b) => a.timestamp - b.timestamp)
      setData(historicalData)
    } catch (error: any) {
      console.error("[v0] Error loading historical data:", error)
      showAlert("error", `Error al cargar datos históricos: ${error.message}`)
      setData([])
    } finally {
      setLoadingData(false)
    }
  }

  const toggleSensor = (id: string) => {
    setSensors((prev) => prev.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)))
    setSelectedSensors((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]))
  }

  const exportCsv = () => {
    if (!data.length) return
    const vis = sensors.filter((s) => selectedSensors.includes(s.id))
    let csv = "Fecha,Hora"
    vis.forEach((s) => (csv += `,${s.name} (${s.unit})`))
    csv += "\n"
    data.forEach((pt) => {
      let row = `${pt.date},${pt.time}`
      vis.forEach((s) => (row += `,${pt[s.id] ?? ""}`))
      csv += row + "\n"
    })
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `comparacion_${timeRange}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loadingSensors) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            <span className="ml-2">Cargando sensores disponibles...</span>
          </CardContent>
        </Card>
      </div>
    )
  }

  const getFilteredSensors = () => {
    if (comparisonLevel === "all") return sensors

    const firstSelected = sensors.find((s) => selectedSensors.includes(s.id))
    if (!firstSelected) return sensors

    if (comparisonLevel === "station") {
      return sensors.filter((s) => s.stationId === firstSelected.stationId)
    }

    if (comparisonLevel === "parcel") {
      return sensors.filter((s) => s.parcelId === firstSelected.parcelId)
    }

    if (comparisonLevel === "zone") {
      return sensors.filter((s) => s.zoneId === firstSelected.zoneId)
    }

    return sensors
  }

  const filteredSensors = getFilteredSensors()

  const grouped = filteredSensors.reduce<Record<string, Sensor[]>>((acc, s) => {
    const key = `${s.zoneName} > ${s.parcelName} > ${s.stationName}`
    acc[key] = acc[key] ? [...acc[key], s] : [s]
    return acc
  }, {})

  return (
    <div className="space-y-6">
      {onBackToDashboard && (
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBackToDashboard}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Dashboard
          </Button>
        </div>
      )}

      {alert && (
        <Alert className={alert.type === "success" ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className={alert.type === "success" ? "text-green-800" : "text-red-800"}>
            {alert.message}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" /> Comparación de Sensores
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* controles */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm font-medium mb-2">Nivel de comparación</p>
              <Select value={comparisonLevel} onValueChange={setComparisonLevel}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COMPARISON_LEVELS.map((l) => (
                    <SelectItem key={l.value} value={l.value}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Rango de tiempo</p>
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIME_RANGES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button disabled={!selectedSensors.length || !data.length} className="w-full" onClick={exportCsv}>
                <Download className="w-4 h-4 mr-2" />
                Exportar CSV
              </Button>
            </div>
          </div>

          {/* lista sensores */}
          <div className="space-y-4">
            <div className="flex justify-between">
              <h3 className="text-lg font-medium">Sensores Disponibles</h3>
              <Badge variant="outline">{selectedSensors.length} seleccionados</Badge>
            </div>

            {filteredSensors.length === 0 ? (
              <div className="text-center py-8 text-gray-500 border rounded-lg">
                <Eye className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium">No hay sensores disponibles para comparar</p>
                <p className="text-sm mt-2">Verifica que existan sensores registrados en el sistema</p>
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto border p-4 rounded-lg grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(grouped).map(([loc, arr]) => (
                  <div key={loc} className="space-y-2">
                    <p className="text-sm font-medium text-gray-700 border-b pb-1">{loc}</p>
                    {arr.map((s) => (
                      <div key={s.id} className="flex items-center gap-2">
                        <Checkbox id={s.id} checked={s.visible} onCheckedChange={() => toggleSensor(s.id)} />
                        <span className="h-3 w-3 rounded-full" style={{ background: s.color }} />
                        <label htmlFor={s.id} className="flex-1 text-sm cursor-pointer">
                          {s.name}
                        </label>
                        <Badge variant="outline" className="text-xs">
                          {s.unit}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* chart */}
          <div className="h-96 w-full">
            {loadingData ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                <span className="ml-2">Cargando datos históricos...</span>
              </div>
            ) : !selectedSensors.length ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <Eye className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Selecciona sensores para comparar</p>
                </div>
              </div>
            ) : data.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <AlertTriangle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p className="font-medium">No hay datos disponibles</p>
                  <p className="text-sm mt-2">No se encontraron datos para el período seleccionado</p>
                </div>
              </div>
            ) : (
              <ChartContainer className="h-full w-full" config={chartConfig}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                    <XAxis
                      dataKey={timeRange === "all" || timeRange === "7d" || timeRange === "30d" ? "date" : "time"}
                      tick={{ fontSize: 12 }}
                      interval={getTickInterval(data.length)}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                      tickFormatter={formatXAxis}
                    />
                    <YAxis tick={{ fontSize: 12 }} />
                    <ChartTooltip
                      content={<ChartTooltipContent />}
                      labelFormatter={(_, payload) => {
                        if (payload && payload[0]) {
                          const p = payload[0].payload as ComparisonData
                          return `${p.date} ${p.time}`
                        }
                        return ""
                      }}
                    />
                    <Legend wrapperStyle={{ paddingTop: "20px" }} />
                    {visibleSensors.map((s) => (
                      <Line
                        key={s.id}
                        type="monotone"
                        dataKey={s.id}
                        name={s.name}
                        stroke={s.color}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                    ))}
                    <Brush
                      dataKey={timeRange === "all" || timeRange === "7d" || timeRange === "30d" ? "date" : "time"}
                      height={30}
                      stroke="#8884d8"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            )}
          </div>

          {/* footer */}
          {data.length > 0 && (
            <div className="border-t pt-2 text-xs text-gray-500 flex justify-between">
              <div>Puntos de datos: {data.length}</div>
              <div>Sensores comparados: {selectedSensors.length}</div>
              <div>Última actualización: {new Date().toLocaleString("es-PE")}</div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

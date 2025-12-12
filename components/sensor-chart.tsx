"use client"

import { useEffect, useState, useMemo, useCallback, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Brush,
  ReferenceLine,
  LineChart,
} from "recharts"
import { CalendarIcon, Download, TrendingUp, Database } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { useApi } from "@/hooks/use-api"

interface SensorChartProps {
  sensorId: string
  sensorName: string
  sensorType: string
  unit: string
  stationId: string
  stationName: string
  parcelName: string
  zoneName: string
  parcelaId: string
}

interface DataPoint {
  timestamp: number
  value: number | null
  date: string
  time: string
  fullDate: Date
  fechaEnvio: string
  bateria?: number
  senal?: number
}

const TIME_RANGES = [
  { value: "1h", label: "Última hora", hours: 1 },
  { value: "6h", label: "Últimas 6 horas", hours: 6 },
  { value: "24h", label: "Último día", hours: 24 },
  { value: "7d", label: "Última semana", hours: 168 },
  { value: "30d", label: "Último mes", hours: 720 },
  { value: "90d", label: "Últimos 3 meses", hours: 2160 },
  { value: "all", label: "Todos los datos", hours: null },
]

const SENSOR_TYPE_TO_FIELD = {
  temperatura: "temp_ambiente",
  humedad: "humedad_ambiente",
  radiacion: "radiacion",
  viento: "viento_vel",
  lluvia: "lluvia",
  humedad_suelo: "humedad_suelo",
  temperatura_suelo: "temp_suelo",
  suelo: "humedad_suelo",
  ph: "ph",
  conductividad: "conductividad",
  nitrogeno: "nitrogeno",
  fosforo: "fosforo",
  potasio: "potasio",
}

const CustomTooltip = ({ active, payload, sensorName, zoneName, parcelName, unit, color }: any) => {
  if (!active || !payload || !payload.length || !payload[0].payload.value) return null

  const data = payload[0].payload as DataPoint

  return (
    <div className="bg-white p-4 border-2 border-gray-300 rounded-lg shadow-2xl min-w-[300px]">
      <div className="border-b pb-2 mb-3">
        <p className="font-bold text-base text-gray-900">{sensorName}</p>
        <p className="text-xs text-gray-500">
          {zoneName} • {parcelName}
        </p>
      </div>

      <div className="space-y-2">
        {/* Database arrival timestamp */}
        <div className="flex items-start gap-2 bg-blue-50 p-2 rounded">
          <Database className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-blue-900">Llegada a BD:</p>
            <p className="text-xs text-blue-700 font-mono">{data.fechaEnvio}</p>
          </div>
        </div>

        {/* Measured value */}
        <div className="bg-gray-50 p-3 rounded">
          <p className="text-xs text-gray-600 mb-1">Valor medido:</p>
          <p className="text-2xl font-bold" style={{ color }}>
            {data.value?.toFixed(2)} <span className="text-lg">{unit}</span>
          </p>
        </div>
      </div>
    </div>
  )
}

const formatXAxis = (timestamp: number, dataLength: number) => {
  const date = new Date(timestamp)

  // For small datasets (< 50 points), show date + time
  if (dataLength < 50) {
    return date.toLocaleDateString("es-PE", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  // For medium datasets (50-200 points), show date + hour
  if (dataLength < 200) {
    return (
      date.toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
      }) + "h"
    )
  }

  // For large datasets, show just date
  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  })
}

export function SensorChart({
  sensorId,
  sensorName,
  sensorType,
  unit,
  stationId,
  stationName,
  parcelName,
  zoneName,
  parcelaId,
}: SensorChartProps) {
  const [data, setData] = useState<DataPoint[]>([])
  const [timeRange, setTimeRange] = useState("24h")
  const [isLoading, setIsLoading] = useState(false)
  const [statistics, setStatistics] = useState<{
    min: number
    max: number
    avg: number
    trend: "up" | "down" | "stable"
  } | null>(null)

  const [useCustomDates, setUseCustomDates] = useState(false)
  const [startDate, setStartDate] = useState<Date | undefined>()
  const [endDate, setEndDate] = useState<Date | undefined>()

  const { fetchHistoricalData } = useApi()

  const lastFetchParamsRef = useRef<string>("")
  const isFetchingRef = useRef(false)

  const dateRange = useMemo(() => {
    if (useCustomDates && startDate && endDate) {
      return {
        fechaInicio: format(startDate, "yyyy-MM-dd"),
        fechaFin: format(endDate, "yyyy-MM-dd"),
      }
    }

    const sel = TIME_RANGES.find((r) => r.value === timeRange)
    const hours = sel?.hours ?? 24

    if (hours === null) {
      const now = new Date()
      const start = new Date()
      start.setFullYear(start.getFullYear() - 5)
      return {
        fechaInicio: format(start, "yyyy-MM-dd"),
        fechaFin: format(now, "yyyy-MM-dd"),
      }
    }

    const now = new Date()
    const start = new Date(now.getTime() - hours * 60 * 60 * 1000)
    return {
      fechaInicio: format(start, "yyyy-MM-dd HH:mm:ss"),
      fechaFin: format(now, "yyyy-MM-dd HH:mm:ss"),
    }
  }, [timeRange, useCustomDates, startDate, endDate])

  const loadRealData = useCallback(async () => {
    if (isFetchingRef.current) {
      return
    }

    try {
      isFetchingRef.current = true
      setIsLoading(true)

      const campo =
        SENSOR_TYPE_TO_FIELD[sensorType.toLowerCase() as keyof typeof SENSOR_TYPE_TO_FIELD] || "temp_ambiente"

      const params = {
        parcela_id: parcelaId,
        estacion_id: stationId,
        sensor_id: sensorId,
        campo: campo,
        fecha_inicio: dateRange.fechaInicio,
        fecha_fin: dateRange.fechaFin,
      }

      const paramsKey = JSON.stringify(params)
      if (paramsKey === lastFetchParamsRef.current) {
        setIsLoading(false)
        isFetchingRef.current = false
        return
      }
      lastFetchParamsRef.current = paramsKey

      const response = await fetchHistoricalData(params)

      if (response && response.datos && Array.isArray(response.datos)) {
        const chartData: DataPoint[] = []

        for (let i = 0; i < response.datos.length; i++) {
          const point = response.datos[i]
          const date = new Date(point.timestamp)

          // Check if there's a gap > 1 hour from previous point
          if (i > 0) {
            const prevDate = new Date(response.datos[i - 1].timestamp)
            const timeDiff = (date.getTime() - prevDate.getTime()) / (1000 * 60 * 60) // hours

            // If gap > 1 hour, insert null point to break the line
            if (timeDiff > 1) {
              chartData.push({
                timestamp: prevDate.getTime() + 1000,
                value: null,
                date: "",
                time: "",
                fullDate: prevDate,
                fechaEnvio: "",
              })
            }
          }

          chartData.push({
            timestamp: date.getTime(),
            value: Number(point.valor) || 0,
            date: date.toLocaleDateString("es-PE"),
            time: date.toLocaleTimeString("es-PE", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            }),
            fullDate: date,
            fechaEnvio: format(date, "dd/MM/yyyy HH:mm:ss", { locale: es }),
            bateria: point.bateria,
            senal: point.senal,
          })
        }

        setData(chartData)
        setStatistics(calculateStatistics(chartData.filter((p) => p.value !== null)))
      } else {
        setData([])
        setStatistics(null)
      }
    } catch (error) {
      console.error(`[v0] Error loading chart data:`, error)
      setData([])
      setStatistics(null)
    } finally {
      setIsLoading(false)
      isFetchingRef.current = false
    }
  }, [parcelaId, sensorId, stationId, sensorType, fetchHistoricalData, dateRange])

  useEffect(() => {
    loadRealData()
  }, [loadRealData])

  const color = useMemo(() => {
    switch (sensorType.toLowerCase()) {
      case "temperatura":
        return "#ef4444"
      case "humedad":
      case "humedad_suelo":
        return "#3b82f6"
      case "viento":
        return "#10b981"
      case "radiacion":
        return "#f59e0b"
      case "lluvia":
        return "#8b5cf6"
      case "ph":
        return "#ec4899"
      case "conductividad":
        return "#14b8a6"
      case "nitrogeno":
        return "#84cc16"
      case "fosforo":
        return "#f97316"
      case "potasio":
        return "#a855f7"
      default:
        return "#6b7280"
    }
  }, [sensorType])

  const calculateStatistics = (d: DataPoint[]) => {
    if (d.length === 0) return null
    const vals = d.map((p) => p.value).filter((v): v is number => v !== null)
    if (vals.length === 0) return null

    const min = Math.min(...vals)
    const max = Math.max(...vals)
    const avg = vals.reduce((s, v) => s + v, 0) / vals.length

    const firstAvg =
      vals.slice(0, Math.floor(vals.length / 2)).reduce((s, v) => s + v, 0) / Math.floor(vals.length / 2 || 1)
    const secondAvg =
      vals.slice(Math.floor(vals.length / 2)).reduce((s, v) => s + v, 0) / Math.ceil(vals.length / 2 || 1)

    const diff = Math.abs(secondAvg - firstAvg)
    const trend: "up" | "down" | "stable" = diff > avg * 0.05 ? (secondAvg > firstAvg ? "up" : "down") : "stable"

    return { min, max, avg, trend }
  }

  // FIXED: Mejor cálculo de intervalos para el eje X
  const getXAxisProps = useMemo(() => {
    if (data.length === 0) {
      return { interval: 0 }
    }

    const validData = data.filter(d => d.value !== null)
    if (validData.length <= 10) {
      return { interval: 0 } // Mostrar todos los ticks
    }
    if (validData.length <= 20) {
      return { interval: 0 } // Mostrar todos
    }
    if (validData.length <= 50) {
      return { interval: "preserveStartEnd" as const }
    }
    if (validData.length <= 100) {
      return { interval: "preserveStartEnd" as const }
    }

    // Para datasets grandes, usar tickCount en lugar de interval
    return { 
      tickCount: 10,
      interval: 0
    }
  }, [data])

  // FIXED: Nueva función para calcular el domain del eje X correctamente
  const getXAxisDomain = useMemo(() => {
    if (data.length === 0) return ["dataMin", "dataMax"]
    
    const validData = data.filter(d => d.value !== null)
    if (validData.length === 0) return ["dataMin", "dataMax"]
    
    const timestamps = validData.map(d => d.timestamp)
    const minTimestamp = Math.min(...timestamps)
    const maxTimestamp = Math.max(...timestamps)
    
    // Añadir un pequeño margen para asegurar que los puntos en los extremos sean visibles
    const margin = (maxTimestamp - minTimestamp) * 0.01
    
    return [minTimestamp - margin, maxTimestamp + margin]
  }, [data])

  const exportDataToFile = (format: "csv" | "json") => {
    if (!data.length) return
    const filename = `${sensorName}_${timeRange}.${format}`

    let content = ""
    if (format === "csv") {
      content = "Fecha Medición,Hora Medición,Llegada BD,Valor,Unidad,Batería,Señal\n"
      content += data
        .filter((p) => p.value !== null)
        .map((p) => `${p.date},${p.time},${p.fechaEnvio},${p.value},${unit},${p.bateria || "N/A"},${p.senal || "N/A"}`)
        .join("\n")
    } else {
      content = JSON.stringify(
        {
          sensor: { id: sensorId, name: sensorName, type: sensorType, unit },
          station: { id: stationId, name: stationName },
          location: { parcel: parcelName, zone: zoneName },
          timeRange,
          statistics,
          data: data.filter((p) => p.value !== null),
        },
        null,
        2,
      )
    }

    const blob = new Blob([content], {
      type: format === "csv" ? "text/csv" : "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{sensorName}</CardTitle>
            <div className="flex gap-2 text-sm text-gray-600">
              <span>{stationName}</span>
              <span>•</span>
              <span>{parcelName}</span>
              <span>•</span>
              <span>{zoneName}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline">{sensorType}</Badge>
            <Badge variant="outline">{unit}</Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-gray-500" />
                <Select
                  value={timeRange}
                  onValueChange={(val) => {
                    if (!useCustomDates) setTimeRange(val)
                  }}
                  disabled={useCustomDates}
                >
                  <SelectTrigger className="w-48">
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

              {statistics && (
                <div className="flex items-center gap-2">
                  <TrendingUp
                    className={`w-4 h-4 ${
                      statistics.trend === "up"
                        ? "text-green-600"
                        : statistics.trend === "down"
                          ? "text-red-600"
                          : "text-gray-600"
                    }`}
                  />
                  <span className="text-sm text-gray-600">
                    {statistics.trend === "up" ? "↗" : statistics.trend === "down" ? "↘" : "→"} Tendencia
                  </span>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => exportDataToFile("csv")}>
                <Download className="w-4 h-4 mr-1" />
                CSV
              </Button>
              <Button variant="outline" size="sm" onClick={() => exportDataToFile("json")}>
                <Download className="w-4 h-4 mr-1" />
                JSON
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center gap-2">
              <input
                id={`custom-${sensorId}`}
                type="checkbox"
                checked={useCustomDates}
                onChange={(e) => setUseCustomDates(e.target.checked)}
                className="w-4 h-4"
              />
              <label htmlFor={`custom-${sensorId}`} className="text-sm font-medium cursor-pointer">
                Usar rango personalizado
              </label>
            </div>

            {useCustomDates && (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-sm">Desde:</span>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm" className="w-40 justify-start font-normal bg-white">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {startDate ? format(startDate, "dd/MM/yyyy", { locale: es }) : "Seleccionar"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={setStartDate}
                        disabled={(d) => d > new Date() || (endDate && d > endDate)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm">Hasta:</span>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm" className="w-40 justify-start font-normal bg-white">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, "dd/MM/yyyy", { locale: es }) : "Seleccionar"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        disabled={(d) => d > new Date() || (startDate && d < startDate)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </>
            )}
          </div>
        </div>

        {statistics && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-lg border">
            {(["min", "max", "avg"] as const).map((k) => (
              <div key={k} className="text-center">
                <div className="text-sm text-gray-600 capitalize font-medium">
                  {k === "min" ? "Mínimo" : k === "max" ? "Máximo" : "Promedio"}
                </div>
                <div className="text-lg font-bold text-gray-900">
                  {statistics[k].toFixed(2)} <span className="text-sm font-normal text-gray-600">{unit}</span>
                </div>
              </div>
            ))}
            <div className="text-center">
              <div className="text-sm text-gray-600 font-medium">Rango</div>
              <div className="text-lg font-bold text-gray-900">
                {(statistics.max - statistics.min).toFixed(2)}{" "}
                <span className="text-sm font-normal text-gray-600">{unit}</span>
              </div>
            </div>
          </div>
        )}

        <div className="h-[500px] w-full">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin h-12 w-12 rounded-full border-4 border-blue-600 border-t-transparent mx-auto mb-4" />
                <p className="text-gray-600">Cargando datos del sensor...</p>
              </div>
            </div>
          ) : data.filter((d) => d.value !== null).length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500 border-2 border-dashed rounded-lg">
              <div className="text-center p-8">
                <Database className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <div className="text-lg font-medium">No hay datos disponibles</div>
                <div className="text-sm">No se encontraron datos para el período seleccionado</div>
                <div className="text-xs text-gray-400 mt-2">Intenta seleccionar un rango de fechas diferente</div>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.6} />

                <XAxis
                  dataKey="timestamp"
                  type="number"
                  domain={getXAxisDomain}
                  tickFormatter={(value) => formatXAxis(value, data.length)}
                  tick={{ fontSize: 10, fill: "#374151" }}
                  {...getXAxisProps}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  stroke="#9ca3af"
                  strokeWidth={1.5}
                  minTickGap={10} // Reducido para mostrar más ticks
                />

                <YAxis
                  tick={{ fontSize: 12, fill: "#374151" }}
                  domain={["auto", "auto"]}
                  stroke="#9ca3af"
                  strokeWidth={1.5}
                  label={{
                    value: `${sensorName} (${unit})`,
                    angle: -90,
                    position: "insideLeft",
                    style: { fontSize: 13, fill: "#374151", fontWeight: 600 },
                  }}
                />

                <Tooltip
                  content={(props) => (
                    <CustomTooltip
                      {...props}
                      sensorName={sensorName}
                      zoneName={zoneName}
                      parcelName={parcelName}
                      unit={unit}
                      color={color}
                    />
                  )}
                />

                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={color}
                  strokeWidth={2.5}
                  dot={false}
                  connectNulls={false}
                  activeDot={{
                    r: 6,
                    fill: color,
                    strokeWidth: 2,
                    stroke: "#fff",
                  }}
                  isAnimationActive={false}
                />

                {statistics && (
                  <ReferenceLine
                    y={statistics.avg}
                    stroke="#6b7280"
                    strokeDasharray="8 4"
                    strokeWidth={2}
                    label={{
                      value: `Promedio: ${statistics.avg.toFixed(2)} ${unit}`,
                      position: "right",
                      fontSize: 12,
                      fill: "#374151",
                      fontWeight: 600,
                    }}
                  />
                )}

                <Brush
                  dataKey="timestamp"
                  height={40}
                  stroke={color}
                  fill="#f9fafb"
                  tickFormatter={(value) => formatXAxis(value, data.length)}
                  travellerWidth={10}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="border-t pt-3 text-xs text-gray-500 bg-gray-50 p-3 rounded">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            <div>
              <span className="font-semibold">ID Sensor:</span> {sensorId}
            </div>
            <div>
              <span className="font-semibold">Última actualización:</span> {new Date().toLocaleString("es-PE")}
            </div>
            <div>
              <span className="font-semibold">Puntos de datos:</span> {data.filter((d) => d.value !== null).length}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from "recharts"
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Camera,
  BarChart3,
  Download,
  Thermometer,
  Droplets,
  Sun,
} from "lucide-react"

interface ZoneAnalysisData {
  id: string
  name: string
  description: string
  totalStations: number
  activeStations: number
  totalSensors: number
  dataPoints: number
  photos: Array<{
    id: string
    url: string
    caption: string
    timestamp: string
    type: "descriptive" | "temporal"
  }>
  sensorSummary: Array<{
    type: string
    count: number
    avgValue: number
    unit: string
    status: "normal" | "warning" | "critical"
    trend: "up" | "down" | "stable"
  }>
  environmentalConditions: {
    temperature: { current: number; min: number; max: number; optimal: [number, number] }
    humidity: { current: number; min: number; max: number; optimal: [number, number] }
    soilMoisture: { current: number; min: number; max: number; optimal: [number, number] }
    radiation: { current: number; min: number; max: number; optimal: [number, number] }
  }
  recommendations: Array<{
    id: string
    type: "irrigation" | "fertilization" | "pest_control" | "maintenance"
    priority: "high" | "medium" | "low"
    title: string
    description: string
    action: string
  }>
  trends: Array<{
    date: string
    temperature: number
    humidity: number
    soilMoisture: number
    radiation: number
  }>
}

const MOCK_ZONES = [
  {
    id: "zone_1",
    name: "Zona Norte - Cultivos Andinos",
    description: "Zona principal para cultivos andinos tradicionales con sistema de riego tecnificado",
  },
  {
    id: "zone_2",
    name: "Zona Sur - Quinua Orgánica",
    description: "Zona especializada en cultivo orgánico de quinua certificada",
  },
]

const generateMockAnalysis = (zoneId: string): ZoneAnalysisData => {
  const zone = MOCK_ZONES.find((z) => z.id === zoneId)!

  // Generar datos de tendencias
  const trends = []
  for (let i = 30; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    trends.push({
      date: date.toLocaleDateString("es-PE"),
      temperature: 20 + Math.sin((i / 30) * Math.PI * 2) * 5 + Math.random() * 2,
      humidity: 60 + Math.sin((i / 30) * Math.PI * 4) * 10 + Math.random() * 5,
      soilMoisture: 45 + Math.sin((i / 30) * Math.PI * 3) * 15 + Math.random() * 3,
      radiation: 300 + Math.sin((i / 30) * Math.PI * 2) * 200 + Math.random() * 50,
    })
  }

  return {
    id: zoneId,
    name: zone.name,
    description: zone.description,
    totalStations: zoneId === "zone_1" ? 3 : 2,
    activeStations: zoneId === "zone_1" ? 2 : 2,
    totalSensors: zoneId === "zone_1" ? 15 : 10,
    dataPoints: Math.floor(Math.random() * 10000) + 5000,
    photos: [
      {
        id: "photo_1",
        url: "/placeholder.svg?height=200&width=300",
        caption: "Vista general de la zona",
        timestamp: "2024-12-17 08:00:00",
        type: "descriptive",
      },
      {
        id: "photo_2",
        url: "/placeholder.svg?height=200&width=300",
        caption: "Estado actual del cultivo",
        timestamp: "2024-12-17 14:30:00",
        type: "temporal",
      },
    ],
    sensorSummary: [
      {
        type: "Temperatura",
        count: 3,
        avgValue: 22.5,
        unit: "°C",
        status: "normal",
        trend: "stable",
      },
      {
        type: "Humedad",
        count: 3,
        avgValue: 65.2,
        unit: "%",
        status: "normal",
        trend: "up",
      },
      {
        type: "Humedad del Suelo",
        count: 3,
        avgValue: 42.8,
        unit: "%",
        status: "warning",
        trend: "down",
      },
      {
        type: "Radiación",
        count: 2,
        avgValue: 485.3,
        unit: "W/m²",
        status: "normal",
        trend: "up",
      },
    ],
    environmentalConditions: {
      temperature: { current: 22.5, min: 18.2, max: 28.1, optimal: [20, 25] },
      humidity: { current: 65.2, min: 45.8, max: 78.9, optimal: [60, 70] },
      soilMoisture: { current: 42.8, min: 35.1, max: 55.2, optimal: [45, 60] },
      radiation: { current: 485.3, min: 120.5, max: 680.2, optimal: [400, 600] },
    },
    recommendations: [
      {
        id: "rec_1",
        type: "irrigation",
        priority: "high",
        title: "Riego Requerido",
        description: "La humedad del suelo está por debajo del rango óptimo",
        action: "Programar riego en las próximas 24 horas",
      },
      {
        id: "rec_2",
        type: "maintenance",
        priority: "medium",
        title: "Mantenimiento de Sensores",
        description: "Algunos sensores requieren calibración",
        action: "Revisar sensores de la estación Norte-B",
      },
      {
        id: "rec_3",
        type: "fertilization",
        priority: "low",
        title: "Fertilización Programada",
        description: "Próxima aplicación de nutrientes según cronograma",
        action: "Aplicar fertilizante NPK en 7 días",
      },
    ],
    trends,
  }
}

export function ZoneAnalysis() {
  const [selectedZone, setSelectedZone] = useState("zone_1")
  const [analysisData, setAnalysisData] = useState<ZoneAnalysisData>(generateMockAnalysis("zone_1"))

  const handleZoneChange = (zoneId: string) => {
    setSelectedZone(zoneId)
    setAnalysisData(generateMockAnalysis(zoneId))
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "normal":
        return "text-green-600"
      case "warning":
        return "text-yellow-600"
      case "critical":
        return "text-red-600"
      default:
        return "text-gray-600"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "normal":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />
      case "critical":
        return <AlertTriangle className="w-4 h-4 text-red-600" />
      default:
        return <CheckCircle className="w-4 h-4 text-gray-600" />
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="w-4 h-4 text-green-600" />
      case "down":
        return <TrendingDown className="w-4 h-4 text-red-600" />
      default:
        return <div className="w-4 h-4" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const exportAnalysis = () => {
    const content = JSON.stringify(analysisData, null, 2)
    const blob = new Blob([content], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `analisis_${analysisData.name.replace(/\s+/g, "_")}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Selector de Zona */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Análisis de Zona
            </CardTitle>
            <div className="flex items-center gap-4">
              <Select value={selectedZone} onValueChange={handleZoneChange}>
                <SelectTrigger className="w-64">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MOCK_ZONES.map((zone) => (
                    <SelectItem key={zone.id} value={zone.id}>
                      {zone.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={exportAnalysis} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Exportar
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{analysisData.totalStations}</div>
              <div className="text-sm text-gray-600">Estaciones Totales</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{analysisData.activeStations}</div>
              <div className="text-sm text-gray-600">Estaciones Activas</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{analysisData.totalSensors}</div>
              <div className="text-sm text-gray-600">Sensores Totales</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{analysisData.dataPoints.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Puntos de Datos</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Resumen</TabsTrigger>
          <TabsTrigger value="sensors">Sensores</TabsTrigger>
          <TabsTrigger value="trends">Tendencias</TabsTrigger>
          <TabsTrigger value="photos">Fotos</TabsTrigger>
          <TabsTrigger value="recommendations">Recomendaciones</TabsTrigger>
        </TabsList>

        {/* Resumen General */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Condiciones Ambientales Actuales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(analysisData.environmentalConditions).map(([key, condition]) => {
                  const isOptimal =
                    condition.current >= condition.optimal[0] && condition.current <= condition.optimal[1]
                  const icons = {
                    temperature: <Thermometer className="w-5 h-5" />,
                    humidity: <Droplets className="w-5 h-5" />,
                    soilMoisture: <Droplets className="w-5 h-5" />,
                    radiation: <Sun className="w-5 h-5" />,
                  }

                  return (
                    <Card key={key} className={`${isOptimal ? "border-green-200" : "border-yellow-200"}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          {icons[key as keyof typeof icons]}
                          <span className="font-medium capitalize">
                            {key === "soilMoisture" ? "Humedad del Suelo" : key}
                          </span>
                        </div>
                        <div className="text-2xl font-bold mb-1">
                          {condition.current.toFixed(1)}
                          <span className="text-sm font-normal ml-1">
                            {key === "temperature" ? "°C" : key === "radiation" ? "W/m²" : "%"}
                          </span>
                        </div>
                        <div className="text-xs text-gray-600">
                          Rango: {condition.min.toFixed(1)} - {condition.max.toFixed(1)}
                        </div>
                        <div className="text-xs text-gray-600">
                          Óptimo: {condition.optimal[0]} - {condition.optimal[1]}
                        </div>
                        <Badge variant={isOptimal ? "default" : "secondary"} className="mt-2">
                          {isOptimal ? "Óptimo" : "Fuera de rango"}
                        </Badge>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Resumen de Sensores */}
        <TabsContent value="sensors" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Estado de Sensores por Tipo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysisData.sensorSummary.map((sensor, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      {getStatusIcon(sensor.status)}
                      <div>
                        <div className="font-medium">{sensor.type}</div>
                        <div className="text-sm text-gray-600">{sensor.count} sensores activos</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-medium">
                          {sensor.avgValue.toFixed(1)} {sensor.unit}
                        </div>
                        <div className="text-sm text-gray-600">Promedio</div>
                      </div>
                      <div className="flex items-center gap-1">
                        {getTrendIcon(sensor.trend)}
                        <Badge variant="outline" className={getStatusColor(sensor.status)}>
                          {sensor.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tendencias */}
        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tendencias de los Últimos 30 Días</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ChartContainer
                  config={{
                    temperature: { label: "Temperatura (°C)", color: "#ef4444" },
                    humidity: { label: "Humedad (%)", color: "#3b82f6" },
                    soilMoisture: { label: "Humedad del Suelo (%)", color: "#10b981" },
                    radiation: { label: "Radiación (W/m²)", color: "#f59e0b" },
                  }}
                  className="h-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analysisData.trends} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line
                        type="monotone"
                        dataKey="temperature"
                        stroke="#ef4444"
                        strokeWidth={2}
                        dot={false}
                        name="Temperatura (°C)"
                      />
                      <Line
                        type="monotone"
                        dataKey="humidity"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        dot={false}
                        name="Humedad (%)"
                      />
                      <Line
                        type="monotone"
                        dataKey="soilMoisture"
                        stroke="#10b981"
                        strokeWidth={2}
                        dot={false}
                        name="Humedad del Suelo (%)"
                      />
                      <Line
                        type="monotone"
                        dataKey="radiation"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        dot={false}
                        name="Radiación (W/m²)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Fotos */}
        <TabsContent value="photos" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="w-5 h-5" />
                Registro Fotográfico
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {analysisData.photos.map((photo) => (
                  <Card key={photo.id}>
                    <CardContent className="p-4">
                      <img
                        src={photo.url || "/placeholder.svg"}
                        alt={photo.caption}
                        className="w-full h-48 object-cover rounded-lg mb-3"
                      />
                      <div className="space-y-2">
                        <div className="font-medium">{photo.caption}</div>
                        <div className="text-sm text-gray-600">{photo.timestamp}</div>
                        <Badge variant="outline">{photo.type === "descriptive" ? "Descriptiva" : "Temporal"}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recomendaciones */}
        <TabsContent value="recommendations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recomendaciones de Manejo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysisData.recommendations.map((rec) => (
                  <Card key={rec.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={getPriorityColor(rec.priority)}>{rec.priority.toUpperCase()}</Badge>
                            <Badge variant="outline">{rec.type.replace("_", " ").toUpperCase()}</Badge>
                          </div>
                          <h4 className="font-medium mb-1">{rec.title}</h4>
                          <p className="text-sm text-gray-600 mb-2">{rec.description}</p>
                          <p className="text-sm font-medium text-blue-600">{rec.action}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

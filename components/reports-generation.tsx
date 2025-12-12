"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Download, FileText, FileSpreadsheet, FileImage, Database, Camera, BarChart3, Clock } from "lucide-react"

interface ReportConfig {
  type: "station" | "zone"
  level: string
  dateFrom: string
  dateTo: string
  format: "csv" | "pdf" | "excel"
  includeSensors: string[]
  includePhotos: boolean
  includeAnalysis: boolean
  includeCharts: boolean
}

const AVAILABLE_SENSORS = [
  { id: "temp_amb", name: "Temperatura Ambiente", unit: "°C" },
  { id: "hum_amb", name: "Humedad Ambiente", unit: "%" },
  { id: "rad", name: "Radiación Solar", unit: "W/m²" },
  { id: "v_viento", name: "Velocidad del Viento", unit: "m/s" },
  { id: "d_viento", name: "Dirección del Viento", unit: "°" },
  { id: "lluvia", name: "Precipitación", unit: "ml" },
  { id: "hum_suelo", name: "Humedad del Suelo", unit: "%" },
  { id: "temp_suelo", name: "Temperatura del Suelo", unit: "°C" },
  { id: "cond", name: "Conductividad", unit: "µS/cm" },
  { id: "ph", name: "pH del Suelo", unit: "" },
  { id: "n", name: "Nitrógeno", unit: "ppm" },
  { id: "p", name: "Fósforo", unit: "ppm" },
  { id: "k", name: "Potasio", unit: "ppm" },
]

const STATIONS = [
  { id: "station_1", name: "Estación Norte-A-01", parcel: "Parcela Norte-A", zone: "Zona Norte" },
  { id: "station_2", name: "Estación Norte-B-01", parcel: "Parcela Norte-B", zone: "Zona Norte" },
  { id: "station_3", name: "Estación Sur-A-01", parcel: "Parcela Sur-A", zone: "Zona Sur" },
]

const ZONES = [
  { id: "zone_1", name: "Zona Norte - Cultivos Andinos", parcels: 2, stations: 2 },
  { id: "zone_2", name: "Zona Sur - Quinua Orgánica", parcels: 1, stations: 1 },
]

export function ReportsGeneration() {
  const [reportConfig, setReportConfig] = useState<ReportConfig>({
    type: "station",
    level: "",
    dateFrom: "",
    dateTo: "",
    format: "csv",
    includeSensors: [],
    includePhotos: false,
    includeAnalysis: false,
    includeCharts: false,
  })

  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [generatedReports, setGeneratedReports] = useState<
    Array<{
      id: string
      name: string
      type: string
      format: string
      size: string
      date: string
      downloadUrl: string
    }>
  >([])

  // Simular generación de reporte
  const generateReport = async () => {
    if (!reportConfig.level || !reportConfig.dateFrom || !reportConfig.dateTo) {
      alert("Por favor completa todos los campos requeridos")
      return
    }

    if (reportConfig.includeSensors.length === 0) {
      alert("Selecciona al menos un sensor para incluir en el reporte")
      return
    }

    setIsGenerating(true)
    setGenerationProgress(0)

    // Simular progreso de generación
    const steps = [
      { progress: 20, message: "Consultando base de datos..." },
      { progress: 40, message: "Procesando datos de sensores..." },
      { progress: 60, message: "Generando análisis estadístico..." },
      { progress: 80, message: "Creando gráficos..." },
      { progress: 100, message: "Finalizando reporte..." },
    ]

    for (const step of steps) {
      await new Promise((resolve) => setTimeout(resolve, 800))
      setGenerationProgress(step.progress)
    }

    // Crear reporte simulado
    const levelName =
      reportConfig.type === "station"
        ? STATIONS.find((s) => s.id === reportConfig.level)?.name
        : ZONES.find((z) => z.id === reportConfig.level)?.name

    const newReport = {
      id: `report_${Date.now()}`,
      name: `${reportConfig.type === "station" ? "Estación" : "Zona"} - ${levelName}`,
      type: reportConfig.type,
      format: reportConfig.format.toUpperCase(),
      size: reportConfig.format === "pdf" ? "2.3 MB" : reportConfig.format === "excel" ? "1.8 MB" : "450 KB",
      date: new Date().toLocaleString("es-PE"),
      downloadUrl: "#", // En producción sería la URL real del archivo
    }

    setGeneratedReports((prev) => [newReport, ...prev])
    setIsGenerating(false)
    setGenerationProgress(0)
  }

  const downloadReport = (report: any) => {
    // Simular descarga
    alert(`Descargando: ${report.name}.${report.format.toLowerCase()}`)
  }

  const toggleSensor = (sensorId: string) => {
    setReportConfig((prev) => ({
      ...prev,
      includeSensors: prev.includeSensors.includes(sensorId)
        ? prev.includeSensors.filter((id) => id !== sensorId)
        : [...prev.includeSensors, sensorId],
    }))
  }

  const selectAllSensors = () => {
    setReportConfig((prev) => ({
      ...prev,
      includeSensors: AVAILABLE_SENSORS.map((s) => s.id),
    }))
  }

  const clearAllSensors = () => {
    setReportConfig((prev) => ({
      ...prev,
      includeSensors: [],
    }))
  }

  const getFormatIcon = (format: string) => {
    switch (format.toLowerCase()) {
      case "csv":
        return <Database className="w-4 h-4" />
      case "pdf":
        return <FileText className="w-4 h-4" />
      case "excel":
        return <FileSpreadsheet className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Generación de Informes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="config" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="config">Configurar Reporte</TabsTrigger>
              <TabsTrigger value="history">Historial de Reportes</TabsTrigger>
            </TabsList>

            {/* Configuración de Reporte */}
            <TabsContent value="config" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Configuración Básica */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Configuración Básica</h3>

                  <div>
                    <Label>Tipo de Reporte</Label>
                    <Select
                      value={reportConfig.type}
                      onValueChange={(value: "station" | "zone") =>
                        setReportConfig({ ...reportConfig, type: value, level: "" })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="station">Por Estación</SelectItem>
                        <SelectItem value="zone">Por Zona Completa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>{reportConfig.type === "station" ? "Estación" : "Zona"}</Label>
                    <Select
                      value={reportConfig.level}
                      onValueChange={(value) => setReportConfig({ ...reportConfig, level: value })}
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={`Seleccionar ${reportConfig.type === "station" ? "estación" : "zona"}`}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {reportConfig.type === "station"
                          ? STATIONS.map((station) => (
                              <SelectItem key={station.id} value={station.id}>
                                {station.name} - {station.parcel}
                              </SelectItem>
                            ))
                          : ZONES.map((zone) => (
                              <SelectItem key={zone.id} value={zone.id}>
                                {zone.name} ({zone.stations} estaciones)
                              </SelectItem>
                            ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label>Fecha Desde</Label>
                      <Input
                        type="date"
                        value={reportConfig.dateFrom}
                        onChange={(e) => setReportConfig({ ...reportConfig, dateFrom: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Fecha Hasta</Label>
                      <Input
                        type="date"
                        value={reportConfig.dateTo}
                        onChange={(e) => setReportConfig({ ...reportConfig, dateTo: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Formato de Salida</Label>
                    <Select
                      value={reportConfig.format}
                      onValueChange={(value: "csv" | "pdf" | "excel") =>
                        setReportConfig({ ...reportConfig, format: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="csv">CSV (Datos tabulares)</SelectItem>
                        <SelectItem value="excel">Excel (Con gráficos)</SelectItem>
                        <SelectItem value="pdf">PDF (Reporte completo)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Opciones Avanzadas */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Opciones Avanzadas</h3>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="includePhotos"
                        checked={reportConfig.includePhotos}
                        onCheckedChange={(checked) => setReportConfig({ ...reportConfig, includePhotos: !!checked })}
                        disabled={reportConfig.type === "station"}
                      />
                      <Label htmlFor="includePhotos" className="flex items-center gap-2">
                        <Camera className="w-4 h-4" />
                        Incluir Fotos de la Zona
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="includeAnalysis"
                        checked={reportConfig.includeAnalysis}
                        onCheckedChange={(checked) => setReportConfig({ ...reportConfig, includeAnalysis: !!checked })}
                      />
                      <Label htmlFor="includeAnalysis" className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4" />
                        Incluir Análisis Estadístico
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="includeCharts"
                        checked={reportConfig.includeCharts}
                        onCheckedChange={(checked) => setReportConfig({ ...reportConfig, includeCharts: !!checked })}
                        disabled={reportConfig.format === "csv"}
                      />
                      <Label htmlFor="includeCharts" className="flex items-center gap-2">
                        <FileImage className="w-4 h-4" />
                        Incluir Gráficos
                      </Label>
                    </div>
                  </div>

                  {reportConfig.format === "csv" && (
                    <Alert>
                      <AlertDescription>
                        El formato CSV solo incluye datos tabulares. Para gráficos y análisis, usa Excel o PDF.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>

              {/* Selección de Sensores */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Sensores a Incluir</h3>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={selectAllSensors}>
                      Seleccionar Todos
                    </Button>
                    <Button variant="outline" size="sm" onClick={clearAllSensors}>
                      Limpiar
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-64 overflow-y-auto border rounded-lg p-4">
                  {AVAILABLE_SENSORS.map((sensor) => (
                    <div key={sensor.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={sensor.id}
                        checked={reportConfig.includeSensors.includes(sensor.id)}
                        onCheckedChange={() => toggleSensor(sensor.id)}
                      />
                      <Label htmlFor={sensor.id} className="text-sm cursor-pointer flex-1">
                        {sensor.name}
                      </Label>
                      <Badge variant="outline" className="text-xs">
                        {sensor.unit}
                      </Badge>
                    </div>
                  ))}
                </div>

                <div className="text-sm text-gray-600">
                  {reportConfig.includeSensors.length} de {AVAILABLE_SENSORS.length} sensores seleccionados
                </div>
              </div>

              {/* Generar Reporte */}
              <div className="border-t pt-4">
                {isGenerating ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 animate-spin" />
                      <span>Generando reporte...</span>
                    </div>
                    <Progress value={generationProgress} className="w-full" />
                  </div>
                ) : (
                  <Button onClick={generateReport} className="w-full" size="lg">
                    <Download className="w-4 h-4 mr-2" />
                    Generar Reporte
                  </Button>
                )}
              </div>
            </TabsContent>

            {/* Historial de Reportes */}
            <TabsContent value="history" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Reportes Generados</h3>
                <Badge variant="outline">{generatedReports.length} reportes</Badge>
              </div>

              {generatedReports.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No hay reportes generados</p>
                  <p className="text-sm">Configura y genera tu primer reporte</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {generatedReports.map((report) => (
                    <Card key={report.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {getFormatIcon(report.format)}
                            <div>
                              <div className="font-medium">{report.name}</div>
                              <div className="text-sm text-gray-600">
                                {report.format} • {report.size} • {report.date}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{report.type === "station" ? "Estación" : "Zona"}</Badge>
                            <Button size="sm" onClick={() => downloadReport(report)}>
                              <Download className="w-4 h-4 mr-1" />
                              Descargar
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

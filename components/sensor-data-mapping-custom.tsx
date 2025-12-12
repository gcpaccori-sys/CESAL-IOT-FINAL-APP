"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  ArrowRight,
  Database,
  Cpu,
  CheckCircle,
  AlertTriangle,
  Target,
  FileText,
  Hash,
  Volume2,
  ImageIcon,
  Save,
  Eye,
  Settings,
  Unlink,
  Radio,
  Clock,
  MapPin,
  Zap,
  Thermometer,
  Droplets,
  Wind,
  Sun,
  Leaf,
  Activity,
  Gauge,
} from "lucide-react"

interface RawSignal {
  id: string
  timestamp: string
  payload: any
  payloadType: "json" | "text" | "number" | "audio" | "image" | "unknown"
  hasStationId: boolean
  stationId?: string
  sendDate?: string
  rawData: string
  size: number
  processed: boolean
  sensorCount: number
}

interface Station {
  id: string
  nombre: string
  codigo: string
  zona: string
  parcela: string
  coordenadas: string
  estado: "online" | "warning" | "offline"
  sensores: StationSensor[]
}

interface StationSensor {
  id: string
  nombre: string
  tipo: string
  campo: string // Campo en el payload
  unidad: string
  rangoMin: number
  rangoMax: number
  activo: boolean
}

interface DataField {
  key: string
  value: any
  type: "number" | "string" | "boolean" | "date" | "timestamp" | "id"
  isStationId: boolean
  isTimestamp: boolean
  isSensorData: boolean
  selected: boolean
  mappedTo?: {
    stationId: string
    stationName: string
    sensorId: string
    sensorName: string
    sensorType: string
    sensorUnit: string
    customType?: string
    customUnit?: string
  }
}

interface StationMapping {
  id: string
  signalId: string
  stationId: string
  stationName: string
  sendDate: string
  sensorMappings: {
    fieldKey: string
    fieldValue: any
    sensorId: string
    sensorName: string
    sensorType: string
    sensorUnit: string
  }[]
  status: "pending" | "confirmed" | "error"
  timestamp: string
}

// Tipos de sensores disponibles
const SENSOR_TYPES = [
  { value: "temperatura", label: "Temperatura", icon: Thermometer, color: "text-red-600" },
  { value: "humedad", label: "Humedad", icon: Droplets, color: "text-blue-600" },
  { value: "viento", label: "Viento", icon: Wind, color: "text-gray-600" },
  { value: "radiacion", label: "Radiación Solar", icon: Sun, color: "text-yellow-600" },
  { value: "lluvia", label: "Precipitación", icon: Droplets, color: "text-cyan-600" },
  { value: "suelo", label: "Suelo", icon: Leaf, color: "text-green-600" },
  { value: "nutrientes", label: "Nutrientes", icon: Activity, color: "text-purple-600" },
  { value: "presion", label: "Presión", icon: Gauge, color: "text-indigo-600" },
  { value: "sistema", label: "Sistema", icon: Cpu, color: "text-gray-600" },
  { value: "otro", label: "Otro", icon: Gauge, color: "text-gray-600" },
]

// Unidades comunes por tipo
const COMMON_UNITS = {
  temperatura: ["°C", "°F", "K"],
  humedad: ["%", "%RH"],
  viento: ["m/s", "km/h", "mph", "°"],
  radiacion: ["W/m²", "lux", "µmol/m²/s"],
  lluvia: ["mm", "ml", "L/m²"],
  suelo: ["%", "%VWC", "kPa", "pH"],
  nutrientes: ["mg/kg", "ppm", "µS/cm"],
  presion: ["hPa", "Pa", "bar", "mmHg"],
  sistema: ["%", "V", "A", "W"],
  otro: ["unidad"],
}

// Datos simulados - Estaciones con sus sensores configurados
const MOCK_STATIONS: Station[] = [
  {
    id: "EST-NA-001",
    nombre: "Estación Norte A1",
    codigo: "EST-NA-001",
    zona: "Zona Norte",
    parcela: "Parcela A1",
    coordenadas: "-13.6345, -72.8756",
    estado: "online",
    sensores: [
      {
        id: "temp_amb",
        nombre: "Temperatura Ambiente",
        tipo: "temperatura",
        campo: "temp",
        unidad: "°C",
        rangoMin: -20,
        rangoMax: 60,
        activo: true,
      },
      {
        id: "hum_amb",
        nombre: "Humedad Ambiente",
        tipo: "humedad",
        campo: "hum",
        unidad: "%",
        rangoMin: 0,
        rangoMax: 100,
        activo: true,
      },
      {
        id: "rad_solar",
        nombre: "Radiación Solar",
        tipo: "radiacion",
        campo: "rad",
        unidad: "W/m²",
        rangoMin: 0,
        rangoMax: 1500,
        activo: true,
      },
      {
        id: "vel_viento",
        nombre: "Velocidad Viento",
        tipo: "viento",
        campo: "wind_speed",
        unidad: "m/s",
        rangoMin: 0,
        rangoMax: 50,
        activo: true,
      },
      {
        id: "dir_viento",
        nombre: "Dirección Viento",
        tipo: "viento",
        campo: "wind_dir",
        unidad: "°",
        rangoMin: 0,
        rangoMax: 360,
        activo: true,
      },
      {
        id: "lluvia",
        nombre: "Precipitación",
        tipo: "lluvia",
        campo: "rain",
        unidad: "mm",
        rangoMin: 0,
        rangoMax: 200,
        activo: true,
      },
      {
        id: "hum_suelo",
        nombre: "Humedad Suelo",
        tipo: "suelo",
        campo: "soil_hum",
        unidad: "%",
        rangoMin: 0,
        rangoMax: 100,
        activo: true,
      },
      {
        id: "temp_suelo",
        nombre: "Temperatura Suelo",
        tipo: "suelo",
        campo: "soil_temp",
        unidad: "°C",
        rangoMin: -10,
        rangoMax: 50,
        activo: true,
      },
      {
        id: "bateria",
        nombre: "Nivel Batería",
        tipo: "sistema",
        campo: "battery",
        unidad: "%",
        rangoMin: 0,
        rangoMax: 100,
        activo: true,
      },
    ],
  },
  {
    id: "EST-SB-002",
    nombre: "Estación Sur B2",
    codigo: "EST-SB-002",
    zona: "Zona Sur",
    parcela: "Parcela B2",
    coordenadas: "-13.6789, -72.8234",
    estado: "warning",
    sensores: [
      {
        id: "temp_amb",
        nombre: "Temperatura Ambiente",
        tipo: "temperatura",
        campo: "temp",
        unidad: "°C",
        rangoMin: -20,
        rangoMax: 60,
        activo: true,
      },
      {
        id: "hum_amb",
        nombre: "Humedad Ambiente",
        tipo: "humedad",
        campo: "hum",
        unidad: "%",
        rangoMin: 0,
        rangoMax: 100,
        activo: true,
      },
      {
        id: "presion",
        nombre: "Presión Atmosférica",
        tipo: "presion",
        campo: "pressure",
        unidad: "hPa",
        rangoMin: 800,
        rangoMax: 1200,
        activo: true,
      },
      {
        id: "bateria",
        nombre: "Nivel Batería",
        tipo: "sistema",
        campo: "battery",
        unidad: "%",
        rangoMin: 0,
        rangoMax: 100,
        activo: true,
      },
    ],
  },
]

// Señales simuladas con estructura de estación
const MOCK_PENDING_SIGNALS: RawSignal[] = [
  {
    id: "signal_pending_1",
    timestamp: "2024-12-17 15:30:25",
    payload: {
      id: "EST-NA-001",
      fecha_envio: "2024-12-17 15:30:20",
      temp: 22.5,
      hum: 65.2,
      rad: 850.3,
      wind_speed: 3.2,
      wind_dir: 135,
      rain: 2.1,
      soil_hum: 45.8,
      soil_temp: 18.7,
      battery: 85,
    },
    payloadType: "json",
    hasStationId: true,
    stationId: "EST-NA-001",
    sendDate: "2024-12-17 15:30:20",
    rawData: JSON.stringify({
      id: "EST-NA-001",
      fecha_envio: "2024-12-17 15:30:20",
      temp: 22.5,
      hum: 65.2,
      rad: 850.3,
      wind_speed: 3.2,
      wind_dir: 135,
      rain: 2.1,
      soil_hum: 45.8,
      soil_temp: 18.7,
      battery: 85,
    }),
    size: 256,
    processed: false,
    sensorCount: 9,
  },
  {
    id: "signal_pending_2",
    timestamp: "2024-12-17 15:25:10",
    payload: {
      station: "EST-SB-002",
      timestamp: "2024-12-17 15:25:05",
      temp: 18.7,
      hum: 72.1,
      pressure: 1013.2,
      battery: 25,
    },
    payloadType: "json",
    hasStationId: true,
    stationId: "EST-SB-002",
    sendDate: "2024-12-17 15:25:05",
    rawData: JSON.stringify({
      station: "EST-SB-002",
      timestamp: "2024-12-17 15:25:05",
      temp: 18.7,
      hum: 72.1,
      pressure: 1013.2,
      battery: 25,
    }),
    size: 145,
    processed: false,
    sensorCount: 4,
  },
  {
    id: "signal_pending_3",
    timestamp: "2024-12-17 15:20:15",
    payload: "EST-NA-001;2024-12-17 15:20:10;TEMP:19.5,HUM:68.3,BAT:92,SOIL:34.2",
    payloadType: "text",
    hasStationId: true,
    stationId: "EST-NA-001",
    sendDate: "2024-12-17 15:20:10",
    rawData: "EST-NA-001;2024-12-17 15:20:10;TEMP:19.5,HUM:68.3,BAT:92,SOIL:34.2",
    size: 68,
    processed: false,
    sensorCount: 4,
  },
]

export function SensorDataMapping() {
  const [pendingSignals, setPendingSignals] = useState<RawSignal[]>(MOCK_PENDING_SIGNALS)
  const [stations, setStations] = useState<Station[]>(MOCK_STATIONS)
  const [selectedSignal, setSelectedSignal] = useState<RawSignal | null>(null)
  const [dataFields, setDataFields] = useState<DataField[]>([])
  const [stationMappings, setStationMappings] = useState<StationMapping[]>([])
  const [isMapModalOpen, setIsMapModalOpen] = useState(false)
  const [selectedStation, setSelectedStation] = useState<Station | null>(null)
  const [customStationId, setCustomStationId] = useState("")

  // Procesar payload para extraer campos con identificación de estación y timestamp
  const processPayload = (signal: RawSignal): DataField[] => {
    const fields: DataField[] = []

    if (signal.payloadType === "json" && typeof signal.payload === "object") {
      Object.entries(signal.payload).forEach(([key, value]) => {
        const isStationId = ["id", "station", "station_id", "device_id"].includes(key.toLowerCase())
        const isTimestamp = ["fecha_envio", "timestamp", "send_date", "date"].includes(key.toLowerCase())
        const isSensorData = !isStationId && !isTimestamp

        fields.push({
          key,
          value,
          type: typeof value === "number" ? "number" : isTimestamp ? "timestamp" : isStationId ? "id" : "string",
          isStationId,
          isTimestamp,
          isSensorData,
          selected: false,
        })
      })
    } else if (signal.payloadType === "text") {
      const parts = signal.payload.split(";")
      if (parts.length >= 3) {
        fields.push({
          key: "station_id",
          value: parts[0],
          type: "id",
          isStationId: true,
          isTimestamp: false,
          isSensorData: false,
          selected: false,
        })

        fields.push({
          key: "timestamp",
          value: parts[1],
          type: "timestamp",
          isStationId: false,
          isTimestamp: true,
          isSensorData: false,
          selected: false,
        })

        const sensorData = parts[2]
        const pairs = sensorData.split(",")
        pairs.forEach((pair: string) => {
          const [key, value] = pair.split(":")
          if (key && value) {
            fields.push({
              key: key.trim().toLowerCase(),
              value: isNaN(Number(value)) ? value.trim() : Number(value),
              type: isNaN(Number(value)) ? "string" : "number",
              isStationId: false,
              isTimestamp: false,
              isSensorData: true,
              selected: false,
            })
          }
        })
      }
    }

    return fields
  }

  const openMappingModal = (signal: RawSignal) => {
    setSelectedSignal(signal)
    const fields = processPayload(signal)
    setDataFields(fields)
    setSelectedStation(null)
    setCustomStationId(signal.stationId || "")
    setIsMapModalOpen(true)
  }

  const handleFieldSelection = (fieldKey: string, selected: boolean) => {
    setDataFields((prev) => prev.map((field) => (field.key === fieldKey ? { ...field, selected } : field)))
  }

  const handleStationSelection = (stationId: string) => {
    const station = stations.find((s) => s.id === stationId)
    setSelectedStation(station || null)
  }

  const handleSensorMapping = (
    fieldKey: string,
    sensorId: string,
    customType?: string,
    customUnit?: string,
    customName?: string,
  ) => {
    if (!selectedStation) return

    const sensor = selectedStation.sensores.find((s) => s.id === sensorId)
    if (!sensor && !customType) return

    setDataFields((prev) =>
      prev.map((field) =>
        field.key === fieldKey
          ? {
              ...field,
              mappedTo: {
                stationId: selectedStation.id,
                stationName: selectedStation.nombre,
                sensorId: sensor?.id || `custom_${fieldKey}`,
                sensorName: customName || sensor?.nombre || `Sensor ${fieldKey}`,
                sensorType: customType || sensor?.tipo || "otro",
                sensorUnit: customUnit || sensor?.unidad || "",
                customType,
                customUnit,
              },
            }
          : field,
      ),
    )
  }

  const confirmStationMapping = () => {
    if (!selectedSignal || !selectedStation) return

    const stationIdField = dataFields.find((f) => f.isStationId)
    const timestampField = dataFields.find((f) => f.isTimestamp)
    const sensorFields = dataFields.filter((f) => f.selected && f.isSensorData && f.mappedTo)

    const newMapping: StationMapping = {
      id: `mapping_${Date.now()}`,
      signalId: selectedSignal.id,
      stationId: selectedStation.id,
      stationName: selectedStation.nombre,
      sendDate: timestampField?.value || selectedSignal.sendDate || new Date().toISOString(),
      sensorMappings: sensorFields.map((field) => ({
        fieldKey: field.key,
        fieldValue: field.value,
        sensorId: field.mappedTo!.sensorId,
        sensorName: field.mappedTo!.sensorName,
        sensorType: field.mappedTo!.sensorType,
        sensorUnit: field.mappedTo!.sensorUnit,
      })),
      status: "confirmed",
      timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
    }

    setStationMappings((prev) => [...prev, newMapping])

    // Crear sensores automáticamente y notificar a Gestión de Sensores
    sensorFields.forEach((field) => {
      const newSensor = {
        id: `sensor_${Date.now()}_${field.key}`,
        nombre: field.mappedTo!.sensorName,
        serie: `AUTO-${field.key.toUpperCase()}-${Date.now()}`,
        diseño: "Automático desde asignación",
        tipo: field.mappedTo!.sensorType as any,
        modelo: "Detectado automáticamente",
        procedencia: "Asignación de datos",
        instalador: "Sistema automático",
        fechaInstalacion: new Date().toISOString().split("T")[0],
        estacionId: selectedStation.id,
        estacionNombre: selectedStation.nombre,
        parcelaId: selectedStation.parcela,
        parcelaNombre: selectedStation.parcela,
        zonaId: selectedStation.zona,
        zonaNombre: selectedStation.zona,
        estado: "activo" as any,
        ultimaLectura: timestampField?.value || new Date().toISOString(),
        intervaloEsperado: 5,
        configuracion: {
          unidad: field.mappedTo!.sensorUnit,
          rangoMin: 0,
          rangoMax: 100,
          precision: 0.1,
          intervaloLectura: 5,
        },
        varianteVisualizacion: "default" as any,
        mostrarEnDashboard: true,
        alertas: {
          habilitadas: false,
          notificaciones: false,
        },
        datosRecientes: [
          {
            valor: field.value,
            timestamp: timestampField?.value || new Date().toISOString(),
            estado: "normal" as any,
          },
        ],
        notas: `Sensor creado automáticamente desde asignación de datos`,
        fechaCreacion: new Date().toISOString().replace("T", " ").substring(0, 19),
        fechaActualizacion: new Date().toISOString().replace("T", " ").substring(0, 19),
        creadoDesdeAsignacion: true,
      }

      // Notificar a Gestión de Sensores
      window.dispatchEvent(
        new CustomEvent("sensorFromMappingCreated", {
          detail: { sensor: newSensor, action: "created" },
        }),
      )
    })

    // Marcar señal como procesada
    setPendingSignals((prev) =>
      prev.map((signal) => (signal.id === selectedSignal.id ? { ...signal, processed: true } : signal)),
    )

    setIsMapModalOpen(false)
    setSelectedSignal(null)
    setDataFields([])
    setSelectedStation(null)
    setCustomStationId("")
  }

  const getFieldTypeIcon = (type: string) => {
    switch (type) {
      case "number":
        return <Hash className="w-4 h-4 text-blue-600" />
      case "timestamp":
        return <Clock className="w-4 h-4 text-purple-600" />
      case "id":
        return <Radio className="w-4 h-4 text-green-600" />
      case "string":
        return <FileText className="w-4 h-4 text-gray-600" />
      default:
        return <FileText className="w-4 h-4 text-gray-600" />
    }
  }

  const getPayloadTypeIcon = (type: string) => {
    switch (type) {
      case "json":
        return <Database className="w-4 h-4 text-blue-600" />
      case "text":
        return <FileText className="w-4 h-4 text-green-600" />
      case "number":
        return <Hash className="w-4 h-4 text-purple-600" />
      case "audio":
        return <Volume2 className="w-4 h-4 text-orange-600" />
      case "image":
        return <ImageIcon className="w-4 h-4 text-pink-600" />
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-600" />
    }
  }

  const getSensorTypeInfo = (type: string) => {
    return SENSOR_TYPES.find((t) => t.value === type) || SENSOR_TYPES[SENSOR_TYPES.length - 1]
  }

  // Estadísticas
  const totalPending = pendingSignals.filter((s) => !s.processed).length
  const totalMapped = stationMappings.length
  const activeStations = stations.filter((s) => s.estado === "online").length
  const totalSensors = stations.reduce((acc, station) => acc + station.sensores.filter((s) => s.activo).length, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Asignación de Datos por Estación</h2>
          <p className="text-gray-600">
            Mapea datos entrantes a estaciones y crea sensores automáticamente con datos reales
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4 mr-2" />
            Configurar Estaciones
          </Button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Señales Pendientes</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{totalPending}</div>
            <p className="text-xs text-muted-foreground">sin procesar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sensores Creados</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{totalMapped}</div>
            <p className="text-xs text-muted-foreground">con datos reales</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estaciones Activas</CardTitle>
            <MapPin className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{activeStations}</div>
            <p className="text-xs text-muted-foreground">en línea</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sensores Totales</CardTitle>
            <Zap className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{totalSensors}</div>
            <p className="text-xs text-muted-foreground">configurados</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">Señales Pendientes</TabsTrigger>
          <TabsTrigger value="mappings">Sensores Creados</TabsTrigger>
          <TabsTrigger value="stations">Estaciones Configuradas</TabsTrigger>
        </TabsList>

        {/* Señales Pendientes */}
        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Señales Pendientes de Asignación ({totalPending})</CardTitle>
              <p className="text-sm text-gray-600">
                Procesa señales entrantes para crear sensores automáticamente con datos reales
              </p>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Estación Detectada</TableHead>
                    <TableHead>Fecha Envío</TableHead>
                    <TableHead>Sensores</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Tamaño</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingSignals
                    .filter((signal) => !signal.processed)
                    .map((signal) => (
                      <TableRow key={signal.id}>
                        <TableCell>
                          <div className="text-sm">
                            <div>{signal.timestamp.split(" ")[1]}</div>
                            <div className="text-gray-600">{signal.timestamp.split(" ")[0]}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {signal.hasStationId ? (
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              <div>
                                <div className="font-mono text-sm font-medium">{signal.stationId}</div>
                                <div className="text-xs text-gray-600">
                                  {stations.find((s) => s.id === signal.stationId)?.nombre || "Estación no configurada"}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <AlertTriangle className="w-4 h-4 text-red-600" />
                              <span className="text-sm text-red-600">Sin ID de estación</span>
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {signal.sendDate ? (
                              <>
                                <div>{signal.sendDate.split(" ")[1]}</div>
                                <div className="text-gray-600">{signal.sendDate.split(" ")[0]}</div>
                              </>
                            ) : (
                              <span className="text-gray-400">No detectada</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{signal.sensorCount} sensores</Badge>
                            <Cpu className="w-4 h-4 text-blue-600" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getPayloadTypeIcon(signal.payloadType)}
                            <Badge>{signal.payloadType.toUpperCase()}</Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm">{signal.size} B</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm" onClick={() => openMappingModal(signal)}>
                              <Target className="w-3 h-3 mr-1" />
                              Mapear
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Eye className="w-3 h-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sensores Creados */}
        <TabsContent value="mappings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sensores Creados Automáticamente ({stationMappings.length})</CardTitle>
              <p className="text-sm text-gray-600">Sensores con datos reales creados desde asignación de señales</p>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Estación</TableHead>
                    <TableHead>Fecha Envío</TableHead>
                    <TableHead>Sensores Creados</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stationMappings.map((mapping) => (
                    <TableRow key={mapping.id}>
                      <TableCell>
                        <div className="text-sm">
                          <div>{mapping.timestamp.split(" ")[1]}</div>
                          <div className="text-gray-600">{mapping.timestamp.split(" ")[0]}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{mapping.stationName}</div>
                          <div className="text-sm text-gray-600 font-mono">{mapping.stationId}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{mapping.sendDate.split(" ")[1]}</div>
                          <div className="text-gray-600">{mapping.sendDate.split(" ")[0]}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {mapping.sensorMappings.slice(0, 3).map((sensor) => (
                            <div key={sensor.sensorId} className="flex items-center gap-2 text-sm">
                              <Badge variant="outline" className="text-xs">
                                {sensor.fieldKey}
                              </Badge>
                              <ArrowRight className="w-3 h-3 text-gray-400" />
                              <span className="text-xs">{sensor.sensorName}</span>
                            </div>
                          ))}
                          {mapping.sensorMappings.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{mapping.sensorMappings.length - 3} más
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            mapping.status === "confirmed"
                              ? "bg-green-100 text-green-800"
                              : mapping.status === "error"
                                ? "bg-red-100 text-red-800"
                                : "bg-yellow-100 text-yellow-800"
                          }
                        >
                          {mapping.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm">
                            <Eye className="w-3 h-3" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Unlink className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Estaciones Configuradas */}
        <TabsContent value="stations" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stations.map((station) => (
              <Card key={station.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {station.nombre}
                    </div>
                    <Badge
                      className={
                        station.estado === "online"
                          ? "bg-green-100 text-green-800"
                          : station.estado === "warning"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                      }
                    >
                      {station.estado}
                    </Badge>
                  </CardTitle>
                  <div className="text-sm text-gray-600">
                    <div>
                      Código: <span className="font-mono">{station.codigo}</span>
                    </div>
                    <div>
                      {station.zona} - {station.parcela}
                    </div>
                    <div>{station.coordenadas}</div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Sensores Configurados:</Label>
                      <Badge variant="outline">{station.sensores.filter((s) => s.activo).length} activos</Badge>
                    </div>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {station.sensores
                        .filter((s) => s.activo)
                        .map((sensor) => (
                          <div
                            key={sensor.id}
                            className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded"
                          >
                            <div>
                              <div className="font-medium">{sensor.nombre}</div>
                              <div className="text-xs text-gray-600">
                                Campo: <code>{sensor.campo}</code>
                              </div>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {sensor.unidad}
                            </Badge>
                          </div>
                        ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Modal de Mapeo por Estación */}
      <Dialog open={isMapModalOpen} onOpenChange={setIsMapModalOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Crear Sensores desde Datos de Estación</DialogTitle>
            <p className="text-sm text-gray-600">
              Señal: {selectedSignal?.id} - {selectedSignal?.timestamp}
            </p>
          </DialogHeader>

          <div className="space-y-6">
            {/* PASO 1: Selección de Estación */}
            <Card className="border-2 border-blue-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">
                    1
                  </span>
                  Seleccionar Estación de Destino
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <Label className="text-base font-medium">Estación Detectada Automáticamente</Label>
                    {selectedSignal?.hasStationId ? (
                      <div className="mt-2 flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <div>
                          <div className="font-mono font-bold text-lg">{selectedSignal.stationId}</div>
                          <div className="text-sm text-gray-600">
                            {stations.find((s) => s.id === selectedSignal.stationId)?.nombre ||
                              "⚠️ Estación no configurada"}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2 flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                        <span className="text-sm text-red-600">No se detectó ID de estación en los datos</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <Label className="text-base font-medium">Confirmar o Seleccionar Estación</Label>
                    <Select value={selectedStation?.id || ""} onValueChange={handleStationSelection}>
                      <SelectTrigger
                        className={`mt-2 h-12 text-base ${
                          !selectedStation ? "animate-pulse border-orange-300 bg-orange-50" : ""
                        }`}
                      >
                        <SelectValue placeholder="🔍 Seleccionar estación configurada" />
                      </SelectTrigger>
                      <SelectContent>
                        {stations.map((station) => (
                          <SelectItem key={station.id} value={station.id}>
                            <div className="py-1">
                              <div className="font-medium text-base">{station.nombre}</div>
                              <div className="text-sm text-gray-600">
                                📍 {station.codigo} - {station.zona} - {station.parcela}
                              </div>
                              <div className="text-xs text-gray-500">
                                {station.sensores.filter((s) => s.activo).length} sensores activos
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {!selectedStation && (
                      <p className="text-sm text-orange-600 mt-1 animate-pulse">
                        ⚠️ Selecciona una estación para continuar
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* PASO 2: Solo se muestra si hay estación seleccionada */}
            {selectedStation && (
              <>
                <Card className="border-2 border-green-200">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <span className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">
                        2
                      </span>
                      Mapear Campos de Datos para Crear Sensores
                    </CardTitle>
                    <p className="text-sm text-gray-600">
                      Estación seleccionada: <strong>{selectedStation.nombre}</strong> ({selectedStation.codigo}) →{" "}
                      <strong>Los sensores aparecerán en {selectedStation.parcela}</strong> del dashboard
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-12 gap-6">
                      {/* Información de Contexto - Columna Izquierda */}
                      <div className="col-span-3 space-y-4">
                        <div>
                          <Label className="text-sm font-medium text-green-700">📡 ID de Estación</Label>
                          <div className="mt-1 space-y-1">
                            {dataFields
                              .filter((f) => f.isStationId)
                              .map((field) => (
                                <div
                                  key={field.key}
                                  className="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded text-sm"
                                >
                                  <Radio className="w-3 h-3 text-green-600" />
                                  <Badge variant="outline" className="text-xs">
                                    {field.key}
                                  </Badge>
                                  <code className="text-xs">{String(field.value)}</code>
                                </div>
                              ))}
                          </div>
                        </div>

                        <div>
                          <Label className="text-sm font-medium text-purple-700">🕒 Fecha de Envío</Label>
                          <div className="mt-1 space-y-1">
                            {dataFields
                              .filter((f) => f.isTimestamp)
                              .map((field) => (
                                <div
                                  key={field.key}
                                  className="flex items-center gap-2 p-2 bg-purple-50 border border-purple-200 rounded text-sm"
                                >
                                  <Clock className="w-3 h-3 text-purple-600" />
                                  <Badge variant="outline" className="text-xs">
                                    {field.key}
                                  </Badge>
                                  <code className="text-xs">{String(field.value)}</code>
                                </div>
                              ))}
                          </div>
                        </div>
                      </div>

                      {/* Datos de Sensores - Columna Principal MÁS GRANDE */}
                      <div className="col-span-9">
                        <Label className="text-sm font-medium text-blue-700 mb-3 block">
                          🔧 Datos de Sensores Detectados - Crear Sensores Automáticamente
                        </Label>
                        <div className="border border-blue-200 rounded-lg bg-blue-50/30 p-4">
                          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                            {dataFields
                              .filter((f) => f.isSensorData)
                              .map((field) => (
                                <div
                                  key={field.key}
                                  className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm"
                                >
                                  <div className="flex items-center gap-3 mb-2">
                                    <Checkbox
                                      checked={field.selected}
                                      onCheckedChange={(checked) => handleFieldSelection(field.key, checked as boolean)}
                                      className="mt-1"
                                    />
                                    <div className="flex items-center gap-2 flex-1">
                                      <Hash className="w-4 h-4 text-blue-600" />
                                      <Badge variant="outline" className="font-mono">
                                        {field.key}
                                      </Badge>
                                      <code className="text-sm bg-gray-100 px-2 py-1 rounded font-bold text-blue-800">
                                        {String(field.value)}
                                      </code>
                                      <span className="text-xs text-gray-500">({typeof field.value})</span>
                                    </div>
                                  </div>

                                  {field.selected && (
                                    <div className="ml-8 mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
                                      <div className="grid grid-cols-3 gap-3">
                                        {/* Selector de Sensor Existente */}
                                        <div>
                                          <Label className="text-xs text-gray-600 mb-1 block">
                                            Sensor de la estación:
                                          </Label>
                                          <Select
                                            value={
                                              field.mappedTo && !field.mappedTo.customType
                                                ? field.mappedTo.sensorId
                                                : ""
                                            }
                                            onValueChange={(sensorId) => handleSensorMapping(field.key, sensorId)}
                                          >
                                            <SelectTrigger className="h-8">
                                              <SelectValue placeholder="Sensor existente" />
                                            </SelectTrigger>
                                            <SelectContent>
                                              {selectedStation.sensores
                                                .filter((s) => s.activo)
                                                .map((sensor) => (
                                                  <SelectItem key={sensor.id} value={sensor.id}>
                                                    <div className="flex items-center gap-2">
                                                      <span className="text-sm">{sensor.nombre}</span>
                                                      <Badge variant="outline" className="text-xs">
                                                        {sensor.unidad}
                                                      </Badge>
                                                    </div>
                                                  </SelectItem>
                                                ))}
                                            </SelectContent>
                                          </Select>

                                          {/* Campo personalizado para nombre de sensor */}
                                          {field.mappedTo?.customType && (
                                            <div className="mt-2">
                                              <Label className="text-xs text-gray-600 mb-1 block">
                                                Nombre del sensor:
                                              </Label>
                                              <input
                                                type="text"
                                                placeholder="Ej: Sensor de pH"
                                                className="w-full h-8 px-2 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                value={
                                                  field.mappedTo?.sensorName?.replace(`Sensor ${field.key}`, "") || ""
                                                }
                                                onChange={(e) => {
                                                  const customName = e.target.value || `Sensor ${field.key}`
                                                  handleSensorMapping(
                                                    field.key,
                                                    "",
                                                    field.mappedTo?.customType,
                                                    field.mappedTo?.customUnit,
                                                    customName,
                                                  )
                                                }}
                                              />
                                            </div>
                                          )}
                                        </div>

                                        {/* Tipo de Sensor Personalizado */}
                                        <div>
                                          <Label className="text-xs text-gray-600 mb-1 block">Tipo de sensor:</Label>
                                          <Select
                                            value={field.mappedTo?.customType || field.mappedTo?.sensorType || ""}
                                            onValueChange={(type) =>
                                              handleSensorMapping(field.key, "", type, field.mappedTo?.customUnit || "")
                                            }
                                          >
                                            <SelectTrigger className="h-8">
                                              <SelectValue placeholder="Tipo" />
                                            </SelectTrigger>
                                            <SelectContent>
                                              {SENSOR_TYPES.map((type) => (
                                                <SelectItem key={type.value} value={type.value}>
                                                  <div className="flex items-center gap-2">
                                                    <type.icon className={`w-3 h-3 ${type.color}`} />
                                                    <span className="text-sm">{type.label}</span>
                                                  </div>
                                                </SelectItem>
                                              ))}
                                            </SelectContent>
                                          </Select>

                                          {/* Campo personalizado para tipo "otro" */}
                                          {(field.mappedTo?.customType === "otro" ||
                                            field.mappedTo?.sensorType === "otro") && (
                                            <div className="mt-2">
                                              <Label className="text-xs text-gray-600 mb-1 block">
                                                Especificar tipo:
                                              </Label>
                                              <input
                                                type="text"
                                                placeholder="Ej: Conductividad, pH, etc."
                                                className="w-full h-8 px-2 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                value={
                                                  field.mappedTo?.customType === "otro"
                                                    ? field.mappedTo?.sensorName?.replace(`Sensor ${field.key}`, "") ||
                                                      ""
                                                    : ""
                                                }
                                                onChange={(e) => {
                                                  const customTypeName = e.target.value
                                                  handleSensorMapping(
                                                    field.key,
                                                    "",
                                                    "otro",
                                                    field.mappedTo?.customUnit || "",
                                                    customTypeName || "Otro",
                                                  )
                                                }}
                                              />
                                            </div>
                                          )}
                                        </div>

                                        {/* Unidad de Medida */}
                                        <div>
                                          <Label className="text-xs text-gray-600 mb-1 block">Unidad:</Label>
                                          <div className="flex gap-1">
                                            <Select
                                              value={field.mappedTo?.customUnit || field.mappedTo?.sensorUnit || ""}
                                              onValueChange={(unit) =>
                                                handleSensorMapping(
                                                  field.key,
                                                  "",
                                                  field.mappedTo?.customType || field.mappedTo?.sensorType || "otro",
                                                  unit,
                                                )
                                              }
                                            >
                                              <SelectTrigger className="h-8 flex-1">
                                                <SelectValue placeholder="Unidad" />
                                              </SelectTrigger>
                                              <SelectContent>
                                                {COMMON_UNITS[
                                                  (field.mappedTo?.customType ||
                                                    field.mappedTo?.sensorType ||
                                                    "otro") as keyof typeof COMMON_UNITS
                                                ]
                                                  ?.filter(Boolean)
                                                  .map((unit) => (
                                                    <SelectItem key={unit} value={unit}>
                                                      {unit}
                                                    </SelectItem>
                                                  ))}
                                              </SelectContent>
                                            </Select>
                                          </div>

                                          {/* Campo personalizado para unidad */}
                                          <div className="mt-2">
                                            <Label className="text-xs text-gray-600 mb-1 block">
                                              Unidad personalizada:
                                            </Label>
                                            <input
                                              type="text"
                                              placeholder="Ej: ppm, µS/cm, etc."
                                              className="w-full h-8 px-2 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                              value={
                                                field.mappedTo?.customUnit &&
                                                !COMMON_UNITS[
                                                  (field.mappedTo?.customType ||
                                                    field.mappedTo?.sensorType ||
                                                    "otro") as keyof typeof COMMON_UNITS
                                                ]?.includes(field.mappedTo.customUnit)
                                                  ? field.mappedTo.customUnit
                                                  : ""
                                              }
                                              onChange={(e) => {
                                                const customUnit = e.target.value
                                                handleSensorMapping(
                                                  field.key,
                                                  "",
                                                  field.mappedTo?.customType || field.mappedTo?.sensorType || "otro",
                                                  customUnit || "unidad",
                                                )
                                              }}
                                            />
                                          </div>
                                        </div>
                                      </div>

                                      {field.mappedTo && (
                                        <div className="mt-2 flex items-center gap-2 text-xs text-green-700">
                                          <CheckCircle className="w-3 h-3" />
                                          <span>
                                            ✅ Sensor configurado como:{" "}
                                            <strong>
                                              {getSensorTypeInfo(field.mappedTo!.sensorType).label} (
                                              {field.mappedTo!.sensorUnit})
                                            </strong>
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* PASO 3: Resumen Compacto - Solo si hay mapeos */}
                {dataFields.some((f) => f.selected && f.mappedTo) && (
                  <Card className="border-2 border-orange-200">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <span className="bg-orange-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                          3
                        </span>
                        Resumen - Sensores a Crear
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-orange-50 p-3 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="w-4 h-4 text-orange-600" />
                          <span className="font-medium text-sm">📡 {selectedStation.nombre}</span>
                          <Badge variant="outline" className="text-xs">
                            {selectedStation.codigo}
                          </Badge>
                          <span className="text-xs text-gray-600">
                            → Sensores aparecerán en <strong>{selectedStation.parcela}</strong> del dashboard
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {dataFields
                            .filter((f) => f.selected && f.mappedTo)
                            .map((field) => (
                              <div key={field.key} className="flex items-center gap-1 bg-white p-1 rounded">
                                <Badge variant="outline" className="text-xs">
                                  {field.key}
                                </Badge>
                                <ArrowRight className="w-2 h-2 text-gray-400" />
                                <span className="text-xs truncate">
                                  {getSensorTypeInfo(field.mappedTo!.sensorType).label} ({field.mappedTo!.sensorUnit})
                                </span>
                              </div>
                            ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}

            {/* Acciones */}
            <div className="flex justify-between items-center pt-4 border-t">
              <div className="text-sm text-gray-600">
                {!selectedStation
                  ? "👆 Primero selecciona una estación para continuar"
                  : dataFields.filter((f) => f.selected && f.mappedTo).length === 0
                    ? "👆 Selecciona y configura al menos un campo para crear sensores"
                    : `✅ Listo para crear ${dataFields.filter((f) => f.selected && f.mappedTo).length} sensores con datos reales`}
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setIsMapModalOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  onClick={confirmStationMapping}
                  disabled={!selectedStation || !dataFields.some((f) => f.selected && f.mappedTo)}
                  className="min-w-[200px]"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Crear Sensores con Datos Reales
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Información */}
      <Alert className="border-blue-200 bg-blue-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription className="text-blue-800">
          <strong>Creación Automática de Sensores:</strong> Esta sección procesa señales entrantes y crea sensores
          automáticamente con datos reales. Los sensores creados aquí aparecerán inmediatamente en "Personalización de
          Sensores" donde podrás configurar su visualización, alertas y calibración. Solo se crean sensores que
          realmente reciben datos.
        </AlertDescription>
      </Alert>
    </div>
  )
}

export { SensorDataMapping as SensorDataMappingCustom }

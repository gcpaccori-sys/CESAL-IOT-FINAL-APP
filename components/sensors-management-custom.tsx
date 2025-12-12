"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Cpu,
  Search,
  Filter,
  Download,
  Upload,
  CheckCircle,
  Activity,
  Thermometer,
  Droplets,
  Wind,
  Sun,
  Leaf,
  Camera,
  Mic,
  Gauge,
  Info,
  Eye,
  Settings,
  BarChart3,
  Bell,
  Wrench,
} from "lucide-react"

interface Sensor {
  id: string
  nombre: string
  serie: string
  diseño: string
  tipo:
    | "temperatura"
    | "humedad"
    | "viento"
    | "radiacion"
    | "lluvia"
    | "suelo"
    | "nutrientes"
    | "imagen"
    | "audio"
    | "otro"
  modelo: string
  procedencia: string
  instalador: string
  fechaInstalacion: string
  estacionId: string
  estacionNombre: string
  parcelaId: string
  parcelaNombre: string
  zonaId: string
  zonaNombre: string
  estado: "activo" | "inactivo" | "mantenimiento" | "error"
  ultimaLectura?: string
  intervaloEsperado: number
  configuracion: {
    unidad: string
    rangoMin: number
    rangoMax: number
    precision: number
    intervaloLectura: number
    calibracion?: string
  }
  ubicacion?: {
    lat: number
    lng: number
    altitud?: number
  }
  // Configuración de visualización
  varianteVisualizacion: "default" | "gauge" | "minimal" | "animated" | "gradient"
  mostrarEnDashboard: boolean
  // Configuración de alertas
  alertas: {
    habilitadas: boolean
    umbralMin?: number
    umbralMax?: number
    notificaciones: boolean
  }
  // Datos en tiempo real (simulados)
  datosRecientes: {
    valor: number
    timestamp: string
    estado: "normal" | "warning" | "critical"
  }[]
  notas: string
  fechaCreacion: string
  fechaActualizacion: string
  // Indica si fue creado desde asignación de datos
  creadoDesdeAsignacion: boolean
}

// Datos simulados - Sensores que YA EXISTEN (creados desde Asignación de Datos)
const MOCK_EXISTING_SENSORS: Sensor[] = [
  {
    id: "sensor_001",
    nombre: "Termómetro Principal Norte",
    serie: "TMP-2024-001",
    diseño: "Resistivo PT100",
    tipo: "temperatura",
    modelo: "DS18B20-WP",
    procedencia: "Dallas Semiconductor",
    instalador: "Juan Pérez",
    fechaInstalacion: "2024-01-15",
    estacionId: "EST-NA-001",
    estacionNombre: "Estación Norte A",
    parcelaId: "parcela_001",
    parcelaNombre: "Parcela A1",
    zonaId: "zona_001",
    zonaNombre: "Zona Norte",
    estado: "activo",
    ultimaLectura: "2024-12-17 14:30:25",
    intervaloEsperado: 5,
    configuracion: {
      unidad: "°C",
      rangoMin: -40,
      rangoMax: 85,
      precision: 0.1,
      intervaloLectura: 5,
      calibracion: "Calibrado 2024-01-15",
    },
    ubicacion: {
      lat: -12.0464,
      lng: -77.0428,
      altitud: 154,
    },
    varianteVisualizacion: "gauge",
    mostrarEnDashboard: true,
    alertas: {
      habilitadas: true,
      umbralMin: 5,
      umbralMax: 35,
      notificaciones: true,
    },
    datosRecientes: [
      { valor: 22.5, timestamp: "2024-12-17 14:30:25", estado: "normal" },
      { valor: 23.1, timestamp: "2024-12-17 14:25:25", estado: "normal" },
      { valor: 22.8, timestamp: "2024-12-17 14:20:25", estado: "normal" },
    ],
    notas: "Sensor principal para temperatura ambiente",
    fechaCreacion: "2024-01-15 10:00:00",
    fechaActualizacion: "2024-12-17 14:30:25",
    creadoDesdeAsignacion: true,
  },
  {
    id: "sensor_002",
    nombre: "Higrómetro Capacitivo A1",
    serie: "HUM-2024-002",
    diseño: "Capacitivo",
    tipo: "humedad",
    modelo: "SHT30-DIS",
    procedencia: "Sensirion",
    instalador: "María García",
    fechaInstalacion: "2024-01-16",
    estacionId: "EST-NA-001",
    estacionNombre: "Estación Norte A",
    parcelaId: "parcela_001",
    parcelaNombre: "Parcela A1",
    zonaId: "zona_001",
    zonaNombre: "Zona Norte",
    estado: "activo",
    ultimaLectura: "2024-12-17 14:30:25",
    intervaloEsperado: 5,
    configuracion: {
      unidad: "%RH",
      rangoMin: 0,
      rangoMax: 100,
      precision: 0.1,
      intervaloLectura: 5,
    },
    ubicacion: {
      lat: -12.0464,
      lng: -77.0428,
      altitud: 154,
    },
    varianteVisualizacion: "animated",
    mostrarEnDashboard: true,
    alertas: {
      habilitadas: true,
      umbralMin: 30,
      umbralMax: 80,
      notificaciones: false,
    },
    datosRecientes: [
      { valor: 65.2, timestamp: "2024-12-17 14:30:25", estado: "normal" },
      { valor: 64.8, timestamp: "2024-12-17 14:25:25", estado: "normal" },
      { valor: 66.1, timestamp: "2024-12-17 14:20:25", estado: "normal" },
    ],
    notas: "Sensor de humedad relativa ambiente",
    fechaCreacion: "2024-01-16 09:30:00",
    fechaActualizacion: "2024-12-17 14:30:25",
    creadoDesdeAsignacion: true,
  },
  {
    id: "sensor_003",
    nombre: "Anemómetro Digital",
    serie: "WIN-2024-003",
    diseño: "Ultrasonico",
    tipo: "viento",
    modelo: "WS-UMB",
    procedencia: "Lufft",
    instalador: "Carlos López",
    fechaInstalacion: "2024-01-20",
    estacionId: "EST-SB-002",
    estacionNombre: "Estación Sur B",
    parcelaId: "parcela_003",
    parcelaNombre: "Parcela B1",
    zonaId: "zona_002",
    zonaNombre: "Zona Sur",
    estado: "mantenimiento",
    intervaloEsperado: 1,
    configuracion: {
      unidad: "m/s",
      rangoMin: 0,
      rangoMax: 60,
      precision: 0.1,
      intervaloLectura: 1,
    },
    varianteVisualizacion: "default",
    mostrarEnDashboard: false,
    alertas: {
      habilitadas: false,
      notificaciones: false,
    },
    datosRecientes: [],
    notas: "En mantenimiento preventivo",
    fechaCreacion: "2024-01-20 11:00:00",
    fechaActualizacion: "2024-12-15 08:00:00",
    creadoDesdeAsignacion: true,
  },
]

const SENSOR_TYPES = [
  { value: "temperatura", label: "Temperatura", icon: Thermometer, color: "text-red-600" },
  { value: "humedad", label: "Humedad", icon: Droplets, color: "text-blue-600" },
  { value: "viento", label: "Viento", icon: Wind, color: "text-gray-600" },
  { value: "radiacion", label: "Radiación Solar", icon: Sun, color: "text-yellow-600" },
  { value: "lluvia", label: "Precipitación", icon: Droplets, color: "text-cyan-600" },
  { value: "suelo", label: "Suelo", icon: Leaf, color: "text-green-600" },
  { value: "nutrientes", label: "Nutrientes", icon: Activity, color: "text-purple-600" },
  { value: "imagen", label: "Cámara", icon: Camera, color: "text-pink-600" },
  { value: "audio", label: "Audio", icon: Mic, color: "text-orange-600" },
  { value: "otro", label: "Otro", icon: Gauge, color: "text-gray-600" },
]

const SENSOR_STATES = [
  { value: "activo", label: "Activo", color: "bg-green-100 text-green-800" },
  { value: "inactivo", label: "Inactivo", color: "bg-gray-100 text-gray-800" },
  { value: "mantenimiento", label: "Mantenimiento", color: "bg-yellow-100 text-yellow-800" },
  { value: "error", label: "Error", color: "bg-red-100 text-red-800" },
]

const VISUALIZATION_VARIANTS = [
  { value: "default", label: "Clásico", icon: "📊" },
  { value: "gauge", label: "Gauge", icon: "⚡" },
  { value: "minimal", label: "Minimal", icon: "📋" },
  { value: "animated", label: "Animado", icon: "🎨" },
  { value: "gradient", label: "Gradiente", icon: "🌈" },
]

export function SensorsManagement() {
  const [sensors, setSensors] = useState<Sensor[]>(MOCK_EXISTING_SENSORS)
  const [selectedSensor, setSelectedSensor] = useState<Sensor | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [filterState, setFilterState] = useState<string>("all")
  const [activeTab, setActiveTab] = useState("overview")

  // Listener para nuevos sensores desde asignación de datos
  useEffect(() => {
    const handleNewSensorFromMapping = (event: any) => {
      const { sensor, action } = event.detail

      if (action === "created" && sensor.creadoDesdeAsignacion) {
        setSensors((prev) => {
          const existing = prev.find((s) => s.id === sensor.id)
          if (!existing) {
            return [...prev, sensor]
          }
          return prev
        })
      } else if (action === "updated") {
        setSensors((prev) => prev.map((s) => (s.id === sensor.id ? { ...s, ...sensor } : s)))
      }
    }

    window.addEventListener("sensorFromMappingCreated", handleNewSensorFromMapping)
    return () => window.removeEventListener("sensorFromMappingCreated", handleNewSensorFromMapping)
  }, [])

  const getSensorTypeInfo = useCallback((type: string) => {
    return SENSOR_TYPES.find((t) => t.value === type) || SENSOR_TYPES[SENSOR_TYPES.length - 1]
  }, [])

  const getSensorStateInfo = useCallback((state: string) => {
    return SENSOR_STATES.find((s) => s.value === state) || SENSOR_STATES[1]
  }, [])

  const handleEditSensor = useCallback((sensor: Sensor) => {
    setSelectedSensor(sensor)
    setIsEditModalOpen(true)
  }, [])

  const handleUpdateSensor = useCallback(() => {
    if (!selectedSensor) return

    setSensors((prev) =>
      prev.map((sensor) =>
        sensor.id === selectedSensor.id
          ? {
              ...selectedSensor,
              fechaActualizacion: new Date().toISOString().replace("T", " ").substring(0, 19),
            }
          : sensor,
      ),
    )

    // Notificar al dashboard
    window.dispatchEvent(
      new CustomEvent("sensorUpdated", {
        detail: { sensor: selectedSensor, action: "updated" },
      }),
    )

    setIsEditModalOpen(false)
    setSelectedSensor(null)
  }, [selectedSensor])

  const handleToggleDashboard = useCallback((sensorId: string) => {
    setSensors((prev) =>
      prev.map((sensor) =>
        sensor.id === sensorId
          ? {
              ...sensor,
              mostrarEnDashboard: !sensor.mostrarEnDashboard,
              fechaActualizacion: new Date().toISOString().replace("T", " ").substring(0, 19),
            }
          : sensor,
      ),
    )
  }, [])

  const handleChangeVariant = useCallback((sensorId: string, newVariant: string) => {
    setSensors((prev) =>
      prev.map((sensor) =>
        sensor.id === sensorId
          ? {
              ...sensor,
              varianteVisualizacion: newVariant as Sensor["varianteVisualizacion"],
              fechaActualizacion: new Date().toISOString().replace("T", " ").substring(0, 19),
            }
          : sensor,
      ),
    )
  }, [])

  const filteredSensors = useMemo(() => {
    return sensors.filter((sensor) => {
      const matchesSearch =
        searchTerm === "" ||
        sensor.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sensor.serie.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sensor.estacionNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sensor.parcelaNombre.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesType = filterType === "all" || sensor.tipo === filterType
      const matchesState = filterState === "all" || sensor.estado === filterState

      return matchesSearch && matchesType && matchesState
    })
  }, [sensors, searchTerm, filterType, filterState])

  // Estadísticas
  const totalSensors = sensors.length
  const activeSensors = sensors.filter((s) => s.estado === "activo").length
  const dashboardSensors = sensors.filter((s) => s.mostrarEnDashboard).length
  const sensorsWithAlerts = sensors.filter((s) => s.alertas.habilitadas).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Personalización de Sensores</h2>
          <p className="text-gray-600">
            Configura la visualización y comportamiento de sensores existentes con datos en tiempo real
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Exportar Config
          </Button>
          <Button variant="outline" size="sm">
            <Upload className="w-4 h-4 mr-2" />
            Importar Config
          </Button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sensores Activos</CardTitle>
            <Cpu className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{activeSensors}</div>
            <p className="text-xs text-muted-foreground">de {totalSensors} totales</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Dashboard</CardTitle>
            <Eye className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{dashboardSensors}</div>
            <p className="text-xs text-muted-foreground">visibles</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Con Alertas</CardTitle>
            <Bell className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{sensorsWithAlerts}</div>
            <p className="text-xs text-muted-foreground">configuradas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Desde Asignación</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {sensors.filter((s) => s.creadoDesdeAsignacion).length}
            </div>
            <p className="text-xs text-muted-foreground">con datos reales</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Vista General</TabsTrigger>
          <TabsTrigger value="visualization">Visualización</TabsTrigger>
          <TabsTrigger value="alerts">Alertas</TabsTrigger>
          <TabsTrigger value="calibration">Calibración</TabsTrigger>
        </TabsList>

        {/* Vista General */}
        <TabsContent value="overview" className="space-y-4">
          {/* Filtros */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Filtros y Búsqueda</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="searchTerm">Buscar</Label>
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="searchTerm"
                      placeholder="Nombre, serie, estación..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="filterType">Tipo de Sensor</Label>
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos los tipos</SelectItem>
                      {SENSOR_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            <type.icon className={`w-4 h-4 ${type.color}`} />
                            {type.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="filterState">Estado</Label>
                  <Select value={filterState} onValueChange={setFilterState}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos los estados</SelectItem>
                      {SENSOR_STATES.map((state) => (
                        <SelectItem key={state.value} value={state.value}>
                          {state.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchTerm("")
                      setFilterType("all")
                      setFilterState("all")
                    }}
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    Limpiar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabla de Sensores */}
          <Card>
            <CardHeader>
              <CardTitle>Sensores Existentes ({filteredSensors.length})</CardTitle>
              <p className="text-sm text-gray-600">
                Solo se muestran sensores con datos reales creados desde "Asignación de Datos"
              </p>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sensor</TableHead>
                    <TableHead>Ubicación</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Última Lectura</TableHead>
                    <TableHead>Dashboard</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSensors.map((sensor) => {
                    const typeInfo = getSensorTypeInfo(sensor.tipo)
                    const stateInfo = getSensorStateInfo(sensor.estado)
                    const ultimoValor = sensor.datosRecientes[0]

                    return (
                      <TableRow key={sensor.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <typeInfo.icon className={`w-5 h-5 ${typeInfo.color}`} />
                            <div>
                              <div className="font-medium">{sensor.nombre}</div>
                              <div className="text-sm text-gray-600">
                                {sensor.serie} • {sensor.modelo}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium text-sm">{sensor.estacionNombre}</div>
                            <div className="text-xs text-gray-600">
                              {sensor.parcelaNombre} - {sensor.zonaNombre}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${stateInfo.color} hover:${stateInfo.color}`}>{stateInfo.label}</Badge>
                        </TableCell>
                        <TableCell>
                          {ultimoValor ? (
                            <div>
                              <div className="font-medium">
                                {ultimoValor.valor} {sensor.configuracion.unidad}
                              </div>
                              <div className="text-xs text-gray-600">{ultimoValor.timestamp}</div>
                            </div>
                          ) : (
                            <span className="text-gray-400">Sin datos</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant={sensor.mostrarEnDashboard ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleToggleDashboard(sensor.id)}
                            className="w-20"
                          >
                            {sensor.mostrarEnDashboard ? (
                              <>
                                <Eye className="w-3 h-3 mr-1" />
                                Sí
                              </>
                            ) : (
                              <>
                                <Eye className="w-3 h-3 mr-1 opacity-50" />
                                No
                              </>
                            )}
                          </Button>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm" onClick={() => handleEditSensor(sensor)}>
                              <Settings className="w-3 h-3" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <BarChart3 className="w-3 h-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Visualización */}
        <TabsContent value="visualization" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configuración de Visualización</CardTitle>
              <p className="text-sm text-gray-600">
                Personaliza cómo se muestran los sensores en el dashboard de cada parcela
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSensors
                  .filter((s) => s.estado === "activo")
                  .map((sensor) => {
                    const typeInfo = getSensorTypeInfo(sensor.tipo)
                    const ultimoValor = sensor.datosRecientes[0]

                    return (
                      <Card key={sensor.id} className="border-2">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <typeInfo.icon className={`w-4 h-4 ${typeInfo.color}`} />
                              <span className="font-medium text-sm">{sensor.nombre}</span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {sensor.parcelaNombre}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div>
                            <Label className="text-xs">Variante de Visualización</Label>
                            <Select
                              value={sensor.varianteVisualizacion}
                              onValueChange={(value) => handleChangeVariant(sensor.id, value)}
                            >
                              <SelectTrigger className="h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {VISUALIZATION_VARIANTS.map((variant) => (
                                  <SelectItem key={variant.value} value={variant.value}>
                                    <div className="flex items-center gap-2">
                                      <span>{variant.icon}</span>
                                      <span className="text-sm">{variant.label}</span>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="flex items-center justify-between">
                            <Label className="text-xs">Mostrar en Dashboard</Label>
                            <Button
                              variant={sensor.mostrarEnDashboard ? "default" : "outline"}
                              size="sm"
                              onClick={() => handleToggleDashboard(sensor.id)}
                            >
                              {sensor.mostrarEnDashboard ? "Visible" : "Oculto"}
                            </Button>
                          </div>

                          {ultimoValor && (
                            <div className="text-center p-2 bg-gray-50 rounded">
                              <div className="text-lg font-bold">
                                {ultimoValor.valor} {sensor.configuracion.unidad}
                              </div>
                              <div className="text-xs text-gray-600">Último valor</div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )
                  })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alertas */}
        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configuración de Alertas</CardTitle>
              <p className="text-sm text-gray-600">Define umbrales y notificaciones para cada sensor activo</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredSensors
                  .filter((s) => s.estado === "activo")
                  .map((sensor) => {
                    const typeInfo = getSensorTypeInfo(sensor.tipo)

                    return (
                      <Card key={sensor.id} className="border">
                        <CardContent className="pt-4">
                          <div className="grid grid-cols-12 gap-4 items-center">
                            <div className="col-span-4 flex items-center gap-3">
                              <typeInfo.icon className={`w-4 h-4 ${typeInfo.color}`} />
                              <div>
                                <div className="font-medium text-sm">{sensor.nombre}</div>
                                <div className="text-xs text-gray-600">{sensor.estacionNombre}</div>
                              </div>
                            </div>
                            <div className="col-span-2">
                              <Label className="text-xs">Alertas</Label>
                              <Button
                                variant={sensor.alertas.habilitadas ? "default" : "outline"}
                                size="sm"
                                className="w-full"
                              >
                                {sensor.alertas.habilitadas ? "Activas" : "Inactivas"}
                              </Button>
                            </div>
                            <div className="col-span-2">
                              <Label className="text-xs">Mín ({sensor.configuracion.unidad})</Label>
                              <Input
                                type="number"
                                className="h-8"
                                value={sensor.alertas.umbralMin || ""}
                                placeholder="Min"
                              />
                            </div>
                            <div className="col-span-2">
                              <Label className="text-xs">Máx ({sensor.configuracion.unidad})</Label>
                              <Input
                                type="number"
                                className="h-8"
                                value={sensor.alertas.umbralMax || ""}
                                placeholder="Max"
                              />
                            </div>
                            <div className="col-span-2">
                              <Label className="text-xs">Notificaciones</Label>
                              <Button
                                variant={sensor.alertas.notificaciones ? "default" : "outline"}
                                size="sm"
                                className="w-full"
                              >
                                {sensor.alertas.notificaciones ? "Sí" : "No"}
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Calibración */}
        <TabsContent value="calibration" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Calibración y Mantenimiento</CardTitle>
              <p className="text-sm text-gray-600">Gestiona la calibración y configuración técnica de los sensores</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredSensors.map((sensor) => {
                  const typeInfo = getSensorTypeInfo(sensor.tipo)
                  const stateInfo = getSensorStateInfo(sensor.estado)

                  return (
                    <Card key={sensor.id} className="border">
                      <CardContent className="pt-4">
                        <div className="grid grid-cols-12 gap-4 items-center">
                          <div className="col-span-3 flex items-center gap-3">
                            <typeInfo.icon className={`w-4 h-4 ${typeInfo.color}`} />
                            <div>
                              <div className="font-medium text-sm">{sensor.nombre}</div>
                              <div className="text-xs text-gray-600">{sensor.serie}</div>
                            </div>
                          </div>
                          <div className="col-span-2">
                            <Badge className={`${stateInfo.color} hover:${stateInfo.color}`}>{stateInfo.label}</Badge>
                          </div>
                          <div className="col-span-2">
                            <Label className="text-xs">Precisión</Label>
                            <div className="text-sm font-medium">±{sensor.configuracion.precision}</div>
                          </div>
                          <div className="col-span-3">
                            <Label className="text-xs">Última Calibración</Label>
                            <div className="text-sm">{sensor.configuracion.calibracion || "No registrada"}</div>
                          </div>
                          <div className="col-span-2">
                            <Button variant="outline" size="sm" className="w-full bg-transparent">
                              <Wrench className="w-3 h-3 mr-1" />
                              Calibrar
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modal de Edición */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Configurar Sensor: {selectedSensor?.nombre}</DialogTitle>
          </DialogHeader>
          {selectedSensor && (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Variante de Visualización</Label>
                  <Select
                    value={selectedSensor.varianteVisualizacion}
                    onValueChange={(value) =>
                      setSelectedSensor({
                        ...selectedSensor,
                        varianteVisualizacion: value as Sensor["varianteVisualizacion"],
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {VISUALIZATION_VARIANTS.map((variant) => (
                        <SelectItem key={variant.value} value={variant.value}>
                          <div className="flex items-center gap-2">
                            <span>{variant.icon}</span>
                            {variant.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <input
                    type="checkbox"
                    id="mostrarEnDashboard"
                    checked={selectedSensor.mostrarEnDashboard}
                    onChange={(e) =>
                      setSelectedSensor({
                        ...selectedSensor,
                        mostrarEnDashboard: e.target.checked,
                      })
                    }
                    className="rounded"
                  />
                  <Label htmlFor="mostrarEnDashboard">Mostrar en Dashboard</Label>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <h4 className="font-medium">Configuración de Alertas</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="alertasHabilitadas"
                      checked={selectedSensor.alertas.habilitadas}
                      onChange={(e) =>
                        setSelectedSensor({
                          ...selectedSensor,
                          alertas: {
                            ...selectedSensor.alertas,
                            habilitadas: e.target.checked,
                          },
                        })
                      }
                      className="rounded"
                    />
                    <Label htmlFor="alertasHabilitadas">Habilitar Alertas</Label>
                  </div>
                  <div>
                    <Label>Umbral Mínimo</Label>
                    <Input
                      type="number"
                      value={selectedSensor.alertas.umbralMin || ""}
                      onChange={(e) =>
                        setSelectedSensor({
                          ...selectedSensor,
                          alertas: {
                            ...selectedSensor.alertas,
                            umbralMin: Number.parseFloat(e.target.value) || undefined,
                          },
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Umbral Máximo</Label>
                    <Input
                      type="number"
                      value={selectedSensor.alertas.umbralMax || ""}
                      onChange={(e) =>
                        setSelectedSensor({
                          ...selectedSensor,
                          alertas: {
                            ...selectedSensor.alertas,
                            umbralMax: Number.parseFloat(e.target.value) || undefined,
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label>Notas</Label>
                <Textarea
                  value={selectedSensor.notas}
                  onChange={(e) =>
                    setSelectedSensor({
                      ...selectedSensor,
                      notas: e.target.value,
                    })
                  }
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleUpdateSensor}>Guardar Cambios</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Información */}
      <Alert className="border-blue-200 bg-blue-50">
        <Info className="h-4 w-4" />
        <AlertDescription className="text-blue-800">
          <strong>Personalización de Sensores:</strong> Esta sección permite configurar únicamente sensores que ya
          existen y tienen datos reales. Los sensores se crean automáticamente desde "Asignación de Datos" cuando se
          mapean señales entrantes. Aquí puedes personalizar su visualización, alertas y calibración.
        </AlertDescription>
      </Alert>
    </div>
  )
}

export { SensorsManagement as SensorsManagementCustom }

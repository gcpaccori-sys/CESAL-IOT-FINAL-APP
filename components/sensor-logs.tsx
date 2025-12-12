"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  FileText,
  Radio,
  AlertTriangle,
  CheckCircle,
  Clock,
  Database,
  Filter,
  Download,
  Trash2,
  Eye,
  Volume2,
  ImageIcon,
  Calendar,
  Hash,
} from "lucide-react"

interface RawSignal {
  id: string
  timestamp: string
  payload: any
  payloadType: "json" | "text" | "number" | "audio" | "image" | "unknown"
  hasId: boolean
  sourceId?: string
  rawData: string
  size: number
  processed: boolean
  assignedSensor?: string
  notes: string
}

// Datos simulados de señales entrantes
const MOCK_RAW_SIGNALS: RawSignal[] = [
  {
    id: "signal_1",
    timestamp: "2024-12-17 14:30:25",
    payload: {
      id: "EST-NA-001",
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
    hasId: true,
    sourceId: "EST-NA-001",
    rawData:
      '{"id":"EST-NA-001","temp":22.5,"hum":65.2,"rad":850.3,"wind_speed":3.2,"wind_dir":135,"rain":2.1,"soil_hum":45.8,"soil_temp":18.7,"battery":85}',
    size: 156,
    processed: true,
    assignedSensor: "Estación Norte-A-01",
    notes: "Datos completos procesados correctamente",
  },
  {
    id: "signal_2",
    timestamp: "2024-12-17 14:25:10",
    payload: {
      temp: 18.7,
      hum: 72.1,
      battery: 25,
    },
    payloadType: "json",
    hasId: false,
    rawData: '{"temp":18.7,"hum":72.1,"battery":25}',
    size: 45,
    processed: false,
    notes: "Sin ID - requiere asignación manual",
  },
  {
    id: "signal_3",
    timestamp: "2024-12-17 14:20:15",
    payload: "TEMP:19.5,HUM:68.3,BAT:92",
    payloadType: "text",
    hasId: false,
    rawData: "TEMP:19.5,HUM:68.3,BAT:92",
    size: 28,
    processed: false,
    notes: "Formato texto - requiere parsing",
  },
  {
    id: "signal_4",
    timestamp: "2024-12-17 14:15:30",
    payload: 23.8,
    payloadType: "number",
    hasId: false,
    rawData: "23.8",
    size: 4,
    processed: false,
    notes: "Valor único sin contexto",
  },
  {
    id: "signal_5",
    timestamp: "2024-12-17 14:10:45",
    payload: "audio_sample_001.wav",
    payloadType: "audio",
    hasId: false,
    rawData: "[BINARY_AUDIO_DATA]",
    size: 2048,
    processed: false,
    notes: "Archivo de audio WAV",
  },
  {
    id: "signal_6",
    timestamp: "2024-12-17 14:05:20",
    payload: "field_photo_001.jpg",
    payloadType: "image",
    hasId: false,
    rawData: "[BINARY_IMAGE_DATA]",
    size: 4096,
    processed: false,
    notes: "Imagen del campo",
  },
]

export function SensorLogs() {
  const [rawSignals, setRawSignals] = useState<RawSignal[]>(MOCK_RAW_SIGNALS)
  const [selectedSignal, setSelectedSignal] = useState<RawSignal | null>(null)
  const [filterType, setFilterType] = useState<string>("all")
  const [filterProcessed, setFilterProcessed] = useState<string>("all")
  const [searchTerm, setSearchTerm] = useState("")

  // Simular llegada de nuevas señales
  useEffect(() => {
    const interval = setInterval(() => {
      // 20% de probabilidad de nueva señal cada 30 segundos
      if (Math.random() < 0.2) {
        const newSignal: RawSignal = {
          id: `signal_${Date.now()}`,
          timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
          payload:
            Math.random() < 0.7
              ? {
                  temp: 20 + Math.random() * 10,
                  hum: 50 + Math.random() * 30,
                  battery: 20 + Math.random() * 80,
                }
              : `SENSOR_DATA:${(20 + Math.random() * 10).toFixed(1)}`,
          payloadType: Math.random() < 0.7 ? "json" : "text",
          hasId: Math.random() < 0.3,
          sourceId:
            Math.random() < 0.3
              ? `EST-${Math.floor(Math.random() * 10)
                  .toString()
                  .padStart(3, "0")}`
              : undefined,
          rawData: "...",
          size: Math.floor(Math.random() * 500) + 50,
          processed: false,
          notes: "Nueva señal recibida",
        }

        setRawSignals((prev) => [newSignal, ...prev])
      }
    }, 30000)

    return () => clearInterval(interval)
  }, [])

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

  const getPayloadTypeBadge = (type: string) => {
    const colors = {
      json: "bg-blue-100 text-blue-800",
      text: "bg-green-100 text-green-800",
      number: "bg-purple-100 text-purple-800",
      audio: "bg-orange-100 text-orange-800",
      image: "bg-pink-100 text-pink-800",
      unknown: "bg-gray-100 text-gray-800",
    }

    return (
      <Badge className={`${colors[type as keyof typeof colors]} hover:${colors[type as keyof typeof colors]}`}>
        {type.toUpperCase()}
      </Badge>
    )
  }

  const getProcessedBadge = (processed: boolean, hasId: boolean) => {
    if (processed) {
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Procesado</Badge>
    } else if (hasId) {
      return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pendiente</Badge>
    } else {
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Sin ID</Badge>
    }
  }

  const formatPayloadPreview = (payload: any, type: string) => {
    switch (type) {
      case "json":
        return JSON.stringify(payload, null, 2).substring(0, 100) + "..."
      case "text":
        return payload.toString().substring(0, 50) + "..."
      case "number":
        return payload.toString()
      case "audio":
      case "image":
        return `[${type.toUpperCase()}_FILE] ${payload}`
      default:
        return "Datos no reconocidos"
    }
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const handleMarkAsProcessed = (signalId: string) => {
    setRawSignals((prev) =>
      prev.map((signal) =>
        signal.id === signalId ? { ...signal, processed: true, notes: "Marcado como procesado manualmente" } : signal,
      ),
    )
  }

  const handleDeleteSignal = (signalId: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta señal?")) {
      setRawSignals((prev) => prev.filter((signal) => signal.id !== signalId))
    }
  }

  const filteredSignals = rawSignals.filter((signal) => {
    const matchesType = filterType === "all" || signal.payloadType === filterType
    const matchesProcessed =
      filterProcessed === "all" ||
      (filterProcessed === "processed" && signal.processed) ||
      (filterProcessed === "pending" && !signal.processed)
    const matchesSearch =
      searchTerm === "" ||
      signal.rawData.toLowerCase().includes(searchTerm.toLowerCase()) ||
      signal.sourceId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      signal.notes.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesType && matchesProcessed && matchesSearch
  })

  // Estadísticas
  const totalSignals = rawSignals.length
  const processedSignals = rawSignals.filter((s) => s.processed).length
  const pendingSignals = rawSignals.filter((s) => !s.processed && s.hasId).length
  const noIdSignals = rawSignals.filter((s) => !s.processed && !s.hasId).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Logs de Señales Crudas</h2>
          <p className="text-gray-600">Monitorea todas las señales entrantes antes del procesamiento</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Exportar Logs
          </Button>
          <Button variant="outline" size="sm">
            <Trash2 className="w-4 h-4 mr-2" />
            Limpiar Procesados
          </Button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Señales</CardTitle>
            <Radio className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSignals}</div>
            <p className="text-xs text-muted-foreground">recibidas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Procesadas</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{processedSignals}</div>
            <p className="text-xs text-muted-foreground">completadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pendingSignals}</div>
            <p className="text-xs text-muted-foreground">con ID</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sin ID</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{noIdSignals}</div>
            <p className="text-xs text-muted-foreground">requieren asignación</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filtros y Búsqueda</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="searchTerm">Buscar</Label>
              <Input
                id="searchTerm"
                placeholder="ID, datos, notas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="filterType">Tipo de Payload</Label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los tipos</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                  <SelectItem value="text">Texto</SelectItem>
                  <SelectItem value="number">Número</SelectItem>
                  <SelectItem value="audio">Audio</SelectItem>
                  <SelectItem value="image">Imagen</SelectItem>
                  <SelectItem value="unknown">Desconocido</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="filterProcessed">Estado</Label>
              <Select value={filterProcessed} onValueChange={setFilterProcessed}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="processed">Procesados</SelectItem>
                  <SelectItem value="pending">Pendientes</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("")
                  setFilterType("all")
                  setFilterProcessed("all")
                }}
              >
                <Filter className="w-4 h-4 mr-2" />
                Limpiar Filtros
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="list" className="space-y-4">
        <TabsList>
          <TabsTrigger value="list">Lista de Señales</TabsTrigger>
          <TabsTrigger value="realtime">Tiempo Real</TabsTrigger>
          <TabsTrigger value="details">Detalles</TabsTrigger>
        </TabsList>

        {/* Lista de Señales */}
        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>ID/Origen</TableHead>
                    <TableHead>Payload Preview</TableHead>
                    <TableHead>Tamaño</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSignals.map((signal) => (
                    <TableRow key={signal.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-600" />
                          <div className="text-sm">
                            <div>{signal.timestamp.split(" ")[1]}</div>
                            <div className="text-gray-600">{signal.timestamp.split(" ")[0]}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getPayloadTypeIcon(signal.payloadType)}
                          {getPayloadTypeBadge(signal.payloadType)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {signal.hasId ? (
                          <div className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-green-600" />
                            <span className="font-mono text-sm">{signal.sourceId}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-red-600" />
                            <span className="text-sm text-red-600">Sin ID</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs">
                          <code className="text-xs bg-gray-100 p-1 rounded block overflow-hidden">
                            {formatPayloadPreview(signal.payload, signal.payloadType)}
                          </code>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{formatSize(signal.size)}</span>
                      </TableCell>
                      <TableCell>{getProcessedBadge(signal.processed, signal.hasId)}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" onClick={() => setSelectedSignal(signal)}>
                            <Eye className="w-3 h-3" />
                          </Button>
                          {!signal.processed && (
                            <Button variant="ghost" size="sm" onClick={() => handleMarkAsProcessed(signal.id)}>
                              <CheckCircle className="w-3 h-3" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => handleDeleteSignal(signal.id)}>
                            <Trash2 className="w-3 h-3" />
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

        {/* Tiempo Real */}
        <TabsContent value="realtime" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                Monitor en Tiempo Real
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96 w-full border rounded-lg p-4">
                <div className="space-y-2">
                  {rawSignals.slice(0, 20).map((signal) => (
                    <div key={signal.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded text-sm">
                      <span className="text-gray-600">{signal.timestamp}</span>
                      {getPayloadTypeIcon(signal.payloadType)}
                      <span className="font-mono">{signal.sourceId || "NO_ID"}</span>
                      <span className="flex-1 truncate">
                        {formatPayloadPreview(signal.payload, signal.payloadType)}
                      </span>
                      {signal.processed ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <Clock className="w-4 h-4 text-yellow-600" />
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Detalles */}
        <TabsContent value="details" className="space-y-4">
          {selectedSignal ? (
            <Card>
              <CardHeader>
                <CardTitle>Detalles de Señal: {selectedSignal.id}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Timestamp</Label>
                    <div className="font-mono text-sm">{selectedSignal.timestamp}</div>
                  </div>
                  <div>
                    <Label>Tipo de Payload</Label>
                    <div className="flex items-center gap-2">
                      {getPayloadTypeIcon(selectedSignal.payloadType)}
                      {getPayloadTypeBadge(selectedSignal.payloadType)}
                    </div>
                  </div>
                  <div>
                    <Label>ID de Origen</Label>
                    <div className="font-mono text-sm">{selectedSignal.hasId ? selectedSignal.sourceId : "Sin ID"}</div>
                  </div>
                  <div>
                    <Label>Tamaño</Label>
                    <div className="text-sm">{formatSize(selectedSignal.size)}</div>
                  </div>
                  <div>
                    <Label>Estado</Label>
                    <div>{getProcessedBadge(selectedSignal.processed, selectedSignal.hasId)}</div>
                  </div>
                  <div>
                    <Label>Sensor Asignado</Label>
                    <div className="text-sm">{selectedSignal.assignedSensor || "No asignado"}</div>
                  </div>
                </div>

                <div>
                  <Label>Datos Crudos</Label>
                  <ScrollArea className="h-32 w-full border rounded-lg p-3 mt-1">
                    <pre className="text-xs font-mono">{selectedSignal.rawData}</pre>
                  </ScrollArea>
                </div>

                <div>
                  <Label>Payload Procesado</Label>
                  <ScrollArea className="h-32 w-full border rounded-lg p-3 mt-1">
                    <pre className="text-xs">{JSON.stringify(selectedSignal.payload, null, 2)}</pre>
                  </ScrollArea>
                </div>

                <div>
                  <Label>Notas</Label>
                  <div className="text-sm p-2 bg-gray-50 rounded">{selectedSignal.notes}</div>
                </div>

                <div className="flex gap-2">
                  {!selectedSignal.processed && (
                    <Button onClick={() => handleMarkAsProcessed(selectedSignal.id)}>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Marcar como Procesado
                    </Button>
                  )}
                  <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Exportar Señal
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Selecciona una señal para ver los detalles</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Información sobre el sistema */}
      <Alert className="border-blue-200 bg-blue-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription className="text-blue-800">
          <strong>Sistema de Logs Automático:</strong> Todas las señales entrantes se guardan automáticamente para
          auditoría. Las señales sin ID requieren gestión manual con el ingeniero electrónico para asignar
          identificadores válidos.
        </AlertDescription>
      </Alert>
    </div>
  )
}

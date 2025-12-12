"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
  Save,
  X,
  MapPin,
  Radio,
  WifiOff,
  Battery,
  Signal,
  CheckCircle,
  AlertTriangle,
  Clock,
  Settings,
  Loader2,
  ArrowLeft,
} from "lucide-react"
import { useApi } from "../hooks/use-api"

interface Station {
  id: number // Cambiar de string a number para consistencia con API
  nombre: string // Cambiar name a nombre para consistencia con API
  codigo: string // Cambiar code a codigo para consistencia con API
  parcela_id: number // Cambiar parcel_id a parcela_id y string a number
  parcela_nombre?: string // Cambiar parcel_name a parcela_nombre
  zona_nombre?: string // Cambiar zone_name a zona_nombre
  latitud: number // Cambiar latitude a latitud
  longitud: number // Cambiar longitude a longitud
  altitud: number // Cambiar altitude a altitud
  estado: "online" | "offline" | "warning" | "maintenance" // Cambiar status a estado
  nivel_bateria: number // Cambiar battery_level a nivel_bateria
  intensidad_senal: number // Cambiar signal_strength a intensidad_senal
  ultima_actualizacion: string // Cambiar last_update a ultima_actualizacion
  fecha_instalacion: string // Cambiar installation_date a fecha_instalacion
  ultimo_mantenimiento: string // Cambiar last_maintenance a ultimo_mantenimiento
  proximo_mantenimiento: string // Cambiar next_maintenance a proximo_mantenimiento
  version_firmware: string // Cambiar firmware_version a version_firmware
  notas: string // Cambiar notes a notas
  intervalo_frescura: number // Cambiar freshness_interval a intervalo_frescura
  datos_frescos?: boolean // Cambiar is_data_fresh a datos_frescos
  total_sensores: number
  created_at: string
  updated_at: string
}

interface Parcel {
  id: number // Cambiar de string a number
  nombre: string // Cambiar name a nombre
  zona_nombre: string // Cambiar zone_name a zona_nombre
}

interface StationsManagementProps {
  onBackToDashboard?: () => void
}

export function StationsManagement({ onBackToDashboard }: StationsManagementProps) {
  const { stations, parcels, loading, error } = useApi()
  const [stationsData, setStationsData] = useState<Station[]>([])
  const [parcelsData, setParcelsData] = useState<Parcel[]>([])
  const [selectedStation, setSelectedStation] = useState<Station | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [stationForm, setStationForm] = useState<Partial<Station>>({})
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const [selectedParcelFilter, setSelectedParcelFilter] = useState<string>("all")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [stationsResponse, parcelsResponse] = await Promise.all([stations.getList(), parcels.getList()])

      const processedStations = (stationsResponse || []).map((station: any) => ({
        ...station,
        datos_frescos: checkDataFreshness(station.ultima_lectura, station.frecuencia_envio || 15),
      }))

      setStationsData(processedStations)
      setParcelsData(parcelsResponse || [])
    } catch (err: any) {
      showAlert("error", `Error al cargar datos: ${err.message}`)
    }
  }

  const checkDataFreshness = (lastUpdate: string, freshnessInterval: number) => {
    if (!lastUpdate || lastUpdate === "Nunca") return false

    const lastUpdateTime = new Date(lastUpdate).getTime()
    const now = new Date().getTime()
    const timeDiff = (now - lastUpdateTime) / (1000 * 60) // diferencia en minutos

    return timeDiff <= freshnessInterval
  }

  // Simular actualización de frescura de datos
  useEffect(() => {
    const interval = setInterval(() => {
      setStationsData((prevStations) =>
        prevStations.map((station) => {
          const isDataFresh = checkDataFreshness(station.ultima_actualizacion, station.intervalo_frescura)
          let newStatus = station.estado

          // Cambiar estado basado en frescura de datos
          if (station.estado === "online" && !isDataFresh) {
            newStatus = "warning"
          } else if (station.estado === "warning" && isDataFresh && station.nivel_bateria > 20) {
            newStatus = "online"
          }

          return {
            ...station,
            datos_frescos: isDataFresh,
            estado: newStatus,
          }
        }),
      )
    }, 30000) // revisar cada 30 segundos

    return () => clearInterval(interval)
  }, [])

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message })
    setTimeout(() => setAlert(null), 3000)
  }

  const handleCreateStation = () => {
    setStationForm({
      nombre: "",
      codigo: "",
      parcela_id: undefined,
      latitud: -13.635,
      longitud: -72.881,
      altitud: 3200,
      estado: "offline",
      nivel_bateria: 100,
      intensidad_senal: 0,
      fecha_instalacion: new Date().toISOString().split("T")[0],
      ultimo_mantenimiento: "",
      proximo_mantenimiento: "",
      version_firmware: "v2.1.3",
      notas: "",
      intervalo_frescura: 15,
    })
    setIsEditing(false)
    setIsDialogOpen(true)
  }

  const handleEditStation = (station: Station) => {
    setStationForm(station)
    setSelectedStation(station)
    setIsEditing(true)
    setIsDialogOpen(true)
  }

  const handleSaveStation = async () => {
    if (!stationForm.nombre || !stationForm.codigo || !stationForm.parcela_id) {
      showAlert("error", "Por favor completa todos los campos requeridos")
      return
    }

    // Verificar código único
    const existingStation = stationsData.find((s) => s.codigo === stationForm.codigo && s.id !== selectedStation?.id)
    if (existingStation) {
      showAlert("error", "El código de estación ya existe")
      return
    }

    setIsSubmitting(true)

    try {
      if (isEditing && selectedStation) {
        await stations.update(selectedStation.id, stationForm)
        showAlert("success", "Estación actualizada correctamente")
      } else {
        await stations.create(stationForm)
        showAlert("success", "Estación creada correctamente")
      }

      await loadData() // Recargar la lista
      setIsDialogOpen(false)
      setStationForm({})
      setSelectedStation(null)
    } catch (err: any) {
      showAlert("error", err.message || "Error al guardar la estación")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteStation = async (stationId: number) => {
    if (
      !confirm(
        "¿Estás seguro de que quieres eliminar esta estación? Se eliminarán también todos los sensores asociados.",
      )
    ) {
      return
    }

    try {
      await stations.delete(stationId)
      showAlert("success", "Estación eliminada correctamente")
      await loadData() // Recargar la lista
    } catch (err: any) {
      showAlert("error", err.message || "Error al eliminar la estación")
    }
  }

  const getStatusIcon = (estado: string, datosFrescos?: boolean) => {
    if (!datosFrescos && estado !== "offline") {
      return <Clock className="w-4 h-4 text-orange-600 animate-pulse" />
    }

    switch (estado) {
      case "online":
        return <Radio className="w-4 h-4 text-green-600 animate-pulse" />
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />
      case "offline":
        return <WifiOff className="w-4 h-4 text-red-600" />
      case "maintenance":
        return <Settings className="w-4 h-4 text-blue-600" />
      default:
        return <Radio className="w-4 h-4 text-gray-400" />
    }
  }

  const getStatusBadge = (estado: string, datosFrescos?: boolean) => {
    if (!datosFrescos && estado !== "offline") {
      return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100">Datos Antiguos</Badge>
    }

    const colors = {
      online: "bg-green-100 text-green-800",
      warning: "bg-yellow-100 text-yellow-800",
      offline: "bg-red-100 text-red-800",
      maintenance: "bg-blue-100 text-blue-800",
    }

    const labels = {
      online: "En Línea",
      warning: "Alerta",
      offline: "Desconectada",
      maintenance: "Mantenimiento",
    }

    return (
      <Badge className={`${colors[estado as keyof typeof colors]} hover:${colors[estado as keyof typeof colors]}`}>
        {labels[estado as keyof typeof labels]}
      </Badge>
    )
  }

  const formatLastUpdate = (dateString: string) => {
    if (!dateString || dateString === "Nunca") return "Nunca"

    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMinutes = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMinutes / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffDays > 0) return `${diffDays}d ${diffHours % 24}h`
    if (diffHours > 0) return `${diffHours}h ${diffMinutes % 60}m`
    return `${diffMinutes}m`
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "No definida"
    return new Date(dateString).toLocaleDateString("es-PE", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const filteredStations =
    selectedParcelFilter === "all"
      ? stationsData
      : stationsData.filter((s) => s.parcela_id.toString() === selectedParcelFilter)

  // Estadísticas
  const totalStations = stationsData.length
  const onlineStations = stationsData.filter((s) => s.estado === "online").length
  const warningStations = stationsData.filter((s) => s.estado === "warning").length
  const offlineStations = stationsData.filter((s) => s.estado === "offline").length
  const freshDataStations = stationsData.filter((s) => s.datos_frescos).length

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="ml-2">Cargando estaciones...</span>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      {onBackToDashboard && (
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBackToDashboard}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Dashboard
          </Button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Estaciones</h2>
          <p className="text-gray-600">Administra las estaciones de monitoreo con datos reales de la base de datos</p>
        </div>
        <Button onClick={handleCreateStation}>
          <Plus className="w-4 h-4 mr-2" />
          Nueva Estación
        </Button>
      </div>

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-red-800">Error al cargar datos: {error}</AlertDescription>
        </Alert>
      )}

      {/* Alertas */}
      {alert && (
        <Alert variant={alert.type === "error" ? "destructive" : "default"}>
          {alert.type === "success" ? <CheckCircle className="h-4 w-4 mr-2" /> : <AlertTriangle className="h-4 w-4" />}
          <AlertDescription className={alert.type === "success" ? "text-green-800" : "text-red-800"}>
            {alert.message}
          </AlertDescription>
        </Alert>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Estaciones</CardTitle>
            <Radio className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStations}</div>
            <p className="text-xs text-muted-foreground">instaladas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Línea</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{onlineStations}</div>
            <p className="text-xs text-muted-foreground">funcionando</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Con Alertas</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{warningStations}</div>
            <p className="text-xs text-muted-foreground">requieren atención</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Desconectadas</CardTitle>
            <WifiOff className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{offlineStations}</div>
            <p className="text-xs text-muted-foreground">sin comunicación</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Datos Frescos</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{freshDataStations}</div>
            <p className="text-xs text-muted-foreground">actualizadas</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-4">
        <Label htmlFor="parcelFilter">Filtrar por Parcela:</Label>
        <Select value={selectedParcelFilter} onValueChange={setSelectedParcelFilter}>
          <SelectTrigger className="w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las parcelas</SelectItem>
            {parcelsData.map((parcel) => (
              <SelectItem key={parcel.id} value={parcel.id.toString()}>
                {parcel.nombre} - {parcel.zona_nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tabla de Estaciones */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Estación</TableHead>
                <TableHead>Parcela/Zona</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Batería</TableHead>
                <TableHead>Señal</TableHead>
                <TableHead>Última Actualización</TableHead>
                <TableHead>Mantenimiento</TableHead>
                <TableHead>Frescura</TableHead>
                <TableHead className="w-[100px]">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                    No hay estaciones registradas
                  </TableCell>
                </TableRow>
              ) : (
                filteredStations.map((station) => (
                  <TableRow key={station.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(station.estado, station.datos_frescos)}
                        <div>
                          <div className="font-medium">{station.nombre}</div>
                          <div className="text-sm text-gray-600">{station.codigo}</div>
                          <div className="text-xs text-gray-500">
                            {Number(station.latitud) && !isNaN(Number(station.latitud))
                              ? Number(station.latitud).toFixed(4)
                              : "0.0000"}
                            °,{" "}
                            {Number(station.longitud) && !isNaN(Number(station.longitud))
                              ? Number(station.longitud).toFixed(4)
                              : "0.0000"}
                            °
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">{station.parcela_nombre}</div>
                        <div className="text-gray-600">{station.zona_nombre}</div>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(station.estado, station.datos_frescos)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Battery
                          className={`w-4 h-4 ${
                            station.nivel_bateria > 50
                              ? "text-green-600"
                              : station.nivel_bateria > 20
                                ? "text-yellow-600"
                                : "text-red-600"
                          }`}
                        />
                        <div className="w-16">
                          <div className="text-sm font-medium">{station.nivel_bateria}%</div>
                          <Progress value={station.nivel_bateria} className="h-1" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Signal
                          className={`w-4 h-4 ${
                            station.intensidad_senal > 70
                              ? "text-green-600"
                              : station.intensidad_senal > 40
                                ? "text-yellow-600"
                                : "text-red-600"
                          }`}
                        />
                        <div className="w-16">
                          <div className="text-sm font-medium">{station.intensidad_senal}%</div>
                          <Progress value={station.intensidad_senal} className="h-1" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className={station.datos_frescos ? "text-green-600" : "text-red-600"}>
                          {formatLastUpdate(station.ultima_actualizacion)}
                        </div>
                        <div className="text-xs text-gray-500">Esperado: {station.intervalo_frescura}min</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs">
                        <div>Último: {formatDate(station.ultimo_mantenimiento)}</div>
                        <div
                          className={`${
                            new Date(station.proximo_mantenimiento) < new Date() ? "text-red-600" : "text-gray-600"
                          }`}
                        >
                          Próximo: {formatDate(station.proximo_mantenimiento)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <div
                          className={`w-2 h-2 rounded-full ${
                            station.datos_frescos ? "bg-green-500 animate-pulse" : "bg-red-500"
                          }`}
                        ></div>
                        <span className="text-xs">{station.datos_frescos ? "Fresco" : "Antiguo"}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleEditStation(station)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setSelectedStation(station)}>
                            <MapPin className="mr-2 h-4 w-4" />
                            Ver en Mapa
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setSelectedStation(station)}>
                            <Settings className="mr-2 h-4 w-4" />
                            Configurar Sensores
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleDeleteStation(station.id)} className="text-red-600">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog para CRUD de Estaciones */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Editar Estación" : "Crear Nueva Estación"}</DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Modifica los datos de la estación"
                : "Ingresa los datos de la nueva estación. Solo tras crear una estación se habilita la configuración de sensores."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-2 gap-6">
            {/* Información Básica */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="stationName">Nombre de la Estación *</Label>
                <Input
                  id="stationName"
                  value={stationForm.nombre || ""}
                  onChange={(e) => setStationForm({ ...stationForm, nombre: e.target.value })}
                  placeholder="Ej: Estación Norte-A-01"
                />
              </div>

              <div>
                <Label htmlFor="stationCode">Código de Estación *</Label>
                <Input
                  id="stationCode"
                  value={stationForm.codigo || ""}
                  onChange={(e) => setStationForm({ ...stationForm, codigo: e.target.value.toUpperCase() })}
                  placeholder="Ej: EST-NA-001"
                />
                <p className="text-xs text-gray-600 mt-1">Código único para identificar la estación</p>
              </div>

              <div>
                <Label htmlFor="stationParcel">Parcela *</Label>
                <Select
                  value={stationForm.parcela_id?.toString() || ""}
                  onValueChange={(value) => setStationForm({ ...stationForm, parcela_id: Number(value) })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar parcela" />
                  </SelectTrigger>
                  <SelectContent>
                    {parcelsData.map((parcel) => (
                      <SelectItem key={parcel.id} value={parcel.id.toString()}>
                        {parcel.nombre} - {parcel.zona_nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="stationLat">Latitud *</Label>
                  <Input
                    id="stationLat"
                    type="number"
                    step="0.000001"
                    value={stationForm.latitud || ""}
                    onChange={(e) => setStationForm({ ...stationForm, latitud: Number(e.target.value) })}
                    placeholder="-13.635"
                  />
                </div>
                <div>
                  <Label htmlFor="stationLng">Longitud *</Label>
                  <Input
                    id="stationLng"
                    type="number"
                    step="0.000001"
                    value={stationForm.longitud || ""}
                    onChange={(e) => setStationForm({ ...stationForm, longitud: Number(e.target.value) })}
                    placeholder="-72.881"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="stationAltitude">Altitud (metros) *</Label>
                <Input
                  id="stationAltitude"
                  type="number"
                  value={stationForm.altitud || ""}
                  onChange={(e) => setStationForm({ ...stationForm, altitud: Number(e.target.value) })}
                  placeholder="3200"
                />
              </div>
            </div>

            {/* Configuración Técnica */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="stationStatus">Estado Inicial</Label>
                <Select
                  value={stationForm.estado || "offline"}
                  onValueChange={(value) => setStationForm({ ...stationForm, estado: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="offline">Desconectada</SelectItem>
                    <SelectItem value="online">En Línea</SelectItem>
                    <SelectItem value="warning">Alerta</SelectItem>
                    <SelectItem value="maintenance">Mantenimiento</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="stationBattery">Batería (%)</Label>
                  <Input
                    id="stationBattery"
                    type="number"
                    min="0"
                    max="100"
                    value={stationForm.nivel_bateria || ""}
                    onChange={(e) => setStationForm({ ...stationForm, nivel_bateria: Number(e.target.value) })}
                    placeholder="100"
                  />
                </div>
                <div>
                  <Label htmlFor="stationSignal">Señal (%)</Label>
                  <Input
                    id="stationSignal"
                    type="number"
                    min="0"
                    max="100"
                    value={stationForm.intensidad_senal || ""}
                    onChange={(e) => setStationForm({ ...stationForm, intensidad_senal: Number(e.target.value) })}
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="freshnessInterval">Intervalo de Frescura (minutos) *</Label>
                <Input
                  id="freshnessInterval"
                  type="number"
                  min="1"
                  value={stationForm.intervalo_frescura || ""}
                  onChange={(e) => setStationForm({ ...stationForm, intervalo_frescura: Number(e.target.value) })}
                  placeholder="15"
                />
                <p className="text-xs text-gray-600 mt-1">
                  Tiempo máximo esperado entre actualizaciones antes de marcar datos como antiguos
                </p>
              </div>

              <div>
                <Label htmlFor="stationFirmware">Versión de Firmware</Label>
                <Input
                  id="stationFirmware"
                  value={stationForm.version_firmware || ""}
                  onChange={(e) => setStationForm({ ...stationForm, version_firmware: e.target.value })}
                  placeholder="v2.1.3"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="installationDate">Fecha de Instalación</Label>
                  <Input
                    id="installationDate"
                    type="date"
                    value={stationForm.fecha_instalacion || ""}
                    onChange={(e) => setStationForm({ ...stationForm, fecha_instalacion: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="nextMaintenance">Próximo Mantenimiento</Label>
                  <Input
                    id="nextMaintenance"
                    type="date"
                    value={stationForm.proximo_mantenimiento || ""}
                    onChange={(e) => setStationForm({ ...stationForm, proximo_mantenimiento: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="stationNotes">Notas</Label>
                <Textarea
                  id="stationNotes"
                  value={stationForm.notas || ""}
                  onChange={(e) => setStationForm({ ...stationForm, notas: e.target.value })}
                  placeholder="Observaciones sobre la estación..."
                  rows={3}
                />
              </div>
            </div>
          </div>

          {!isEditing && (
            <Alert className="border-blue-200 bg-blue-50">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-blue-800">
                <strong>Importante:</strong> Solo después de crear una estación podrás configurar los sensores
                asociados. La estación debe estar registrada antes de proceder con la siguiente fase.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2 pt-4 border-t">
            <Button onClick={handleSaveStation} className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {isEditing ? "Actualizar" : "Crear"} Estación
            </Button>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              <X className="w-4 h-4 mr-2" />
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

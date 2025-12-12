"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../hooks/use-auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
  Ruler,
  Mountain,
  Grid3X3,
  CheckCircle,
  AlertTriangle,
  Radio,
  Loader2,
  MapPin,
  ArrowLeft,
} from "lucide-react"
import { useApi } from "@/hooks/use-api"

interface Parcel {
  id: number
  nombre: string
  descripcion?: string
  zona_id: number
  zona_nombre: string
  zona_cultivo: string
  area_hectareas: number
  tipo_cultivo?: string
  ubicacion?: string
  estado: "activa" | "mantenimiento" | "inactiva"
  fecha_siembra?: string
  fecha_cosecha_estimada?: string
  total_estaciones: number
  total_sensores: number
  ultima_lectura?: string
  created_at: string
  updated_at: string
  coordenadas_gps?: string | { lat: number; lng: number }[]
}

interface Zone {
  id: number
  nombre: string
  distrito: string
  region: string
  cultivo: string
}

interface ParcelsManagementProps {
  onBackToDashboard?: () => void
}

export function ParcelsManagement({ onBackToDashboard }: ParcelsManagementProps) {
  const { hasPermission } = useAuth()
  const { parcels, zones, loading, error } = useApi()
  const [parcelsData, setParcelsData] = useState<Parcel[]>([])
  const [zonesData, setZonesData] = useState<Zone[]>([])
  const [selectedParcel, setSelectedParcel] = useState<Parcel | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [parcelForm, setParcelForm] = useState<Partial<Parcel>>({})
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<string>("all")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number }[]>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [parcelsResponse, zonesResponse] = await Promise.all([parcels.getList(), zones.getList()])
      setParcelsData(parcelsResponse || [])
      setZonesData(zonesResponse || [])
    } catch (err: any) {
      showAlert("error", `Error al cargar datos: ${err.message}`)
    }
  }

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message })
    setTimeout(() => setAlert(null), 5000)
  }

  const handleCreateParcel = () => {
    setParcelForm({
      nombre: "",
      descripcion: "",
      zona_id: undefined,
      area_hectareas: 0,
      tipo_cultivo: "",
      ubicacion: "",
      estado: "activa",
    })
    setCoordinates([])
    setIsEditing(false)
    setIsDialogOpen(true)
  }

  const handleEditParcel = (parcel: Parcel) => {
    setParcelForm(parcel)
    setSelectedParcel(parcel)
    if (parcel.coordenadas_gps) {
      try {
        const coords =
          typeof parcel.coordenadas_gps === "string" ? JSON.parse(parcel.coordenadas_gps) : parcel.coordenadas_gps
        setCoordinates(coords || [])
      } catch (e) {
        console.error("[v0] Error parsing coordinates:", e)
        setCoordinates([])
      }
    } else {
      setCoordinates([])
    }
    setIsEditing(true)
    setIsDialogOpen(true)
  }

  const calculateArea = (coords: { lat: number; lng: number }[]) => {
    if (coords.length < 3) return 0
    let area = 0
    for (let i = 0; i < coords.length; i++) {
      const j = (i + 1) % coords.length
      area += (coords[j].lng - coords[i].lng) * (coords[j].lat + coords[i].lat)
    }
    return (Math.abs(area) * 111000 * 111000) / 2 // Conversión aproximada a m²
  }

  const handleSaveParcel = async () => {
    if (!parcelForm.nombre || !parcelForm.zona_id) {
      showAlert("error", "Por favor completa todos los campos requeridos")
      return
    }

    if (coordinates.length > 0 && coordinates.length < 3) {
      showAlert("error", "Necesitas al menos 3 coordenadas GPS para definir la parcela")
      return
    }

    setIsSubmitting(true)
    try {
      const calculatedArea = coordinates.length >= 3 ? calculateArea(coordinates) / 10000 : parcelForm.area_hectareas

      const dataToSave = {
        ...parcelForm,
        area_hectareas: calculatedArea,
        coordenadas_gps: coordinates.length >= 3 ? JSON.stringify(coordinates) : null,
      }

      if (isEditing && selectedParcel) {
        await parcels.update(selectedParcel.id, dataToSave)
        showAlert("success", "Parcela actualizada correctamente")
      } else {
        await parcels.create(dataToSave)
        showAlert("success", "Parcela creada correctamente")
      }

      await loadData()
      setIsDialogOpen(false)
      setParcelForm({})
      setCoordinates([])
      setSelectedParcel(null)
    } catch (err: any) {
      showAlert("error", err.message || "Error al guardar la parcela")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteParcel = async (parcelId: number) => {
    if (
      confirm(
        "¿Estás seguro de que quieres eliminar esta parcela? Se eliminarán también todas las estaciones asociadas.",
      )
    ) {
      try {
        await parcels.delete(parcelId)
        showAlert("success", "Parcela eliminada correctamente")
        await loadData()
      } catch (err: any) {
        showAlert("error", err.message || "Error al eliminar la parcela")
      }
    }
  }

  const getStatusBadge = (estado: string) => {
    const colors = {
      activa: "bg-green-100 text-green-800",
      mantenimiento: "bg-yellow-100 text-yellow-800",
      inactiva: "bg-red-100 text-red-800",
    }

    const labels = {
      activa: "Activa",
      mantenimiento: "Mantenimiento",
      inactiva: "Inactiva",
    }

    return (
      <Badge className={`${colors[estado as keyof typeof colors]} hover:${colors[estado as keyof typeof colors]}`}>
        {labels[estado as keyof typeof labels]}
      </Badge>
    )
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A"
    return new Date(dateString).toLocaleDateString("es-PE", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const filteredParcels =
    selectedZoneFilter === "all" ? parcelsData : parcelsData.filter((p) => p.zona_id.toString() === selectedZoneFilter)

  const totalParcels = parcelsData.length
  const activeParcels = parcelsData.filter((p) => p.estado === "activa").length
  const totalArea = parcelsData.reduce((sum, p) => {
    const area = Number(p.area_hectareas) || 0
    return sum + area
  }, 0)
  const totalStations = parcelsData.reduce((sum, p) => sum + (p.total_estaciones || 0), 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="ml-2">Cargando parcelas...</span>
      </div>
    )
  }

  return (
    <div className="space-y-4">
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
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Parcelas</h2>
          <p className="text-gray-600">Administra las parcelas dentro de cada zona con coordenadas GPS</p>
        </div>
        {hasPermission("manage_parcels") && (
          <Button onClick={handleCreateParcel} disabled={loading}>
            <Plus className="w-4 h-4 mr-2" />
            Nueva Parcela
          </Button>
        )}
      </div>

      {alert && (
        <Alert variant={alert.type === "error" ? "destructive" : "default"}>
          {alert.type === "success" ? <CheckCircle className="h-4 w-4 mr-2" /> : <AlertTriangle className="h-4 w-4" />}
          <AlertDescription className={alert.type === "success" ? "text-green-800" : "text-red-800"}>
            {alert.message}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Parcelas</CardTitle>
            <Grid3X3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalParcels}</div>
            <p className="text-xs text-muted-foreground">{activeParcels} activas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Área Total</CardTitle>
            <Ruler className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isNaN(totalArea) ? "0.0" : totalArea.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">hectáreas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estaciones</CardTitle>
            <Radio className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStations}</div>
            <p className="text-xs text-muted-foreground">instaladas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Zonas Activas</CardTitle>
            <Mountain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{zonesData.length}</div>
            <p className="text-xs text-muted-foreground">disponibles</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-4">
        <Label htmlFor="zoneFilter">Filtrar por Zona:</Label>
        <Select value={selectedZoneFilter} onValueChange={setSelectedZoneFilter}>
          <SelectTrigger className="w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las zonas</SelectItem>
            {zonesData.map((zone) => (
              <SelectItem key={zone.id} value={zone.id.toString()}>
                {zone.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Parcela</TableHead>
                <TableHead>Zona</TableHead>
                <TableHead>Área</TableHead>
                <TableHead>Cultivo</TableHead>
                <TableHead>Ubicación</TableHead>
                <TableHead>Estaciones</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Actualizada</TableHead>
                {hasPermission("manage_parcels") && <TableHead className="w-[100px]">Acciones</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredParcels.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={hasPermission("manage_parcels") ? 9 : 8}
                    className="text-center py-8 text-gray-500"
                  >
                    No hay parcelas registradas
                  </TableCell>
                </TableRow>
              ) : (
                filteredParcels.map((parcel) => (
                  <TableRow key={parcel.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Grid3X3 className="w-4 h-4 text-blue-600" />
                        <div>
                          <div className="font-medium">{parcel.nombre}</div>
                          <div className="text-sm text-gray-600">{parcel.descripcion}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">{parcel.zona_nombre}</div>
                        <div className="text-gray-600">{parcel.zona_cultivo}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Ruler className="w-4 h-4 text-green-600" />
                        <div className="text-sm">
                          <div>{parcel.area_hectareas} ha</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{parcel.tipo_cultivo || "N/A"}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs text-gray-600">{parcel.ubicacion || "No especificada"}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Radio className="w-4 h-4 text-purple-600" />
                        <Badge variant="outline">{parcel.total_estaciones || 0}</Badge>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(parcel.estado)}</TableCell>
                    <TableCell className="text-sm text-gray-600">{formatDate(parcel.updated_at)}</TableCell>
                    {hasPermission("manage_parcels") && (
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleEditParcel(parcel)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDeleteParcel(parcel.id)} className="text-red-600">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Editar Parcela" : "Crear Nueva Parcela"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Modifica los datos de la parcela" : "Ingresa los datos de la nueva parcela"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="parcelName">Nombre de la Parcela *</Label>
                <Input
                  id="parcelName"
                  value={parcelForm.nombre || ""}
                  onChange={(e) => setParcelForm({ ...parcelForm, nombre: e.target.value })}
                  placeholder="Ej: Parcela Norte-A"
                />
              </div>

              <div>
                <Label htmlFor="parcelZone">Zona *</Label>
                <Select
                  value={parcelForm.zona_id?.toString() || ""}
                  onValueChange={(value) => setParcelForm({ ...parcelForm, zona_id: Number(value) })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar zona" />
                  </SelectTrigger>
                  <SelectContent>
                    {zonesData.map((zone) => (
                      <SelectItem key={zone.id} value={zone.id.toString()}>
                        {zone.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="parcelDescription">Descripción</Label>
              <Input
                id="parcelDescription"
                value={parcelForm.descripcion || ""}
                onChange={(e) => setParcelForm({ ...parcelForm, descripcion: e.target.value })}
                placeholder="Descripción de la parcela"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="parcelArea">Área (hectáreas) *</Label>
                <Input
                  id="parcelArea"
                  type="number"
                  min="0"
                  step="0.1"
                  value={parcelForm.area_hectareas || ""}
                  onChange={(e) => setParcelForm({ ...parcelForm, area_hectareas: Number(e.target.value) })}
                  placeholder="0.0"
                  disabled={coordinates.length >= 3}
                />
                {coordinates.length >= 3 && (
                  <p className="text-xs text-gray-500 mt-1">Calculado desde coordenadas GPS</p>
                )}
              </div>

              <div>
                <Label htmlFor="parcelCultivo">Tipo de Cultivo</Label>
                <Input
                  id="parcelCultivo"
                  value={parcelForm.tipo_cultivo || ""}
                  onChange={(e) => setParcelForm({ ...parcelForm, tipo_cultivo: e.target.value })}
                  placeholder="Papa, Quinua, etc."
                />
              </div>

              <div>
                <Label htmlFor="parcelStatus">Estado</Label>
                <Select
                  value={parcelForm.estado || "activa"}
                  onValueChange={(value) => setParcelForm({ ...parcelForm, estado: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="activa">Activa</SelectItem>
                    <SelectItem value="mantenimiento">Mantenimiento</SelectItem>
                    <SelectItem value="inactiva">Inactiva</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-2">
                <Label className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Coordenadas GPS de la Parcela
                </Label>
                <Badge variant="outline">{coordinates.length} puntos</Badge>
              </div>
              <p className="text-xs text-gray-600 mb-3">
                Define el perímetro de la parcela con al menos 3 puntos GPS. El área se calculará automáticamente.
              </p>

              <div className="space-y-2 max-h-48 overflow-y-auto border rounded-lg p-3 bg-gray-50">
                {coordinates.map((coord, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="text-xs font-medium w-12">P{index + 1}:</span>
                    <Input
                      type="number"
                      step="0.000001"
                      value={coord.lat}
                      onChange={(e) => {
                        const newCoords = [...coordinates]
                        newCoords[index] = { ...coord, lat: Number(e.target.value) }
                        setCoordinates(newCoords)
                      }}
                      placeholder="Latitud"
                      className="h-9 text-sm"
                    />
                    <Input
                      type="number"
                      step="0.000001"
                      value={coord.lng}
                      onChange={(e) => {
                        const newCoords = [...coordinates]
                        newCoords[index] = { ...coord, lng: Number(e.target.value) }
                        setCoordinates(newCoords)
                      }}
                      placeholder="Longitud"
                      className="h-9 text-sm"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        const newCoords = coordinates.filter((_, i) => i !== index)
                        setCoordinates(newCoords)
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setCoordinates([...coordinates, { lat: -13.635, lng: -72.881 }])
                  }}
                  className="w-full mt-2"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Punto GPS
                </Button>
              </div>

              {coordinates.length >= 3 && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-sm font-medium text-blue-900 mb-1">Área calculada desde GPS:</div>
                  <div className="text-2xl font-bold text-blue-600">
                    {(calculateArea(coordinates) / 10000).toFixed(2)} hectáreas
                  </div>
                  <div className="text-xs text-blue-700">{Math.round(calculateArea(coordinates))} metros cuadrados</div>
                </div>
              )}
            </div>

            <div>
              <Label htmlFor="parcelUbicacion">Ubicación</Label>
              <Input
                id="parcelUbicacion"
                value={parcelForm.ubicacion || ""}
                onChange={(e) => setParcelForm({ ...parcelForm, ubicacion: e.target.value })}
                placeholder="Descripción de ubicación"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fechaSiembra">Fecha de Siembra</Label>
                <Input
                  id="fechaSiembra"
                  type="date"
                  value={parcelForm.fecha_siembra || ""}
                  onChange={(e) => setParcelForm({ ...parcelForm, fecha_siembra: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="fechaCosecha">Fecha de Cosecha Estimada</Label>
                <Input
                  id="fechaCosecha"
                  type="date"
                  value={parcelForm.fecha_cosecha_estimada || ""}
                  onChange={(e) => setParcelForm({ ...parcelForm, fecha_cosecha_estimada: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4 border-t">
            <Button onClick={handleSaveParcel} className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {isEditing ? "Actualizar" : "Crear"} Parcela
            </Button>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isSubmitting}>
              <X className="w-4 h-4 mr-2" />
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

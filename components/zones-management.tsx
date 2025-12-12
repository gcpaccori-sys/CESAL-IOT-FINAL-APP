"use client"
import { useState, useEffect } from "react"
import { useAuth } from "../hooks/use-auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
  MapPin,
  Layers,
  Camera,
  CheckCircle,
  AlertTriangle,
  Loader2,
  ArrowLeft,
} from "lucide-react"
import { useApi } from "@/hooks/use-api"

interface Zone {
  id: number
  nombre: string
  descripcion: string
  distrito: string
  provincia: string // Added provincia field
  region: string
  pais: string
  cultivo: string
  area_hectareas: number
  altitud: number
  ubicacion: string
  estado: "activa" | "mantenimiento" | "inactiva"
  color: string
  intervalo_galeria: number
  total_parcelas: number
  total_estaciones: number
  total_sensores: number
  alertas_activas: number
  temp_promedio_24h: number
  total_fotos: number
  ultima_lectura: string
  created_at: string
  updated_at: string
}

interface ZonesManagementProps {
  onBackToDashboard?: () => void
}

export function ZonesManagement({ onBackToDashboard }: ZonesManagementProps) {
  const { hasPermission } = useAuth()
  const { zones, loading, error } = useApi()
  const [zonesData, setZonesData] = useState<Zone[]>([])
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [zoneForm, setZoneForm] = useState<Partial<Zone>>({})
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const [activeTab, setActiveTab] = useState("list")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    loadZones()
  }, [])

  const loadZones = async () => {
    try {
      const data = await zones.getList()
      setZonesData(data || [])
    } catch (err: any) {
      showAlert("error", `Error al cargar zonas: ${err.message}`)
    }
  }

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message })
    setTimeout(() => setAlert(null), 5000)
  }

  const handleCreateZone = () => {
    setZoneForm({
      nombre: "",
      descripcion: "",
      distrito: "",
      provincia: "Abancay", // Added provincia with default value
      region: "Apurímac",
      pais: "Perú",
      cultivo: "",
      area_hectareas: 0,
      altitud: 0,
      ubicacion: "",
      estado: "activa",
      color: "#10B981",
      intervalo_galeria: 60,
    })
    setIsEditing(false)
    setIsDialogOpen(true)
  }

  const handleEditZone = (zone: Zone) => {
    setZoneForm(zone)
    setSelectedZone(zone)
    setIsEditing(true)
    setIsDialogOpen(true)
  }

  const validateZoneData = (data: Partial<Zone>) => {
    const errors: string[] = []

    if (!data.nombre?.trim()) errors.push("El nombre es requerido")
    if (!data.descripcion?.trim()) errors.push("La descripción es requerida")
    if (!data.distrito?.trim()) errors.push("El distrito es requerido")
    if (!data.provincia?.trim()) errors.push("La provincia es requerida") // Added provincia validation
    if (!data.cultivo?.trim()) errors.push("El cultivo es requerido")
    if (!data.ubicacion?.trim()) errors.push("La ubicación es requerida")

    // Validar números
    if (data.area_hectareas !== undefined && (isNaN(data.area_hectareas) || data.area_hectareas < 0)) {
      errors.push("El área debe ser un número válido mayor o igual a 0")
    }
    if (data.altitud !== undefined && (isNaN(data.altitud) || data.altitud < 0)) {
      errors.push("La altitud debe ser un número válido mayor o igual a 0")
    }
    if (data.intervalo_galeria !== undefined && (isNaN(data.intervalo_galeria) || data.intervalo_galeria < 1)) {
      errors.push("El intervalo de galería debe ser un número válido mayor a 0")
    }

    return errors
  }

  const sanitizeZoneData = (data: Partial<Zone>) => {
    return {
      ...data,
      nombre: data.nombre?.trim(),
      descripcion: data.descripcion?.trim(),
      distrito: data.distrito?.trim(),
      provincia: data.provincia?.trim() || "Abancay", // Added provincia sanitization
      region: data.region?.trim() || "Apurímac",
      pais: data.pais?.trim() || "Perú",
      cultivo: data.cultivo?.trim(),
      ubicacion: data.ubicacion?.trim(),
      area_hectareas: Number(data.area_hectareas) || 0,
      altitud: Number(data.altitud) || 0,
      intervalo_galeria: Number(data.intervalo_galeria) || 60,
      estado: data.estado || "activa",
      color: data.color || "#10B981",
    }
  }

  const handleSaveZone = async () => {
    const validationErrors = validateZoneData(zoneForm)
    if (validationErrors.length > 0) {
      showAlert("error", validationErrors.join(", "))
      return
    }

    const sanitizedData = sanitizeZoneData(zoneForm)

    setIsSubmitting(true)
    try {
      console.log("[v0] Enviando datos de zona:", sanitizedData)

      if (isEditing && selectedZone) {
        console.log("[v0] Actualizando zona ID:", selectedZone.id)
        await zones.update(selectedZone.id, sanitizedData)
        showAlert("success", "Zona actualizada correctamente")
      } else {
        console.log("[v0] Creando nueva zona")
        await zones.create(sanitizedData)
        showAlert("success", "Zona creada correctamente")
      }

      await loadZones() // Recargar la lista
      setIsDialogOpen(false)
      setZoneForm({})
      setSelectedZone(null)
    } catch (err: any) {
      console.error("[v0] Error al guardar zona:", err)
      let errorMessage = "Error al guardar la zona"

      if (err.message) {
        errorMessage = err.message
      } else if (err.status === 500) {
        errorMessage = "Error interno del servidor. Verifique que todos los campos estén correctos."
      } else if (err.status === 400) {
        errorMessage = "Datos inválidos. Verifique los campos requeridos."
      } else if (err.status === 404) {
        errorMessage = "Zona no encontrada."
      }

      showAlert("error", errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteZone = async (zoneId: number) => {
    if (
      confirm("¿Estás seguro de que quieres eliminar esta zona? Se eliminarán también todas las parcelas asociadas.")
    ) {
      try {
        await zones.delete(zoneId)
        showAlert("success", "Zona eliminada correctamente")
        await loadZones() // Recargar la lista
      } catch (err: any) {
        showAlert("error", err.message || "Error al eliminar la zona")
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="ml-2">Cargando zonas...</span>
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

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Zonas</h2>
          <p className="text-gray-600">Administra las zonas de cultivo con fotos y metadatos</p>
        </div>
        {hasPermission("manage_zones") && (
          <Button onClick={handleCreateZone} disabled={loading}>
            <Plus className="w-4 h-4 mr-2" />
            Nueva Zona
          </Button>
        )}
      </div>

      {/* Alertas */}
      {alert && (
        <Alert variant={alert.type === "error" ? "destructive" : "default"}>
          {alert.type === "success" ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
          <AlertDescription className={alert.type === "success" ? "text-green-800" : "text-red-800"}>
            {alert.message}
          </AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="list">Lista de Zonas</TabsTrigger>
          <TabsTrigger value="gallery">Galería</TabsTrigger>
        </TabsList>

        {/* Lista de Zonas */}
        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Zona</TableHead>
                    <TableHead>Ubicación</TableHead>
                    <TableHead>Cultivo</TableHead>
                    <TableHead>Parcelas</TableHead>
                    <TableHead>Estaciones</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Actualizada</TableHead>
                    {hasPermission("manage_zones") && <TableHead className="w-[100px]">Acciones</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {zonesData.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={hasPermission("manage_zones") ? 8 : 7}
                        className="text-center py-8 text-gray-500"
                      >
                        No hay zonas registradas
                      </TableCell>
                    </TableRow>
                  ) : (
                    zonesData.map((zone) => (
                      <TableRow key={zone.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Layers className="w-4 h-4 text-blue-600" />
                            <div>
                              <div className="font-medium">{zone.nombre}</div>
                              <div className="text-sm text-gray-600 truncate max-w-[200px]">{zone.descripcion}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-red-600" />
                            <div className="text-sm">
                              <div>
                                {zone.distrito}, {zone.provincia}, {zone.region}
                              </div>
                              <div className="text-gray-600">{zone.pais}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{zone.cultivo}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{zone.total_parcelas || 0} parcelas</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{zone.total_estaciones || 0} estaciones</Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(zone.estado)}</TableCell>
                        <TableCell className="text-sm text-gray-600">{formatDate(zone.updated_at)}</TableCell>
                        {hasPermission("manage_zones") && (
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => handleEditZone(zone)}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => handleDeleteZone(zone.id)} className="text-red-600">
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
        </TabsContent>

        {/* Galería */}
        <TabsContent value="gallery" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {zonesData.map((zone) => (
              <Card key={zone.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{zone.nombre}</CardTitle>
                  <p className="text-sm text-gray-600">
                    {zone.distrito}, {zone.provincia}, {zone.region}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <Camera className="w-6 h-6 mx-auto mb-1" />
                      <span className="text-xs">{zone.total_fotos || 0} fotos</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <span>{zone.cultivo}</span>
                    <span>Cada {zone.intervalo_galeria}min</span>
                  </div>

                  {hasPermission("manage_zones") && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full bg-transparent"
                      onClick={() => handleEditZone(zone)}
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      Gestionar
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialog para CRUD de Zonas */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Editar Zona" : "Crear Nueva Zona"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Modifica los datos de la zona" : "Ingresa los datos de la nueva zona"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="zoneName">Nombre de la Zona *</Label>
                <Input
                  id="zoneName"
                  value={zoneForm.nombre || ""}
                  onChange={(e) => setZoneForm({ ...zoneForm, nombre: e.target.value })}
                  placeholder="Ej: Zona Norte - Cultivos Andinos"
                />
              </div>

              <div>
                <Label htmlFor="zoneCultivo">Cultivo *</Label>
                <Input
                  id="zoneCultivo"
                  value={zoneForm.cultivo || ""}
                  onChange={(e) => setZoneForm({ ...zoneForm, cultivo: e.target.value })}
                  placeholder="Ej: Papa, Quinua, Maíz"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="zoneDescription">Descripción *</Label>
              <Textarea
                id="zoneDescription"
                value={zoneForm.descripcion || ""}
                onChange={(e) => setZoneForm({ ...zoneForm, descripcion: e.target.value })}
                placeholder="Describe las características y propósito de la zona"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label htmlFor="zoneDistrict">Distrito *</Label>
                <Input
                  id="zoneDistrict"
                  value={zoneForm.distrito || ""}
                  onChange={(e) => setZoneForm({ ...zoneForm, distrito: e.target.value })}
                  placeholder="Ej: Pichirhua"
                />
              </div>

              <div>
                <Label htmlFor="zoneProvincia">Provincia *</Label>
                <Select
                  value={zoneForm.provincia || ""}
                  onValueChange={(value) => setZoneForm({ ...zoneForm, provincia: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar provincia" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Abancay">Abancay</SelectItem>
                    <SelectItem value="Andahuaylas">Andahuaylas</SelectItem>
                    <SelectItem value="Antabamba">Antabamba</SelectItem>
                    <SelectItem value="Aymaraes">Aymaraes</SelectItem>
                    <SelectItem value="Cotabambas">Cotabambas</SelectItem>
                    <SelectItem value="Chincheros">Chincheros</SelectItem>
                    <SelectItem value="Grau">Grau</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="zoneRegion">Región *</Label>
                <Select
                  value={zoneForm.region || ""}
                  onValueChange={(value) => setZoneForm({ ...zoneForm, region: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar región" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Apurímac">Apurímac</SelectItem>
                    <SelectItem value="Cusco">Cusco</SelectItem>
                    <SelectItem value="Ayacucho">Ayacucho</SelectItem>
                    <SelectItem value="Huancavelica">Huancavelica</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="zoneCountry">País</Label>
                <Input
                  id="zoneCountry"
                  value={zoneForm.pais || "Perú"}
                  onChange={(e) => setZoneForm({ ...zoneForm, pais: e.target.value })}
                  placeholder="Perú"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="areaHectareas">Área (hectáreas) *</Label>
                <Input
                  id="areaHectareas"
                  type="number"
                  min="0"
                  step="0.1"
                  value={zoneForm.area_hectareas || ""}
                  onChange={(e) => setZoneForm({ ...zoneForm, area_hectareas: Number(e.target.value) })}
                  placeholder="0.0"
                />
              </div>

              <div>
                <Label htmlFor="altitud">Altitud (msnm) *</Label>
                <Input
                  id="altitud"
                  type="number"
                  min="0"
                  value={zoneForm.altitud || ""}
                  onChange={(e) => setZoneForm({ ...zoneForm, altitud: Number(e.target.value) })}
                  placeholder="3500"
                />
              </div>

              <div>
                <Label htmlFor="galleryInterval">Intervalo Galería (min)</Label>
                <Input
                  id="galleryInterval"
                  type="number"
                  min="1"
                  value={zoneForm.intervalo_galeria || ""}
                  onChange={(e) => setZoneForm({ ...zoneForm, intervalo_galeria: Number(e.target.value) })}
                  placeholder="60"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="ubicacion">Ubicación *</Label>
              <Input
                id="ubicacion"
                value={zoneForm.ubicacion || ""}
                onChange={(e) => setZoneForm({ ...zoneForm, ubicacion: e.target.value })}
                placeholder="Coordenadas GPS o descripción de ubicación"
              />
            </div>

            <div>
              <Label htmlFor="zoneStatus">Estado</Label>
              <Select
                value={zoneForm.estado || "activa"}
                onValueChange={(value) => setZoneForm({ ...zoneForm, estado: value as any })}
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

          <div className="flex gap-2 pt-4 border-t">
            <Button onClick={handleSaveZone} className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {isEditing ? "Actualizar" : "Crear"} Zona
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

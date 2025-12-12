"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import {
  Upload,
  Camera,
  MapPin,
  Calendar,
  Eye,
  Download,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Settings,
  Info,
} from "lucide-react"

interface DroneImage {
  id: number
  nombre: string
  descripcion: string
  archivo_original: string
  ruta_archivo: string
  tamaño_archivo: number
  tamaño_archivo_mb: number
  fecha_captura: string
  fecha_captura_formatted: string
  fecha_subida_formatted: string
  latitud: number | null
  longitud: number | null
  altitud_vuelo: number | null
  condiciones_climaticas: string
  equipo_usado: string
  resolucion_original: string
  procesado: boolean
  tiles_generados: boolean
  estado: "procesando" | "completado" | "error"
  archivo_existe: boolean
}

export function DroneImagesManagement() {
  const [images, setImages] = useState<DroneImage[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [showUploadDialog, setShowUploadDialog] = useState(false)
  const [processing, setProcessing] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Estados del formulario
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    fecha_captura: "",
    latitud: "",
    longitud: "",
    altitud_vuelo: "",
    condiciones_climaticas: "",
    equipo_usado: "",
  })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  useEffect(() => {
    loadImages()
  }, [])

  const loadImages = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/drone-images/get-images.php")
      const data = await response.json()

      if (data.success) {
        setImages(data.data)
      } else {
        setError(data.message)
      }
    } catch (err) {
      setError("Error al cargar las imágenes")
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validar tipo de archivo
      const tiposPermitidos = ["image/jpeg", "image/jpg", "image/png", "image/tiff"]
      if (!tiposPermitidos.includes(file.type)) {
        setError("Tipo de archivo no permitido. Solo JPG, PNG y TIFF.")
        return
      }

      // Validar tamaño (500MB)
      const tamañoMaximo = 500 * 1024 * 1024
      if (file.size > tamañoMaximo) {
        setError("El archivo es demasiado grande. Máximo 500MB.")
        return
      }

      setSelectedFile(file)
      setError(null)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Seleccione un archivo")
      return
    }

    if (!formData.nombre) {
      setError("El nombre es requerido")
      return
    }

    try {
      setUploading(true)
      setUploadProgress(0)

      const formDataToSend = new FormData()
      formDataToSend.append("imagen", selectedFile)
      Object.entries(formData).forEach(([key, value]) => {
        formDataToSend.append(key, value)
      })

      const xhr = new XMLHttpRequest()

      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          const progress = (event.loaded / event.total) * 100
          setUploadProgress(progress)
        }
      })

      xhr.addEventListener("load", () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText)
          if (response.success) {
            setShowUploadDialog(false)
            resetForm()
            loadImages()
          } else {
            setError(response.message)
          }
        } else {
          setError("Error al subir el archivo")
        }
        setUploading(false)
      })

      xhr.addEventListener("error", () => {
        setError("Error de conexión")
        setUploading(false)
      })

      xhr.open("POST", "/api/drone-images/upload.php")
      xhr.send(formDataToSend)
    } catch (err) {
      setError("Error al subir el archivo")
      setUploading(false)
    }
  }

  const handleProcessTiles = async (imageId: number) => {
    try {
      setProcessing(imageId)
      const response = await fetch("/api/drone-images/process-tiles.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ imagen_id: imageId }),
      })

      const data = await response.json()
      if (data.success) {
        loadImages() // Recargar para ver el estado actualizado
      } else {
        setError(data.message)
      }
    } catch (err) {
      setError("Error al procesar tiles")
    } finally {
      setProcessing(null)
    }
  }

  const handleViewImage = (imageId: number) => {
    // Disparar evento para abrir el visor
    window.dispatchEvent(
      new CustomEvent("openDroneViewer", {
        detail: { imageId },
      }),
    )
  }

  const resetForm = () => {
    setFormData({
      nombre: "",
      descripcion: "",
      fecha_captura: "",
      latitud: "",
      longitud: "",
      altitud_vuelo: "",
      condiciones_climaticas: "",
      equipo_usado: "",
    })
    setSelectedFile(null)
    setUploadProgress(0)
  }

  const getStatusBadge = (image: DroneImage) => {
    if (image.estado === "completado" && image.tiles_generados) {
      return <Badge className="bg-green-100 text-green-800">Listo para visualizar</Badge>
    } else if (image.estado === "procesando") {
      return <Badge className="bg-yellow-100 text-yellow-800">Procesando</Badge>
    } else if (image.estado === "error") {
      return <Badge className="bg-red-100 text-red-800">Error</Badge>
    } else {
      return <Badge className="bg-gray-100 text-gray-800">Pendiente</Badge>
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="w-6 h-6 animate-spin mr-2" />
        <span>Cargando imágenes...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Imágenes de Drones</h2>
          <p className="text-gray-600">Administre las imágenes aéreas de las zonas agrícolas de Abancay</p>
        </div>
        <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Upload className="w-4 h-4 mr-2" />
              Subir Nueva Imagen
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Subir Nueva Imagen de Drone</DialogTitle>
            </DialogHeader>

            <Tabs defaultValue="basico" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basico">Información Básica</TabsTrigger>
                <TabsTrigger value="ubicacion">Ubicación</TabsTrigger>
                <TabsTrigger value="tecnico">Datos Técnicos</TabsTrigger>
              </TabsList>

              <TabsContent value="basico" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="archivo">Archivo de Imagen *</Label>
                    <Input
                      id="archivo"
                      type="file"
                      accept=".jpg,.jpeg,.png,.tiff"
                      onChange={handleFileSelect}
                      className="mt-1"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Formatos soportados: JPG, PNG, TIFF. Tamaño máximo: 500MB
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="nombre">Nombre de la Imagen *</Label>
                    <Input
                      id="nombre"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      placeholder="Ej: Zona Agrícola Norte Abancay"
                    />
                  </div>

                  <div>
                    <Label htmlFor="descripcion">Descripción</Label>
                    <Textarea
                      id="descripcion"
                      value={formData.descripcion}
                      onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                      placeholder="Descripción detallada de la imagen y área capturada"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="fecha_captura">Fecha y Hora de Captura *</Label>
                    <Input
                      id="fecha_captura"
                      type="datetime-local"
                      value={formData.fecha_captura}
                      onChange={(e) => setFormData({ ...formData, fecha_captura: e.target.value })}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="ubicacion" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="latitud">Latitud</Label>
                    <Input
                      id="latitud"
                      value={formData.latitud}
                      onChange={(e) => setFormData({ ...formData, latitud: e.target.value })}
                      placeholder="-13.6333"
                    />
                  </div>
                  <div>
                    <Label htmlFor="longitud">Longitud</Label>
                    <Input
                      id="longitud"
                      value={formData.longitud}
                      onChange={(e) => setFormData({ ...formData, longitud: e.target.value })}
                      placeholder="-72.8833"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="altitud_vuelo">Altitud de Vuelo (metros)</Label>
                  <Input
                    id="altitud_vuelo"
                    type="number"
                    value={formData.altitud_vuelo}
                    onChange={(e) => setFormData({ ...formData, altitud_vuelo: e.target.value })}
                    placeholder="120"
                  />
                </div>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Las coordenadas de Abancay están aproximadamente en: Latitud -13.6333, Longitud -72.8833
                  </AlertDescription>
                </Alert>
              </TabsContent>

              <TabsContent value="tecnico" className="space-y-4">
                <div>
                  <Label htmlFor="equipo_usado">Equipo Utilizado</Label>
                  <Select
                    value={formData.equipo_usado}
                    onValueChange={(value) => setFormData({ ...formData, equipo_usado: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar equipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DJI Mavic 3 Enterprise">DJI Mavic 3 Enterprise</SelectItem>
                      <SelectItem value="DJI Phantom 4 RTK">DJI Phantom 4 RTK</SelectItem>
                      <SelectItem value="DJI Air 2S">DJI Air 2S</SelectItem>
                      <SelectItem value="DJI Mini 3 Pro">DJI Mini 3 Pro</SelectItem>
                      <SelectItem value="Otro">Otro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="condiciones_climaticas">Condiciones Climáticas</Label>
                  <Select
                    value={formData.condiciones_climaticas}
                    onValueChange={(value) => setFormData({ ...formData, condiciones_climaticas: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar condiciones" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Soleado, sin viento">Soleado, sin viento</SelectItem>
                      <SelectItem value="Soleado, viento ligero">Soleado, viento ligero</SelectItem>
                      <SelectItem value="Parcialmente nublado">Parcialmente nublado</SelectItem>
                      <SelectItem value="Nublado">Nublado</SelectItem>
                      <SelectItem value="Viento moderado">Viento moderado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {selectedFile && (
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <h4 className="font-medium mb-2">Información del Archivo</h4>
                    <div className="text-sm space-y-1">
                      <p>
                        <strong>Nombre:</strong> {selectedFile.name}
                      </p>
                      <p>
                        <strong>Tamaño:</strong> {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                      <p>
                        <strong>Tipo:</strong> {selectedFile.type}
                      </p>
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>

            {error && (
              <Alert className="border-red-200 bg-red-50">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {uploading && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Subiendo archivo...</span>
                  <span>{uploadProgress.toFixed(1)}%</span>
                </div>
                <Progress value={uploadProgress} />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowUploadDialog(false)} disabled={uploading}>
                Cancelar
              </Button>
              <Button onClick={handleUpload} disabled={uploading || !selectedFile}>
                {uploading ? "Subiendo..." : "Subir Imagen"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Lista de Imágenes */}
      <div className="grid gap-6">
        {images.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No hay imágenes</h3>
              <p className="text-gray-600 mb-4">Suba su primera imagen de drone para comenzar</p>
              <Button onClick={() => setShowUploadDialog(true)}>
                <Upload className="w-4 h-4 mr-2" />
                Subir Primera Imagen
              </Button>
            </CardContent>
          </Card>
        ) : (
          images.map((image) => (
            <Card key={image.id} className="overflow-hidden">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{image.nombre}</CardTitle>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {image.fecha_captura_formatted}
                      </div>
                      {image.latitud && image.longitud && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {image.latitud.toFixed(4)}, {image.longitud.toFixed(4)}
                        </div>
                      )}
                    </div>
                  </div>
                  {getStatusBadge(image)}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {image.descripcion && <p className="text-gray-700">{image.descripcion}</p>}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Tamaño:</span>
                    <br />
                    {image.tamaño_archivo_mb} MB
                  </div>
                  <div>
                    <span className="font-medium">Resolución:</span>
                    <br />
                    {image.resolucion_original}
                  </div>
                  {image.equipo_usado && (
                    <div>
                      <span className="font-medium">Equipo:</span>
                      <br />
                      {image.equipo_usado}
                    </div>
                  )}
                  {image.altitud_vuelo && (
                    <div>
                      <span className="font-medium">Altitud:</span>
                      <br />
                      {image.altitud_vuelo}m
                    </div>
                  )}
                </div>

                {image.condiciones_climaticas && (
                  <div className="text-sm">
                    <span className="font-medium">Condiciones:</span> {image.condiciones_climaticas}
                  </div>
                )}

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {image.estado === "completado" && image.tiles_generados ? (
                      <div className="flex items-center gap-1 text-green-600 text-sm">
                        <CheckCircle className="w-4 h-4" />
                        Listo para visualizar
                      </div>
                    ) : image.estado === "procesando" ? (
                      <div className="flex items-center gap-1 text-yellow-600 text-sm">
                        <Clock className="w-4 h-4" />
                        Procesando tiles...
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-gray-600 text-sm">
                        <Settings className="w-4 h-4" />
                        Pendiente de procesar
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {image.estado === "completado" && image.tiles_generados ? (
                      <Button size="sm" onClick={() => handleViewImage(image.id)}>
                        <Eye className="w-4 h-4 mr-1" />
                        Visualizar
                      </Button>
                    ) : image.estado !== "procesando" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleProcessTiles(image.id)}
                        disabled={processing === image.id}
                      >
                        {processing === image.id ? (
                          <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                        ) : (
                          <Settings className="w-4 h-4 mr-1" />
                        )}
                        {processing === image.id ? "Procesando..." : "Procesar"}
                      </Button>
                    ) : null}

                    <Button size="sm" variant="outline">
                      <Download className="w-4 h-4 mr-1" />
                      Descargar
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

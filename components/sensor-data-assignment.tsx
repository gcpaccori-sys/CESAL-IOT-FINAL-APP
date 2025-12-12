"use client"

import { useState, useEffect } from "react"
import { useApi } from "@/hooks/use-api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Database, Link, Settings, CheckCircle, AlertTriangle, Plus, Trash2, Save } from "lucide-react"

interface DataAssignment {
  id: string
  sensorId: string
  sensorNombre: string
  campoDestino: string
  transformacion: string
  estado: "activo" | "inactivo"
  ultimaActualizacion: string
}

interface Sensor {
  id: string
  nombre: string
  tipo: string
  estacionId: string
}

interface CampoDestino {
  id: string
  nombre: string
  tipo: "numerico" | "texto" | "booleano"
  descripcion: string
}

export function SensorDataAssignment() {
  const { isLoading } = useApi()
  const [assignments, setAssignments] = useState<DataAssignment[]>([])
  const [sensors, setSensors] = useState<Sensor[]>([])
  const [camposDestino, setCamposDestino] = useState<CampoDestino[]>([])
  const [showNewAssignment, setShowNewAssignment] = useState(false)
  const [editingAssignment, setEditingAssignment] = useState<DataAssignment | null>(null)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  // Datos mock para demostración
  useEffect(() => {
    const mockSensors: Sensor[] = [
      { id: "sensor_001", nombre: "Termómetro Principal Norte", tipo: "temperatura", estacionId: "EST001" },
      { id: "sensor_002", nombre: "Higrómetro Capacitivo A1", tipo: "humedad", estacionId: "EST001" },
      { id: "sensor_003", nombre: "Sensor de Radiación Solar", tipo: "radiacion", estacionId: "EST001" },
      { id: "sensor_004", nombre: "Anemómetro Digital", tipo: "viento", estacionId: "EST001" },
      { id: "sensor_005", nombre: "Pluviómetro Automático", tipo: "lluvia", estacionId: "EST001" },
      { id: "sensor_006", nombre: "Sensor Humedad Suelo", tipo: "suelo", estacionId: "EST001" },
    ]

    const mockCamposDestino: CampoDestino[] = [
      { id: "temp_amb", nombre: "Temperatura Ambiente", tipo: "numerico", descripcion: "Temperatura del aire en °C" },
      { id: "hum_amb", nombre: "Humedad Ambiente", tipo: "numerico", descripcion: "Humedad relativa del aire en %" },
      { id: "rad", nombre: "Radiación Solar", tipo: "numerico", descripcion: "Radiación solar en W/m²" },
      { id: "v_viento", nombre: "Velocidad del Viento", tipo: "numerico", descripcion: "Velocidad del viento en m/s" },
      {
        id: "d_viento",
        nombre: "Dirección del Viento",
        tipo: "numerico",
        descripcion: "Dirección del viento en grados",
      },
      { id: "lluvia", nombre: "Precipitación", tipo: "numerico", descripcion: "Cantidad de lluvia en ml" },
      { id: "hum_suelo", nombre: "Humedad del Suelo", tipo: "numerico", descripcion: "Humedad del suelo en %" },
      {
        id: "temp_suelo",
        nombre: "Temperatura del Suelo",
        tipo: "numerico",
        descripcion: "Temperatura del suelo en °C",
      },
      { id: "ph", nombre: "pH del Suelo", tipo: "numerico", descripcion: "Nivel de pH del suelo" },
      { id: "cond", nombre: "Conductividad", tipo: "numerico", descripcion: "Conductividad eléctrica del suelo" },
    ]

    const mockAssignments: DataAssignment[] = [
      {
        id: "assign_001",
        sensorId: "sensor_001",
        sensorNombre: "Termómetro Principal Norte",
        campoDestino: "temp_amb",
        transformacion: "valor_directo",
        estado: "activo",
        ultimaActualizacion: "2024-01-15 10:30:00",
      },
      {
        id: "assign_002",
        sensorId: "sensor_002",
        sensorNombre: "Higrómetro Capacitivo A1",
        campoDestino: "hum_amb",
        transformacion: "valor_directo",
        estado: "activo",
        ultimaActualizacion: "2024-01-15 10:30:00",
      },
      {
        id: "assign_003",
        sensorId: "sensor_003",
        sensorNombre: "Sensor de Radiación Solar",
        campoDestino: "rad",
        transformacion: "multiplicar_por_10",
        estado: "activo",
        ultimaActualizacion: "2024-01-15 10:30:00",
      },
      {
        id: "assign_004",
        sensorId: "sensor_004",
        sensorNombre: "Anemómetro Digital",
        campoDestino: "v_viento",
        transformacion: "valor_directo",
        estado: "inactivo",
        ultimaActualizacion: "2024-01-14 15:20:00",
      },
    ]

    setSensors(mockSensors)
    setCamposDestino(mockCamposDestino)
    setAssignments(mockAssignments)
  }, [])

  const [newAssignment, setNewAssignment] = useState({
    sensorId: "",
    campoDestino: "",
    transformacion: "valor_directo",
    estado: "activo" as "activo" | "inactivo",
  })

  const handleCreateAssignment = () => {
    if (!newAssignment.sensorId || !newAssignment.campoDestino) {
      setMessage({ type: "error", text: "Debe seleccionar un sensor y un campo destino" })
      return
    }

    const sensor = sensors.find((s) => s.id === newAssignment.sensorId)
    if (!sensor) return

    const assignment: DataAssignment = {
      id: `assign_${Date.now()}`,
      sensorId: newAssignment.sensorId,
      sensorNombre: sensor.nombre,
      campoDestino: newAssignment.campoDestino,
      transformacion: newAssignment.transformacion,
      estado: newAssignment.estado,
      ultimaActualizacion: new Date().toLocaleString(),
    }

    setAssignments([...assignments, assignment])
    setNewAssignment({ sensorId: "", campoDestino: "", transformacion: "valor_directo", estado: "activo" })
    setShowNewAssignment(false)
    setMessage({ type: "success", text: "Asignación creada exitosamente" })

    // Disparar evento para actualizar dashboard
    window.dispatchEvent(
      new CustomEvent("dataAssignmentUpdated", {
        detail: { assignment, action: "created" },
      }),
    )
  }

  const handleUpdateAssignment = (assignment: DataAssignment) => {
    setAssignments(
      assignments.map((a) =>
        a.id === assignment.id ? { ...assignment, ultimaActualizacion: new Date().toLocaleString() } : a,
      ),
    )
    setEditingAssignment(null)
    setMessage({ type: "success", text: "Asignación actualizada exitosamente" })

    // Disparar evento para actualizar dashboard
    window.dispatchEvent(
      new CustomEvent("dataAssignmentUpdated", {
        detail: { assignment, action: "updated" },
      }),
    )
  }

  const handleDeleteAssignment = (id: string) => {
    if (confirm("¿Está seguro de eliminar esta asignación?")) {
      setAssignments(assignments.filter((a) => a.id !== id))
      setMessage({ type: "success", text: "Asignación eliminada exitosamente" })

      // Disparar evento para actualizar dashboard
      window.dispatchEvent(
        new CustomEvent("dataAssignmentUpdated", {
          detail: { assignmentId: id, action: "deleted" },
        }),
      )
    }
  }

  const toggleAssignmentStatus = (id: string) => {
    setAssignments(
      assignments.map((a) =>
        a.id === id
          ? {
              ...a,
              estado: a.estado === "activo" ? "inactivo" : "activo",
              ultimaActualizacion: new Date().toLocaleString(),
            }
          : a,
      ),
    )
  }

  const getTransformacionLabel = (transformacion: string) => {
    const labels = {
      valor_directo: "Valor Directo",
      multiplicar_por_10: "Multiplicar por 10",
      dividir_por_100: "Dividir por 100",
      convertir_celsius: "Convertir a Celsius",
      convertir_fahrenheit: "Convertir a Fahrenheit",
      promedio_5min: "Promedio 5 minutos",
      maximo_hora: "Máximo por hora",
    }
    return labels[transformacion as keyof typeof labels] || transformacion
  }

  const getCampoDestinoLabel = (campoId: string) => {
    const campo = camposDestino.find((c) => c.id === campoId)
    return campo ? campo.nombre : campoId
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Asignación de Datos</h2>
          <p className="text-gray-600">Configure cómo los datos de sensores se mapean a campos de la base de datos</p>
        </div>
        <Button onClick={() => setShowNewAssignment(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Nueva Asignación
        </Button>
      </div>

      {/* Message */}
      {message && (
        <Alert className={message.type === "error" ? "border-red-200 bg-red-50" : "border-green-200 bg-green-50"}>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Database className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Asignaciones</p>
                <p className="text-2xl font-bold">{assignments.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Activas</p>
                <p className="text-2xl font-bold text-green-600">
                  {assignments.filter((a) => a.estado === "activo").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600">Inactivas</p>
                <p className="text-2xl font-bold text-orange-600">
                  {assignments.filter((a) => a.estado === "inactivo").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Link className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Sensores Conectados</p>
                <p className="text-2xl font-bold text-purple-600">{sensors.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* New Assignment Form */}
      {showNewAssignment && (
        <Card>
          <CardHeader>
            <CardTitle>Nueva Asignación de Datos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sensor">Sensor</Label>
                <Select
                  value={newAssignment.sensorId}
                  onValueChange={(value) => setNewAssignment({ ...newAssignment, sensorId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar sensor" />
                  </SelectTrigger>
                  <SelectContent>
                    {sensors.map((sensor) => (
                      <SelectItem key={sensor.id} value={sensor.id}>
                        {sensor.nombre} ({sensor.tipo})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="campo">Campo Destino</Label>
                <Select
                  value={newAssignment.campoDestino}
                  onValueChange={(value) => setNewAssignment({ ...newAssignment, campoDestino: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar campo destino" />
                  </SelectTrigger>
                  <SelectContent>
                    {camposDestino.map((campo) => (
                      <SelectItem key={campo.id} value={campo.id}>
                        {campo.nombre} ({campo.tipo})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="transformacion">Transformación</Label>
                <Select
                  value={newAssignment.transformacion}
                  onValueChange={(value) => setNewAssignment({ ...newAssignment, transformacion: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="valor_directo">Valor Directo</SelectItem>
                    <SelectItem value="multiplicar_por_10">Multiplicar por 10</SelectItem>
                    <SelectItem value="dividir_por_100">Dividir por 100</SelectItem>
                    <SelectItem value="convertir_celsius">Convertir a Celsius</SelectItem>
                    <SelectItem value="convertir_fahrenheit">Convertir a Fahrenheit</SelectItem>
                    <SelectItem value="promedio_5min">Promedio 5 minutos</SelectItem>
                    <SelectItem value="maximo_hora">Máximo por hora</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="estado">Estado</Label>
                <Select
                  value={newAssignment.estado}
                  onValueChange={(value: "activo" | "inactivo") =>
                    setNewAssignment({ ...newAssignment, estado: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="activo">Activo</SelectItem>
                    <SelectItem value="inactivo">Inactivo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleCreateAssignment}>
                <Save className="w-4 h-4 mr-2" />
                Crear Asignación
              </Button>
              <Button variant="outline" onClick={() => setShowNewAssignment(false)}>
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Assignments List */}
      <Card>
        <CardHeader>
          <CardTitle>Asignaciones Configuradas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {assignments.map((assignment) => (
              <div key={assignment.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium">{assignment.sensorNombre}</h3>
                      <Badge variant={assignment.estado === "activo" ? "default" : "secondary"}>
                        {assignment.estado}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Campo Destino:</span>
                        <br />
                        {getCampoDestinoLabel(assignment.campoDestino)}
                      </div>
                      <div>
                        <span className="font-medium">Transformación:</span>
                        <br />
                        {getTransformacionLabel(assignment.transformacion)}
                      </div>
                      <div>
                        <span className="font-medium">Última Actualización:</span>
                        <br />
                        {assignment.ultimaActualizacion}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => toggleAssignmentStatus(assignment.id)}>
                      {assignment.estado === "activo" ? "Desactivar" : "Activar"}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setEditingAssignment(assignment)}>
                      <Settings className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDeleteAssignment(assignment.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}

            {assignments.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No hay asignaciones configuradas</p>
                <p className="text-sm">Cree una nueva asignación para comenzar</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

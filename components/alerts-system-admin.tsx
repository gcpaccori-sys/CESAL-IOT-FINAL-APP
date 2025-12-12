"use client"

import { useState, useEffect } from "react"
import { useApi } from "@/hooks/use-api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Mail,
  Plus,
  Settings,
  Trash2,
  X,
  AlertTriangle,
  Info,
  ArrowLeft,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Estacion {
  id: number
  nombre: string
  codigo: string
}

interface Sensor {
  id: number
  estacion_id: number
  campo_sensor: string
  operador: string
  valor_umbral: number
  valor_umbral_max?: number
  periodo_evaluacion: "hora" | "dia" | "semana"
  activo: boolean
  estacion_nombre?: string
  estacion_codigo?: string
}

interface AlertaConfigurada {
  id: number
  nombre: string
  descripcion: string
  categoria: string
  nivel_severidad: string
  activo: boolean
  enviar_email: boolean
  emails_destino: string[]
  mensaje_personalizado: string
  sensores: Sensor[]
}

interface AlertaActiva {
  id: number
  tipo: string
  mensaje: string
  parcela_nombre: string
  zona_nombre: string
  estacion_nombre: string
  fecha_creacion: string
  nivel_severidad: string
  regla_nombre: string
}

const CATEGORIAS = [
  { value: "CLIMATICA", label: "Climática", icon: "🌡️" },
  { value: "SUELO", label: "Suelo", icon: "🌱" },
  { value: "SISTEMA", label: "Sistema", icon: "⚙️" },
  { value: "RIEGO", label: "Riego", icon: "💧" },
]

const SEVERIDADES = [
  { value: "INFO", label: "Información", color: "bg-blue-500" },
  { value: "LOW", label: "Baja", color: "bg-green-500" },
  { value: "MEDIUM", label: "Media", color: "bg-yellow-500" },
  { value: "HIGH", label: "Alta", color: "bg-orange-500" },
  { value: "CRITICAL", label: "Crítica", color: "bg-red-500" },
]

const CAMPOS_SENSOR = [
  { value: "temp_ambiente", label: "Temperatura Ambiente (°C)" },
  { value: "humedad_ambiente", label: "Humedad Ambiente (%)" },
  { value: "humedad_suelo", label: "Humedad del Suelo (%)" },
  { value: "temp_suelo", label: "Temperatura del Suelo (°C)" },
  { value: "radiacion", label: "Radiación Solar (W/m²)" },
  { value: "viento_vel", label: "Velocidad del Viento (km/h)" },
  { value: "lluvia", label: "Lluvia (mm)" },
  { value: "nivel_bateria", label: "Nivel de Batería (%)" },
  { value: "ph", label: "pH del Suelo" },
  { value: "conductividad", label: "Conductividad (µS/cm)" },
]

const OPERADORES = [
  { value: ">", label: "Mayor que (>)" },
  { value: "<", label: "Menor que (<)" },
  { value: ">=", label: "Mayor o igual (≥)" },
  { value: "<=", label: "Menor o igual (≤)" },
  { value: "=", label: "Igual a (=)" },
  { value: "BETWEEN", label: "Entre dos valores" },
]

const PERIODOS = [
  { value: "hora", label: "Última Hora", description: "Evalúa datos de la última hora" },
  { value: "dia", label: "Último Día", description: "Evalúa datos de las últimas 24 horas" },
  { value: "semana", label: "Última Semana", description: "Evalúa datos de los últimos 7 días" },
]

interface AlertsSystemAdminProps {
  onBackToDashboard?: () => void
}

export function AlertsSystemAdmin({ onBackToDashboard }: AlertsSystemAdminProps) {
  const api = useApi()
  const { toast } = useToast()

  const [alertasActivas, setAlertasActivas] = useState<AlertaActiva[]>([])
  const [alertasConfiguradas, setAlertasConfiguradas] = useState<AlertaConfigurada[]>([])
  const [estaciones, setEstaciones] = useState<Estacion[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingAlert, setEditingAlert] = useState<AlertaConfigurada | null>(null)
  const [sendingTestEmail, setSendingTestEmail] = useState<number | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    categoria: "CLIMATICA",
    nivel_severidad: "MEDIUM",
    mensaje_personalizado: "",
    enviar_email: true,
    emails_destino: [""],
    activo: true,
  })

  const [sensoresForm, setSensoresForm] = useState<Sensor[]>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      console.log("[v0] Loading alerts system data...")

      const [activas, configuradas, estacionesData] = await Promise.all([
        api.alerts.getActive(),
        api.alerts.getConfigured(),
        api.stations.getList(),
      ])

      console.log("[v0] Alertas activas:", activas)
      console.log("[v0] Alertas configuradas:", configuradas)
      console.log("[v0] Estaciones:", estacionesData)

      setAlertasActivas(Array.isArray(activas) ? activas : [])
      setAlertasConfiguradas(Array.isArray(configuradas) ? configuradas : [])
      setEstaciones(Array.isArray(estacionesData) ? estacionesData : [])
    } catch (error) {
      console.error("[v0] Error loading alerts data:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar las alertas",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (alert?: AlertaConfigurada) => {
    if (alert) {
      setEditingAlert(alert)
      setFormData({
        nombre: alert.nombre,
        descripcion: alert.descripcion,
        categoria: alert.categoria,
        nivel_severidad: alert.nivel_severidad,
        mensaje_personalizado: alert.mensaje_personalizado,
        enviar_email: alert.enviar_email,
        emails_destino: alert.emails_destino.length > 0 ? alert.emails_destino : [""],
        activo: alert.activo,
      })
      setSensoresForm(alert.sensores || [])
    } else {
      setEditingAlert(null)
      setFormData({
        nombre: "",
        descripcion: "",
        categoria: "CLIMATICA",
        nivel_severidad: "MEDIUM",
        mensaje_personalizado: "",
        enviar_email: true,
        emails_destino: [""],
        activo: true,
      })
      setSensoresForm([])
    }
    setDialogOpen(true)
  }

  const handleAddSensor = () => {
    setSensoresForm([
      ...sensoresForm,
      {
        id: 0,
        estacion_id: 0,
        campo_sensor: "temp_ambiente",
        operador: ">=",
        valor_umbral: 0,
        periodo_evaluacion: "dia",
        activo: true,
      },
    ])
  }

  const handleRemoveSensor = (index: number) => {
    setSensoresForm(sensoresForm.filter((_, i) => i !== index))
  }

  const handleUpdateSensor = (index: number, field: string, value: any) => {
    const updated = [...sensoresForm]
    updated[index] = { ...updated[index], [field]: value }
    setSensoresForm(updated)
  }

  const handleAddEmail = () => {
    setFormData({
      ...formData,
      emails_destino: [...formData.emails_destino, ""],
    })
  }

  const handleRemoveEmail = (index: number) => {
    setFormData({
      ...formData,
      emails_destino: formData.emails_destino.filter((_, i) => i !== index),
    })
  }

  const handleUpdateEmail = (index: number, value: string) => {
    const updated = [...formData.emails_destino]
    updated[index] = value
    setFormData({ ...formData, emails_destino: updated })
  }

  const handleSaveAlert = async () => {
    try {
      // Validaciones
      if (!formData.nombre.trim()) {
        toast({
          title: "Error",
          description: "El nombre de la alerta es obligatorio",
          variant: "destructive",
        })
        return
      }

      if (sensoresForm.length === 0) {
        toast({
          title: "Error",
          description: "Debe agregar al menos un sensor a monitorear",
          variant: "destructive",
        })
        return
      }

      // Validar que todos los sensores tengan estación seleccionada
      const sensoresInvalidos = sensoresForm.filter((s) => !s.estacion_id || s.estacion_id === 0)
      if (sensoresInvalidos.length > 0) {
        toast({
          title: "Error",
          description: "Todos los sensores deben tener una estación seleccionada",
          variant: "destructive",
        })
        return
      }

      // Validar emails si está habilitado el envío
      if (formData.enviar_email) {
        const emailsValidos = formData.emails_destino.filter((e) => e.trim() && e.includes("@"))
        if (emailsValidos.length === 0) {
          toast({
            title: "Error",
            description: "Debe agregar al menos un email válido para recibir notificaciones",
            variant: "destructive",
          })
          return
        }
      }

      const alertData = {
        ...formData,
        emails_destino: formData.emails_destino.filter((e) => e.trim()),
        sensores: sensoresForm.map((s) => ({
          estacion_id: s.estacion_id,
          campo_sensor: s.campo_sensor,
          operador: s.operador,
          valor_umbral: Number(s.valor_umbral),
          valor_umbral_max: s.valor_umbral_max ? Number(s.valor_umbral_max) : null,
          periodo_evaluacion: s.periodo_evaluacion,
          activo: s.activo,
        })),
      }

      if (editingAlert) {
        await api.alerts.updateConfigured(editingAlert.id, alertData)
        toast({
          title: "Éxito",
          description: "Alerta actualizada correctamente",
        })
      } else {
        await api.alerts.createConfigured(alertData)
        toast({
          title: "Éxito",
          description: "Alerta creada correctamente",
        })
      }

      setDialogOpen(false)
      loadData()
    } catch (error) {
      console.error("[v0] Error saving alert:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "No se pudo guardar la alerta",
        variant: "destructive",
      })
    }
  }

  const handleDeleteAlert = async (id: number) => {
    if (!confirm("¿Está seguro de eliminar esta alerta?")) return

    try {
      await api.alerts.deleteConfigured(id)
      toast({
        title: "Éxito",
        description: "Alerta eliminada correctamente",
      })
      loadData()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar la alerta",
        variant: "destructive",
      })
    }
  }

  const handleToggleAlert = async (id: number, activo: boolean) => {
    try {
      await api.alerts.updateConfigured(id, { activo: !activo })
      toast({
        title: "Éxito",
        description: activo ? "Alerta desactivada" : "Alerta activada",
      })
      loadData()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo cambiar el estado de la alerta",
        variant: "destructive",
      })
    }
  }

  const handleSendTestEmail = async (id: number) => {
    try {
      setSendingTestEmail(id)
      const result = await api.alerts.sendTestEmail(id)

      toast({
        title: "Email de prueba enviado",
        description: `Enviados: ${result.total_sent}, Fallidos: ${result.total_failed}`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "No se pudo enviar el email de prueba",
        variant: "destructive",
      })
    } finally {
      setSendingTestEmail(null)
    }
  }

  const handleResolveAlert = async (id: number) => {
    try {
      await api.alerts.resolve(id, "Resuelta desde el panel de administración")
      toast({
        title: "Éxito",
        description: "Alerta resuelta correctamente",
      })
      loadData()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo resolver la alerta",
        variant: "destructive",
      })
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "CRITICAL":
        return <AlertCircle className="h-4 w-4" />
      case "HIGH":
      case "MEDIUM":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Info className="h-4 w-4" />
    }
  }

  const getSeverityColor = (severity: string) => {
    const sev = SEVERIDADES.find((s) => s.value === severity)
    return sev?.color || "bg-gray-500"
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando sistema de alertas...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {onBackToDashboard && (
        <div className="flex items-center gap-4 mb-4">
          <Button variant="outline" onClick={onBackToDashboard}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Dashboard
          </Button>
        </div>
      )}

      <Tabs defaultValue="active" className="w-full">
        <TabsList>
          <TabsTrigger value="activas" className="relative">
            Alertas Activas
            {alertasActivas.length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {alertasActivas.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="configuradas">
            Alertas Configuradas
            <Badge variant="secondary" className="ml-2">
              {alertasConfiguradas.length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="activas" className="space-y-4">
          {alertasActivas.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CheckCircle2 className="h-12 w-12 text-green-500 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No hay alertas activas</h3>
                <p className="text-muted-foreground text-center">
                  Todas las condiciones están dentro de los parámetros normales
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {alertasActivas.map((alerta) => (
                <Card
                  key={alerta.id}
                  className="border-l-4"
                  style={{ borderLeftColor: getSeverityColor(alerta.nivel_severidad).replace("bg-", "#") }}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${getSeverityColor(alerta.nivel_severidad)}`}>
                          {getSeverityIcon(alerta.nivel_severidad)}
                        </div>
                        <div>
                          <CardTitle className="text-lg">{alerta.regla_nombre}</CardTitle>
                          <CardDescription className="mt-1">{alerta.mensaje}</CardDescription>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => handleResolveAlert(alerta.id)}>
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Resolver
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Zona</p>
                        <p className="font-medium">{alerta.zona_nombre}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Parcela</p>
                        <p className="font-medium">{alerta.parcela_nombre}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Estación</p>
                        <p className="font-medium">{alerta.estacion_nombre}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Fecha</p>
                        <p className="font-medium">{new Date(alerta.fecha_creacion).toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="configuradas" className="space-y-4">
          {alertasConfiguradas.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No hay alertas configuradas</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Cree su primera alerta para comenzar a monitorear sus sensores
                </p>
                <Button onClick={() => handleOpenDialog()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Crear Primera Alerta
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {alertasConfiguradas.map((alerta) => (
                <Card key={alerta.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <CardTitle className="text-lg">{alerta.nombre}</CardTitle>
                          <Badge variant={alerta.activo ? "default" : "secondary"}>
                            {alerta.activo ? "Activa" : "Inactiva"}
                          </Badge>
                          <Badge variant="outline">
                            {CATEGORIAS.find((c) => c.value === alerta.categoria)?.icon} {alerta.categoria}
                          </Badge>
                          <Badge className={getSeverityColor(alerta.nivel_severidad)}>
                            {SEVERIDADES.find((s) => s.value === alerta.nivel_severidad)?.label}
                          </Badge>
                        </div>
                        <CardDescription>{alerta.descripcion}</CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={alerta.activo}
                          onCheckedChange={() => handleToggleAlert(alerta.id, alerta.activo)}
                        />
                        <Button variant="outline" size="icon" onClick={() => handleOpenDialog(alerta)}>
                          <Settings className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="icon" onClick={() => handleDeleteAlert(alerta.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Sensores monitoreados */}
                    <div>
                      <h4 className="text-sm font-semibold mb-2">Sensores Monitoreados:</h4>
                      <div className="grid gap-2">
                        {alerta.sensores && alerta.sensores.length > 0 ? (
                          alerta.sensores.map((sensor, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm bg-muted p-2 rounded">
                              <Badge variant="outline">
                                {sensor.estacion_nombre || `Estación ${sensor.estacion_id}`}
                              </Badge>
                              <span className="font-medium">
                                {CAMPOS_SENSOR.find((c) => c.value === sensor.campo_sensor)?.label ||
                                  sensor.campo_sensor}
                              </span>
                              <span className="text-muted-foreground">
                                {sensor.operador} {sensor.valor_umbral}
                                {sensor.valor_umbral_max && ` - ${sensor.valor_umbral_max}`}
                              </span>
                              <Badge variant="secondary" className="ml-auto">
                                {PERIODOS.find((p) => p.value === sensor.periodo_evaluacion)?.label}
                              </Badge>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground">No hay sensores configurados</p>
                        )}
                      </div>
                    </div>

                    {/* Emails de notificación */}
                    {alerta.enviar_email && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-semibold">Notificaciones por Email:</h4>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleSendTestEmail(alerta.id)}
                            disabled={sendingTestEmail === alerta.id}
                          >
                            <Mail className="mr-2 h-4 w-4" />
                            {sendingTestEmail === alerta.id ? "Enviando..." : "Enviar Prueba"}
                          </Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {alerta.emails_destino.map((email, idx) => (
                            <Badge key={idx} variant="secondary">
                              {email}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialog para crear/editar alerta */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingAlert ? "Editar Alerta" : "Nueva Alerta"}</DialogTitle>
            <DialogDescription>
              Configure una alerta para monitorear sensores específicos y recibir notificaciones automáticas
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Información básica */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">1. Información Básica</h3>

              <div className="grid gap-4">
                <div>
                  <Label htmlFor="nombre">Nombre de la Alerta *</Label>
                  <Input
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    placeholder="Ej: Temperatura Alta en Invernadero"
                  />
                </div>

                <div>
                  <Label htmlFor="descripcion">Descripción</Label>
                  <Textarea
                    id="descripcion"
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    placeholder="Describa cuándo debe activarse esta alerta"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="categoria">Categoría</Label>
                    <Select
                      value={formData.categoria}
                      onValueChange={(value) => setFormData({ ...formData, categoria: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIAS.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.icon} {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="severidad">Nivel de Severidad</Label>
                    <Select
                      value={formData.nivel_severidad}
                      onValueChange={(value) => setFormData({ ...formData, nivel_severidad: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SEVERIDADES.map((sev) => (
                          <SelectItem key={sev.value} value={sev.value}>
                            {sev.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            {/* Sensores a monitorear */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">2. Sensores a Monitorear *</h3>
                <Button type="button" variant="outline" size="sm" onClick={handleAddSensor}>
                  <Plus className="mr-2 h-4 w-4" />
                  Agregar Sensor
                </Button>
              </div>

              {sensoresForm.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-8">
                    <p className="text-muted-foreground text-center mb-4">
                      No hay sensores configurados. Agregue al menos un sensor para monitorear.
                    </p>
                    <Button type="button" variant="outline" onClick={handleAddSensor}>
                      <Plus className="mr-2 h-4 w-4" />
                      Agregar Primer Sensor
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {sensoresForm.map((sensor, index) => (
                    <Card key={index}>
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium">Sensor {index + 1}</h4>
                            <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveSensor(index)}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Estación *</Label>
                              <Select
                                value={sensor.estacion_id.toString()}
                                onValueChange={(value) =>
                                  handleUpdateSensor(index, "estacion_id", Number.parseInt(value))
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Seleccione una estación" />
                                </SelectTrigger>
                                <SelectContent>
                                  {estaciones.map((est) => (
                                    <SelectItem key={est.id} value={est.id.toString()}>
                                      {est.nombre} ({est.codigo})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            <div>
                              <Label>Tipo de Sensor *</Label>
                              <Select
                                value={sensor.campo_sensor}
                                onValueChange={(value) => handleUpdateSensor(index, "campo_sensor", value)}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {CAMPOS_SENSOR.map((campo) => (
                                    <SelectItem key={campo.value} value={campo.value}>
                                      {campo.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-4">
                            <div>
                              <Label>Condición *</Label>
                              <Select
                                value={sensor.operador}
                                onValueChange={(value) => handleUpdateSensor(index, "operador", value)}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {OPERADORES.map((op) => (
                                    <SelectItem key={op.value} value={op.value}>
                                      {op.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            <div>
                              <Label>Valor Umbral *</Label>
                              <Input
                                type="number"
                                step="0.1"
                                value={sensor.valor_umbral}
                                onChange={(e) =>
                                  handleUpdateSensor(index, "valor_umbral", Number.parseFloat(e.target.value))
                                }
                                placeholder="Ej: 30"
                              />
                            </div>

                            {sensor.operador === "BETWEEN" && (
                              <div>
                                <Label>Valor Máximo</Label>
                                <Input
                                  type="number"
                                  step="0.1"
                                  value={sensor.valor_umbral_max || ""}
                                  onChange={(e) =>
                                    handleUpdateSensor(index, "valor_umbral_max", Number.parseFloat(e.target.value))
                                  }
                                  placeholder="Ej: 40"
                                />
                              </div>
                            )}

                            <div>
                              <Label>Período de Evaluación *</Label>
                              <Select
                                value={sensor.periodo_evaluacion}
                                onValueChange={(value) => handleUpdateSensor(index, "periodo_evaluacion", value)}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {PERIODOS.map((periodo) => (
                                    <SelectItem key={periodo.value} value={periodo.value}>
                                      {periodo.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <p className="text-xs text-muted-foreground mt-1">
                                {PERIODOS.find((p) => p.value === sensor.periodo_evaluacion)?.description}
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Configuración de emails */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">3. Notificaciones por Email</h3>
                <div className="flex items-center gap-2">
                  <Label htmlFor="enviar_email">Enviar Emails</Label>
                  <Switch
                    id="enviar_email"
                    checked={formData.enviar_email}
                    onCheckedChange={(checked) => setFormData({ ...formData, enviar_email: checked })}
                  />
                </div>
              </div>

              {formData.enviar_email && (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label>Correos Electrónicos *</Label>
                      <Button type="button" variant="outline" size="sm" onClick={handleAddEmail}>
                        <Plus className="mr-2 h-4 w-4" />
                        Agregar Email
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {formData.emails_destino.map((email, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            type="email"
                            value={email}
                            onChange={(e) => handleUpdateEmail(index, e.target.value)}
                            placeholder="ejemplo@correo.com"
                          />
                          {formData.emails_destino.length > 1 && (
                            <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveEmail(index)}>
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="mensaje">Mensaje Personalizado (Opcional)</Label>
                    <Textarea
                      id="mensaje"
                      value={formData.mensaje_personalizado}
                      onChange={(e) => setFormData({ ...formData, mensaje_personalizado: e.target.value })}
                      placeholder="Mensaje adicional que se incluirá en el email de notificación"
                      rows={3}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Estado de la alerta */}
            <div className="flex items-center gap-2">
              <Switch
                id="activo"
                checked={formData.activo}
                onCheckedChange={(checked) => setFormData({ ...formData, activo: checked })}
              />
              <Label htmlFor="activo">{formData.activo ? "Alerta Activa" : "Alerta Inactiva"}</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveAlert}>{editingAlert ? "Actualizar Alerta" : "Crear Alerta"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

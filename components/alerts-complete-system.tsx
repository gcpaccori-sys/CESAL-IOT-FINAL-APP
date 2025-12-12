"use client"

import { useState, useEffect } from "react"
import { useApi } from "@/hooks/use-api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { AlertTriangle, CheckCircle, Info, Plus, Pencil, Trash2, Mail, X, Send } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ActiveAlert {
  id: number
  tipo: "info" | "warning" | "critical"
  mensaje: string
  parcela_id: number
  estacion_id: number
  sensor_id: string
  resuelta: boolean
  fecha_creacion: string
  alerta_configurada_id: number
  regla_nombre: string
  regla_categoria: string
  nivel_severidad: string
  parcela_nombre: string
  zona_nombre: string
  estacion_nombre: string
}

interface SensorConfig {
  estacion_id: number
  campo_sensor: string
  estacion_nombre: string
}

interface ConfiguredAlert {
  id: number
  nombre: string
  descripcion: string
  categoria: string
  campo_sensor: string
  operador: string
  valor_umbral: number
  valor_umbral_max: number | null
  duracion_minima_minutos: number
  ventana_evaluacion_horas: number
  nivel_severidad: string
  debounce_minutos: number
  aplica_a_todas_parcelas: boolean
  parcela_id: number | null
  zona_id: number | null
  estacion_id: number | null
  enviar_email: boolean
  emails_destino: string[]
  mensaje_personalizado: string
  activo: boolean
  parcela_nombre?: string
  zona_nombre?: string
  estacion_nombre?: string
  sensores?: SensorConfig[]
}

interface Parcela {
  id: number
  nombre: string
}

interface Zona {
  id: number
  nombre: string
}

interface Estacion {
  id: number
  nombre: string
}

export default function AlertsCompleteSystem() {
  const api = useApi()
  const { toast } = useToast()

  // Estados para alertas activas
  const [activeAlerts, setActiveAlerts] = useState<ActiveAlert[]>([])
  const [loadingActive, setLoadingActive] = useState(true)

  // Estados para alertas configuradas
  const [configuredAlerts, setConfiguredAlerts] = useState<ConfiguredAlert[]>([])
  const [loadingConfigured, setLoadingConfigured] = useState(true)

  // Estados para el diálogo de CRUD
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingAlert, setEditingAlert] = useState<ConfiguredAlert | null>(null)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [alertToDelete, setAlertToDelete] = useState<number | null>(null)

  // Estados para datos auxiliares
  const [parcelas, setParcelas] = useState<Parcela[]>([])
  const [zonas, setZonas] = useState<Zona[]>([])
  const [estaciones, setEstaciones] = useState<Estacion[]>([])

  const [selectedSensors, setSelectedSensors] = useState<SensorConfig[]>([])
  const [sensorDialogOpen, setSensorDialogOpen] = useState(false)
  const [tempSensorEstacion, setTempSensorEstacion] = useState<number | null>(null)
  const [tempSensorCampo, setTempSensorCampo] = useState<string>("temp_ambiente")

  // Estado del formulario
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    categoria: "CLIMATICA",
    campo_sensor: "temp_ambiente",
    operador: ">",
    valor_umbral: 0,
    valor_umbral_max: null as number | null,
    duracion_minima_minutos: 30,
    ventana_evaluacion_horas: 24,
    nivel_severidad: "MEDIUM",
    debounce_minutos: 30,
    aplica_a_todas_parcelas: true,
    parcela_id: null as number | null,
    zona_id: null as number | null,
    estacion_id: null as number | null,
    enviar_email: true,
    emails_destino: [] as string[],
    mensaje_personalizado: "",
    activo: true,
  })

  const [emailInput, setEmailInput] = useState("")
  const [error, setError] = useState<string | null>(null)

  // Cargar datos iniciales
  useEffect(() => {
    console.log("[v0] Loading all estaciones...")
    loadActiveAlerts()
    loadConfiguredAlerts()
    loadAuxiliaryData()
  }, [])

  const loadActiveAlerts = async () => {
    try {
      setLoadingActive(true)
      const data = await api.alerts.getActive()
      console.log("[v0] Active alerts loaded:", data)
      setActiveAlerts(data || [])
    } catch (err) {
      console.error("Error loading active alerts:", err)
      setError("Error al cargar alertas activas: " + (err as Error).message)
    } finally {
      setLoadingActive(false)
    }
  }

  const loadConfiguredAlerts = async () => {
    try {
      setLoadingConfigured(true)
      console.log("[v0] Loading configured alerts...")
      const data = await api.alerts.getConfigured()
      console.log("[v0] Configured alerts API response:", data)
      setConfiguredAlerts(data || [])
    } catch (err) {
      console.error("Error loading configured alerts:", err)
      setError("Error al cargar alertas configuradas: " + (err as Error).message)
    } finally {
      setLoadingConfigured(false)
    }
  }

  const loadAuxiliaryData = async () => {
    try {
      const [parcelasData, zonasData, estacionesData] = await Promise.all([
        api.parcels.getList(),
        api.zones.getList(),
        api.stations.getList(),
      ])
      console.log("[v0] Estaciones API response:", estacionesData?.message || "Estaciones obtenidas exitosamente")
      setParcelas(parcelasData || [])
      setZonas(zonasData || [])
      setEstaciones(estacionesData || [])
      console.log("[v0] Loaded", estacionesData?.length || 0, "estaciones")
    } catch (err) {
      console.error("Error loading auxiliary data:", err)
    }
  }

  const handleResolveAlert = async (alertId: number) => {
    try {
      await api.alerts.resolve(alertId, "Resuelta desde el panel de control")
      toast({
        title: "Alerta resuelta",
        description: "La alerta ha sido marcada como resuelta exitosamente",
      })
      await loadActiveAlerts()
    } catch (err) {
      console.error("Error resolving alert:", err)
      toast({
        title: "Error",
        description: "No se pudo resolver la alerta",
        variant: "destructive",
      })
    }
  }

  const handleCreateAlert = () => {
    setEditingAlert(null)
    setSelectedSensors([])
    setFormData({
      nombre: "",
      descripcion: "",
      categoria: "CLIMATICA",
      campo_sensor: "temp_ambiente",
      operador: ">",
      valor_umbral: 0,
      valor_umbral_max: null,
      duracion_minima_minutos: 30,
      ventana_evaluacion_horas: 24,
      nivel_severidad: "MEDIUM",
      debounce_minutos: 30,
      aplica_a_todas_parcelas: true,
      parcela_id: null,
      zona_id: null,
      estacion_id: null,
      enviar_email: true,
      emails_destino: [],
      mensaje_personalizado: "",
      activo: true,
    })
    setDialogOpen(true)
  }

  const handleEditAlert = (alert: ConfiguredAlert) => {
    setEditingAlert(alert)
    setSelectedSensors(alert.sensores || [])
    setFormData({
      nombre: alert.nombre,
      descripcion: alert.descripcion,
      categoria: alert.categoria,
      campo_sensor: alert.campo_sensor,
      operador: alert.operador,
      valor_umbral: alert.valor_umbral,
      valor_umbral_max: alert.valor_umbral_max,
      duracion_minima_minutos: alert.duracion_minima_minutos,
      ventana_evaluacion_horas: alert.ventana_evaluacion_horas,
      nivel_severidad: alert.nivel_severidad,
      debounce_minutos: alert.debounce_minutos,
      aplica_a_todas_parcelas: alert.aplica_a_todas_parcelas,
      parcela_id: alert.parcela_id,
      zona_id: alert.zona_id,
      estacion_id: alert.estacion_id,
      enviar_email: alert.enviar_email,
      emails_destino: alert.emails_destino || [],
      mensaje_personalizado: alert.mensaje_personalizado,
      activo: alert.activo,
    })
    setDialogOpen(true)
  }

  const handleDeleteAlert = (alertId: number) => {
    setAlertToDelete(alertId)
    setDeleteConfirmOpen(true)
  }

  const confirmDelete = async () => {
    if (!alertToDelete) return

    try {
      await api.alerts.deleteConfigured(alertToDelete)
      toast({
        title: "Alerta eliminada",
        description: "La alerta configurada ha sido eliminada exitosamente",
      })
      await loadConfiguredAlerts()
      setDeleteConfirmOpen(false)
      setAlertToDelete(null)
    } catch (err) {
      console.error("Error deleting alert:", err)
      toast({
        title: "Error",
        description: "No se pudo eliminar la alerta",
        variant: "destructive",
      })
    }
  }

  const handleSaveAlert = async () => {
    try {
      const payload = {
        ...formData,
        sensores: selectedSensors,
      }

      if (editingAlert) {
        await api.alerts.updateConfigured(editingAlert.id, payload)
        toast({
          title: "Alerta actualizada",
          description: "La alerta configurada ha sido actualizada exitosamente",
        })
      } else {
        await api.alerts.createConfigured(payload)
        toast({
          title: "Alerta creada",
          description: "La alerta configurada ha sido creada exitosamente",
        })
      }

      await loadConfiguredAlerts()
      setDialogOpen(false)
      setError(null)
    } catch (err) {
      console.error("Error saving alert:", err)
      toast({
        title: "Error",
        description: "No se pudo guardar la alerta: " + (err as Error).message,
        variant: "destructive",
      })
    }
  }

  const handleSendTestEmail = async (alertId: number) => {
    try {
      await api.alerts.sendTestEmail(alertId)
      toast({
        title: "Email de prueba enviado",
        description: "Se ha enviado un email de prueba a los destinatarios configurados",
      })
    } catch (err) {
      console.error("Error sending test email:", err)
      toast({
        title: "Error",
        description: "No se pudo enviar el email de prueba",
        variant: "destructive",
      })
    }
  }

  const addEmail = () => {
    if (emailInput && emailInput.includes("@")) {
      setFormData({
        ...formData,
        emails_destino: [...formData.emails_destino, emailInput],
      })
      setEmailInput("")
    }
  }

  const removeEmail = (index: number) => {
    setFormData({
      ...formData,
      emails_destino: formData.emails_destino.filter((_, i) => i !== index),
    })
  }

  const addSensor = () => {
    if (tempSensorEstacion && tempSensorCampo) {
      const estacion = estaciones.find((e) => e.id === tempSensorEstacion)
      if (estacion) {
        const newSensor: SensorConfig = {
          estacion_id: tempSensorEstacion,
          campo_sensor: tempSensorCampo,
          estacion_nombre: estacion.nombre,
        }
        setSelectedSensors([...selectedSensors, newSensor])
        setTempSensorEstacion(null)
        setTempSensorCampo("temp_ambiente")
        setSensorDialogOpen(false)
      }
    }
  }

  const removeSensor = (index: number) => {
    setSelectedSensors(selectedSensors.filter((_, i) => i !== index))
  }

  const getSeverityBadge = (severity: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
      INFO: { variant: "secondary", label: "Info" },
      LOW: { variant: "outline", label: "Baja" },
      MEDIUM: { variant: "default", label: "Media" },
      HIGH: { variant: "default", label: "Alta" },
      CRITICAL: { variant: "destructive", label: "Crítica" },
    }
    const config = variants[severity] || variants.MEDIUM
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  const getAlertIcon = (tipo: string) => {
    switch (tipo) {
      case "critical":
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />
      default:
        return <Info className="h-5 w-5 text-blue-500" />
    }
  }

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      CLIMATICA: "Climática",
      SUELO: "Suelo",
      NUTRIENTE: "Nutriente",
      ENFERMEDAD: "Enfermedad",
      SISTEMA: "Sistema",
    }
    return labels[category] || category
  }

  const getSensorFieldLabel = (field: string) => {
    const labels: Record<string, string> = {
      temp_ambiente: "Temperatura Ambiente",
      humedad_ambiente: "Humedad Ambiente",
      radiacion: "Radiación",
      viento_vel: "Velocidad del Viento",
      lluvia: "Lluvia",
      humedad_suelo: "Humedad del Suelo",
      temp_suelo: "Temperatura del Suelo",
      conductividad: "Conductividad",
      ph: "pH",
      nitrogeno: "Nitrógeno",
      fosforo: "Fósforo",
      potasio: "Potasio",
      nivel_bateria: "Nivel de Batería",
    }
    return labels[field] || field
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="active">Alertas Activas</TabsTrigger>
          <TabsTrigger value="configured">Alertas Configuradas</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Alertas Activas</CardTitle>
              <CardDescription>Alertas que están actualmente disparadas y requieren atención</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingActive ? (
                <div className="text-center py-8 text-muted-foreground">Cargando alertas activas...</div>
              ) : activeAlerts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
                  <p>No hay alertas activas</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Regla</TableHead>
                      <TableHead>Mensaje</TableHead>
                      <TableHead>Ubicación</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeAlerts.map((alert) => (
                      <TableRow key={alert.id}>
                        <TableCell>{getAlertIcon(alert.tipo)}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-medium">{alert.regla_nombre}</div>
                            <div className="flex gap-2">
                              <Badge variant="outline">{getCategoryLabel(alert.regla_categoria)}</Badge>
                              {getSeverityBadge(alert.nivel_severidad)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-md">{alert.mensaje}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{alert.parcela_nombre}</div>
                            <div className="text-muted-foreground">{alert.zona_nombre}</div>
                            <div className="text-muted-foreground">{alert.estacion_nombre}</div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{new Date(alert.fecha_creacion).toLocaleString()}</TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline" onClick={() => handleResolveAlert(alert.id)}>
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Resolver
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="configured" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Alertas Configuradas</CardTitle>
                  <CardDescription>
                    Reglas de alertas que el sistema evalúa automáticamente cada 10 minutos
                  </CardDescription>
                </div>
                <Button onClick={handleCreateAlert}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva Alerta
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loadingConfigured ? (
                <div className="text-center py-8 text-muted-foreground">Cargando alertas configuradas...</div>
              ) : configuredAlerts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No hay alertas configuradas</p>
                  <Button onClick={handleCreateAlert} className="mt-4">
                    Crear primera alerta
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Estado</TableHead>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Condición</TableHead>
                      <TableHead>Sensores Involucrados</TableHead>
                      <TableHead>Emails</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {configuredAlerts.map((alert) => {
                      return (
                        <TableRow key={alert.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {alert.activo ? (
                                <Badge variant="default">Activa</Badge>
                              ) : (
                                <Badge variant="secondary">Inactiva</Badge>
                              )}
                              {getSeverityBadge(alert.nivel_severidad)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="font-medium">{alert.nombre}</div>
                              <Badge variant="outline">{getCategoryLabel(alert.categoria)}</Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div className="font-medium">{getSensorFieldLabel(alert.campo_sensor)}</div>
                              <div className="text-muted-foreground">
                                {alert.operador} {alert.valor_umbral}
                                {alert.valor_umbral_max && ` - ${alert.valor_umbral_max}`}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm space-y-1">
                              {alert.sensores && alert.sensores.length > 0 ? (
                                alert.sensores.map((sensor, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <Badge variant="secondary" className="text-xs">
                                      {sensor.estacion_nombre}
                                    </Badge>
                                    <span className="text-muted-foreground text-xs">
                                      {getSensorFieldLabel(sensor.campo_sensor)}
                                    </span>
                                  </div>
                                ))
                              ) : (
                                <span className="text-muted-foreground">Sin sensores configurados</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {alert.enviar_email ? (
                              <div className="space-y-1">
                                <div className="flex items-center gap-1 text-sm">
                                  <Mail className="h-4 w-4" />
                                  <span>{alert.emails_destino?.length || 0} email(s)</span>
                                </div>
                                {alert.emails_destino && alert.emails_destino.length > 0 && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-6 text-xs"
                                    onClick={() => handleSendTestEmail(alert.id)}
                                  >
                                    <Send className="h-3 w-3 mr-1" />
                                    Probar
                                  </Button>
                                )}
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-sm">Sin emails</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => handleEditAlert(alert)}>
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => handleDeleteAlert(alert.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog para crear/editar alerta */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingAlert ? "Editar Alerta" : "Nueva Alerta"}</DialogTitle>
            <DialogDescription>
              Configure una regla de alerta que el backend PHP evaluará automáticamente
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {/* Información básica */}
            <div className="space-y-4">
              <h3 className="font-semibold">Información Básica</h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nombre">Nombre de la Alerta</Label>
                  <Input
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    placeholder="Ej: Helada Severa"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="categoria">Categoría</Label>
                  <Select
                    value={formData.categoria}
                    onValueChange={(value) => setFormData({ ...formData, categoria: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CLIMATICA">Climática</SelectItem>
                      <SelectItem value="SUELO">Suelo</SelectItem>
                      <SelectItem value="NUTRIENTE">Nutriente</SelectItem>
                      <SelectItem value="ENFERMEDAD">Enfermedad</SelectItem>
                      <SelectItem value="SISTEMA">Sistema</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="descripcion">Descripción</Label>
                <Textarea
                  id="descripcion"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  placeholder="Descripción detallada de la alerta"
                />
              </div>
            </div>

            {/* Condición de activación */}
            <div className="space-y-4">
              <h3 className="font-semibold">Condición de Activación</h3>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="campo_sensor">Campo del Sensor</Label>
                  <Select
                    value={formData.campo_sensor}
                    onValueChange={(value) => setFormData({ ...formData, campo_sensor: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="temp_ambiente">Temperatura Ambiente</SelectItem>
                      <SelectItem value="humedad_ambiente">Humedad Ambiente</SelectItem>
                      <SelectItem value="radiacion">Radiación</SelectItem>
                      <SelectItem value="viento_vel">Velocidad del Viento</SelectItem>
                      <SelectItem value="lluvia">Lluvia</SelectItem>
                      <SelectItem value="humedad_suelo">Humedad del Suelo</SelectItem>
                      <SelectItem value="temp_suelo">Temperatura del Suelo</SelectItem>
                      <SelectItem value="conductividad">Conductividad</SelectItem>
                      <SelectItem value="ph">pH</SelectItem>
                      <SelectItem value="nitrogeno">Nitrógeno</SelectItem>
                      <SelectItem value="fosforo">Fósforo</SelectItem>
                      <SelectItem value="potasio">Potasio</SelectItem>
                      <SelectItem value="nivel_bateria">Nivel de Batería</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="operador">Operador</Label>
                  <Select
                    value={formData.operador}
                    onValueChange={(value) => setFormData({ ...formData, operador: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value=">">Mayor que (&gt;)</SelectItem>
                      <SelectItem value="<">Menor que (&lt;)</SelectItem>
                      <SelectItem value=">=">Mayor o igual (≥)</SelectItem>
                      <SelectItem value="<=">Menor o igual (≤)</SelectItem>
                      <SelectItem value="=">Igual (=)</SelectItem>
                      <SelectItem value="!=">Diferente (≠)</SelectItem>
                      <SelectItem value="BETWEEN">Entre (BETWEEN)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="valor_umbral">Valor Umbral</Label>
                  <Input
                    id="valor_umbral"
                    type="number"
                    step="0.01"
                    value={formData.valor_umbral}
                    onChange={(e) => setFormData({ ...formData, valor_umbral: Number.parseFloat(e.target.value) })}
                  />
                </div>
              </div>

              {formData.operador === "BETWEEN" && (
                <div className="space-y-2">
                  <Label htmlFor="valor_umbral_max">Valor Umbral Máximo</Label>
                  <Input
                    id="valor_umbral_max"
                    type="number"
                    step="0.01"
                    value={formData.valor_umbral_max || ""}
                    onChange={(e) => setFormData({ ...formData, valor_umbral_max: Number.parseFloat(e.target.value) })}
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nivel_severidad">Nivel de Severidad</Label>
                  <Select
                    value={formData.nivel_severidad}
                    onValueChange={(value) => setFormData({ ...formData, nivel_severidad: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INFO">Info</SelectItem>
                      <SelectItem value="LOW">Baja</SelectItem>
                      <SelectItem value="MEDIUM">Media</SelectItem>
                      <SelectItem value="HIGH">Alta</SelectItem>
                      <SelectItem value="CRITICAL">Crítica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="debounce_minutos">Debounce (minutos)</Label>
                  <Input
                    id="debounce_minutos"
                    type="number"
                    value={formData.debounce_minutos}
                    onChange={(e) => setFormData({ ...formData, debounce_minutos: Number.parseInt(e.target.value) })}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Sensores Involucrados</h3>
                <Button type="button" size="sm" onClick={() => setSensorDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-1" />
                  Agregar Sensor
                </Button>
              </div>

              <div className="space-y-2">
                {selectedSensors.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No hay sensores configurados. Agregue al menos un sensor para monitorear.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedSensors.map((sensor, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">{sensor.estacion_nombre}</Badge>
                          <span className="text-sm">{getSensorFieldLabel(sensor.campo_sensor)}</span>
                        </div>
                        <Button type="button" size="sm" variant="ghost" onClick={() => removeSensor(index)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Configuración de emails */}
            <div className="space-y-4">
              <h3 className="font-semibold">Notificaciones por Email</h3>

              <div className="flex items-center space-x-2">
                <Switch
                  id="enviar_email"
                  checked={formData.enviar_email}
                  onCheckedChange={(checked) => setFormData({ ...formData, enviar_email: checked })}
                />
                <Label htmlFor="enviar_email">Enviar notificaciones por email</Label>
              </div>

              {formData.enviar_email && (
                <>
                  <div className="space-y-2">
                    <Label>Emails Destino</Label>
                    <div className="flex gap-2">
                      <Input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="correo@ejemplo.com"
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            addEmail()
                          }
                        }}
                      />
                      <Button type="button" onClick={addEmail}>
                        Agregar
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.emails_destino.map((email, index) => (
                        <Badge key={index} variant="secondary" className="gap-1">
                          {email}
                          <X className="h-3 w-3 cursor-pointer" onClick={() => removeEmail(index)} />
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mensaje_personalizado">Mensaje Personalizado</Label>
                    <Textarea
                      id="mensaje_personalizado"
                      value={formData.mensaje_personalizado}
                      onChange={(e) => setFormData({ ...formData, mensaje_personalizado: e.target.value })}
                      placeholder="Mensaje que se enviará en el email de alerta"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Estado */}
            <div className="flex items-center space-x-2">
              <Switch
                id="activo"
                checked={formData.activo}
                onCheckedChange={(checked) => setFormData({ ...formData, activo: checked })}
              />
              <Label htmlFor="activo">Alerta activa</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveAlert}>{editingAlert ? "Actualizar" : "Crear"} Alerta</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={sensorDialogOpen} onOpenChange={setSensorDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agregar Sensor</DialogTitle>
            <DialogDescription>Seleccione la estación y el campo del sensor a monitorear</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sensor_estacion">Estación</Label>
              <Select
                value={tempSensorEstacion?.toString() || ""}
                onValueChange={(value) => setTempSensorEstacion(Number.parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar estación" />
                </SelectTrigger>
                <SelectContent>
                  {estaciones.map((estacion) => (
                    <SelectItem key={estacion.id} value={estacion.id.toString()}>
                      {estacion.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sensor_campo">Campo del Sensor</Label>
              <Select value={tempSensorCampo} onValueChange={(value) => setTempSensorCampo(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="temp_ambiente">Temperatura Ambiente</SelectItem>
                  <SelectItem value="humedad_ambiente">Humedad Ambiente</SelectItem>
                  <SelectItem value="radiacion">Radiación</SelectItem>
                  <SelectItem value="viento_vel">Velocidad del Viento</SelectItem>
                  <SelectItem value="lluvia">Lluvia</SelectItem>
                  <SelectItem value="humedad_suelo">Humedad del Suelo</SelectItem>
                  <SelectItem value="temp_suelo">Temperatura del Suelo</SelectItem>
                  <SelectItem value="conductividad">Conductividad</SelectItem>
                  <SelectItem value="ph">pH</SelectItem>
                  <SelectItem value="nitrogeno">Nitrógeno</SelectItem>
                  <SelectItem value="fosforo">Fósforo</SelectItem>
                  <SelectItem value="potasio">Potasio</SelectItem>
                  <SelectItem value="nivel_bateria">Nivel de Batería</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSensorDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={addSensor}>Agregar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmación de eliminación */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Eliminación</DialogTitle>
            <DialogDescription>
              ¿Está seguro de que desea eliminar esta alerta configurada? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

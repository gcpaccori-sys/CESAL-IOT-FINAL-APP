"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useApi } from "@/hooks/use-api"
import { Plus, X, Mail } from "lucide-react"
import { AlertSensorSelector } from "./alert-sensor-selector"

interface AlertConfigDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  alert: any | null
  onSave: () => void
}

export function AlertConfigDialog({ open, onOpenChange, alert, onSave }: AlertConfigDialogProps) {
  const [activeTab, setActiveTab] = useState("basic")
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

  const [newEmail, setNewEmail] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [parcelas, setParcelas] = useState<any[]>([])
  const [zonas, setZonas] = useState<any[]>([])
  const [estaciones, setEstaciones] = useState<any[]>([])

  const { alerts, parcels, zones, stations } = useApi()

  useEffect(() => {
    if (open) {
      loadData()
    }
  }, [open])

  const loadData = async () => {
    try {
      const [parcelasData, zonasData, estacionesData] = await Promise.all([
        parcels.getList(),
        zones.getList(),
        stations.getList(),
      ])
      setParcelas(parcelasData || [])
      setZonas(zonasData || [])
      setEstaciones(estacionesData || [])
    } catch (error) {
      console.error("Error loading data:", error)
    }
  }

  useEffect(() => {
    if (alert) {
      setFormData({
        nombre: alert.nombre || "",
        descripcion: alert.descripcion || "",
        categoria: alert.categoria || "CLIMATICA",
        campo_sensor: alert.campo_sensor || "temp_ambiente",
        operador: alert.operador || ">",
        valor_umbral: alert.valor_umbral || 0,
        valor_umbral_max: alert.valor_umbral_max || null,
        duracion_minima_minutos: alert.duracion_minima_minutos || 30,
        ventana_evaluacion_horas: alert.ventana_evaluacion_horas || 24,
        nivel_severidad: alert.nivel_severidad || "MEDIUM",
        debounce_minutos: alert.debounce_minutos || 30,
        aplica_a_todas_parcelas: alert.aplica_a_todas_parcelas ?? true,
        parcela_id: alert.parcela_id || null,
        zona_id: alert.zona_id || null,
        estacion_id: alert.estacion_id || null,
        enviar_email: alert.enviar_email ?? true,
        emails_destino: alert.emails_destino ? JSON.parse(alert.emails_destino) : [],
        mensaje_personalizado: alert.mensaje_personalizado || "",
        activo: alert.activo ?? true,
      })
      if (alert.id) {
        setActiveTab("sensors")
      }
    } else {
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
      setActiveTab("basic")
    }
  }, [alert, open])

  const handleSave = async () => {
    if (!formData.nombre.trim()) {
      alert("El nombre de la alerta es requerido")
      return
    }

    if (formData.enviar_email && formData.emails_destino.length === 0) {
      alert("Debe agregar al menos un email de destino")
      return
    }

    setIsSaving(true)
    try {
      if (alert) {
        await alerts.updateConfigured(alert.id, formData)
      } else {
        await alerts.createConfigured(formData)
      }
      onSave()
    } catch (error) {
      console.error("Error saving alert:", error)
      alert("Error al guardar la alerta")
    } finally {
      setIsSaving(false)
    }
  }

  const addEmail = () => {
    if (newEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      if (!formData.emails_destino.includes(newEmail)) {
        setFormData({
          ...formData,
          emails_destino: [...formData.emails_destino, newEmail],
        })
        setNewEmail("")
      }
    } else {
      alert("Email inválido")
    }
  }

  const removeEmail = (email: string) => {
    setFormData({
      ...formData,
      emails_destino: formData.emails_destino.filter((e) => e !== email),
    })
  }

  const allSensorFields = [
    { value: "temp_ambiente", label: "Temperatura Ambiente", unit: "°C" },
    { value: "humedad_ambiente", label: "Humedad Ambiente", unit: "%" },
    { value: "radiacion", label: "Radiación Solar", unit: "W/m²" },
    { value: "viento_vel", label: "Velocidad Viento", unit: "m/s" },
    { value: "viento_dir", label: "Dirección Viento", unit: "°" },
    { value: "lluvia", label: "Lluvia", unit: "mm" },
    { value: "humedad_suelo", label: "Humedad Suelo", unit: "%" },
    { value: "temp_suelo", label: "Temperatura Suelo", unit: "°C" },
    { value: "ph", label: "pH", unit: "" },
    { value: "conductividad", label: "Conductividad", unit: "µS/cm" },
    { value: "nitrogeno", label: "Nitrógeno (N)", unit: "mg/kg" },
    { value: "fosforo", label: "Fósforo (P)", unit: "mg/kg" },
    { value: "potasio", label: "Potasio (K)", unit: "mg/kg" },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{alert ? "Editar Alerta Configurada" : "Nueva Alerta Configurada"}</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic">Configuración Básica</TabsTrigger>
            <TabsTrigger value="scope">Alcance y Notificaciones</TabsTrigger>
            <TabsTrigger value="sensors" disabled={!alert}>
              Sensores ({alert ? "Gestionar" : "Guardar primero"})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label htmlFor="nombre">Nombre de la Alerta *</Label>
                <Input
                  id="nombre"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Ej: Helada Severa"
                />
              </div>

              <div className="col-span-2">
                <Label htmlFor="descripcion">Descripción</Label>
                <Textarea
                  id="descripcion"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  placeholder="Descripción detallada de la alerta"
                  rows={2}
                />
              </div>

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
                    <SelectItem value="CLIMATICA">🌡️ Climática</SelectItem>
                    <SelectItem value="SUELO">🌱 Suelo</SelectItem>
                    <SelectItem value="NUTRIENTE">🧪 Nutriente</SelectItem>
                    <SelectItem value="ENFERMEDAD">🦠 Enfermedad</SelectItem>
                    <SelectItem value="SISTEMA">⚙️ Sistema</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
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

              <div>
                <Label htmlFor="campo_sensor">Campo del Sensor a Monitorear *</Label>
                <Select
                  value={formData.campo_sensor}
                  onValueChange={(value) => setFormData({ ...formData, campo_sensor: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {allSensorFields.map((field) => (
                      <SelectItem key={field.value} value={field.value}>
                        {field.label} {field.unit && `(${field.unit})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500 mt-1">
                  Mostrando todos los {allSensorFields.length} tipos de sensores disponibles
                </p>
              </div>

              <div>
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

              <div>
                <Label htmlFor="valor_umbral">Valor Umbral *</Label>
                <Input
                  id="valor_umbral"
                  type="number"
                  step="0.01"
                  value={formData.valor_umbral}
                  onChange={(e) => setFormData({ ...formData, valor_umbral: Number.parseFloat(e.target.value) })}
                />
              </div>

              {formData.operador === "BETWEEN" && (
                <div>
                  <Label htmlFor="valor_umbral_max">Valor Umbral Máximo</Label>
                  <Input
                    id="valor_umbral_max"
                    type="number"
                    step="0.01"
                    value={formData.valor_umbral_max || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        valor_umbral_max: e.target.value ? Number.parseFloat(e.target.value) : null,
                      })
                    }
                  />
                </div>
              )}

              <div>
                <Label htmlFor="duracion_minima_minutos">Duración Mínima (minutos)</Label>
                <Input
                  id="duracion_minima_minutos"
                  type="number"
                  value={formData.duracion_minima_minutos}
                  onChange={(e) =>
                    setFormData({ ...formData, duracion_minima_minutos: Number.parseInt(e.target.value) })
                  }
                />
                <p className="text-xs text-gray-500 mt-1">Tiempo que debe cumplirse la condición</p>
              </div>

              <div>
                <Label htmlFor="debounce_minutos">Debounce (minutos)</Label>
                <Input
                  id="debounce_minutos"
                  type="number"
                  value={formData.debounce_minutos}
                  onChange={(e) => setFormData({ ...formData, debounce_minutos: Number.parseInt(e.target.value) })}
                />
                <p className="text-xs text-gray-500 mt-1">Tiempo mínimo entre alertas</p>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label htmlFor="activo" className="text-base">
                    Alerta Activa
                  </Label>
                  <p className="text-sm text-gray-600">El backend evaluará esta alerta automáticamente</p>
                </div>
                <Switch
                  id="activo"
                  checked={formData.activo}
                  onCheckedChange={(checked) => setFormData({ ...formData, activo: checked })}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="scope" className="space-y-4 py-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div>
                  <Label htmlFor="aplica_a_todas_parcelas" className="text-base">
                    Aplicar a Todas las Parcelas
                  </Label>
                  <p className="text-sm text-gray-600">Monitorear todas las estaciones del sistema</p>
                </div>
                <Switch
                  id="aplica_a_todas_parcelas"
                  checked={formData.aplica_a_todas_parcelas}
                  onCheckedChange={(checked) =>
                    setFormData({
                      ...formData,
                      aplica_a_todas_parcelas: checked,
                      parcela_id: checked ? null : formData.parcela_id,
                      zona_id: checked ? null : formData.zona_id,
                      estacion_id: checked ? null : formData.estacion_id,
                    })
                  }
                />
              </div>

              {!formData.aplica_a_todas_parcelas && (
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="parcela_id">Parcela Específica</Label>
                    <Select
                      value={formData.parcela_id?.toString() || "0"}
                      onValueChange={(value) =>
                        setFormData({
                          ...formData,
                          parcela_id: value !== "0" ? Number.parseInt(value) : null,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Ninguna</SelectItem>
                        {parcelas.map((p) => (
                          <SelectItem key={p.id} value={p.id.toString()}>
                            {p.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="zona_id">Zona Específica</Label>
                    <Select
                      value={formData.zona_id?.toString() || "0"}
                      onValueChange={(value) =>
                        setFormData({
                          ...formData,
                          zona_id: value !== "0" ? Number.parseInt(value) : null,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Ninguna</SelectItem>
                        {zonas.map((z) => (
                          <SelectItem key={z.id} value={z.id.toString()}>
                            {z.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="estacion_id">Estación Específica</Label>
                    <Select
                      value={formData.estacion_id?.toString() || "0"}
                      onValueChange={(value) =>
                        setFormData({
                          ...formData,
                          estacion_id: value !== "0" ? Number.parseInt(value) : null,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Ninguna</SelectItem>
                        {estaciones.map((e) => (
                          <SelectItem key={e.id} value={e.id.toString()}>
                            {e.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4 border-t pt-4">
              <h3 className="text-lg font-semibold">Notificaciones por Email</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                  <div>
                    <Label htmlFor="enviar_email" className="text-base">
                      Enviar Notificaciones por Email
                    </Label>
                    <p className="text-sm text-gray-600">El backend enviará emails automáticamente</p>
                  </div>
                  <Switch
                    id="enviar_email"
                    checked={formData.enviar_email}
                    onCheckedChange={(checked) => setFormData({ ...formData, enviar_email: checked })}
                  />
                </div>

                {formData.enviar_email && (
                  <div className="space-y-3">
                    <Label>Emails de Destino *</Label>
                    <div className="flex gap-2">
                      <Input
                        type="email"
                        placeholder="correo@ejemplo.com"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            addEmail()
                          }
                        }}
                      />
                      <Button type="button" onClick={addEmail} size="sm">
                        <Plus className="w-4 h-4 mr-1" />
                        Agregar
                      </Button>
                    </div>

                    {formData.emails_destino.length > 0 && (
                      <div className="flex flex-wrap gap-2 p-3 bg-gray-50 rounded-lg">
                        {formData.emails_destino.map((email) => (
                          <Badge key={email} variant="secondary" className="flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {email}
                            <button
                              type="button"
                              onClick={() => removeEmail(email)}
                              className="ml-1 hover:text-red-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <Label htmlFor="mensaje_personalizado">Mensaje Personalizado del Email</Label>
                  <Textarea
                    id="mensaje_personalizado"
                    value={formData.mensaje_personalizado}
                    onChange={(e) => setFormData({ ...formData, mensaje_personalizado: e.target.value })}
                    placeholder="Mensaje que se enviará en el email cuando se active la alerta"
                    rows={3}
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="sensors" className="py-4">
            {alert && <AlertSensorSelector alertId={alert.id} onUpdate={() => {}} />}
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Guardando..." : alert ? "Actualizar Alerta" : "Crear Alerta"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

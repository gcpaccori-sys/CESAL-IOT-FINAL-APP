"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AlertTriangle, CheckCircle, XCircle, Plus, Edit, Trash2, Play, BarChart3, Activity } from "lucide-react"
import { useApi } from "@/hooks/use-api"
import { AlertConfigDialog } from "./alert-config-dialog"
import { AlertHistoryView } from "./alert-history-view"

interface ConfiguredAlert {
  id: number
  nombre: string
  descripcion: string
  categoria: string
  campo_sensor: string
  operador: string
  valor_umbral: number
  valor_umbral_max?: number
  duracion_minima_minutos: number
  nivel_severidad: string
  activo: boolean
  enviar_email: boolean
  parcela_nombre?: string
  zona_nombre?: string
  estacion_nombre?: string
  aplica_a_todas_parcelas: boolean
  parcela_id?: number
  zona_id?: number
  estacion_id?: number
}

interface GeneratedAlert {
  id: number
  titulo: string
  mensaje: string
  tipo: string
  resuelta: boolean
  created_at: string
  parcela_nombre?: string
  regla_nombre?: string
  valor_actual?: number
  valor_umbral?: number
}

export function AlertManagement() {
  const [activeTab, setActiveTab] = useState("configured")
  const [configuredAlerts, setConfiguredAlerts] = useState<ConfiguredAlert[]>([])
  const [generatedAlerts, setGeneratedAlerts] = useState<GeneratedAlert[]>([])
  const [statistics, setStatistics] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingAlert, setEditingAlert] = useState<ConfiguredAlert | null>(null)
  const [evaluating, setEvaluating] = useState(false)

  const { alerts } = useApi()

  useEffect(() => {
    loadData()
  }, [activeTab])

  const loadData = async () => {
    setIsLoading(true)
    try {
      if (activeTab === "configured") {
        const data = await alerts.getConfigured()
        setConfiguredAlerts(data || [])
      } else if (activeTab === "generated") {
        const data = await alerts.getList()
        setGeneratedAlerts(data || [])
      } else if (activeTab === "statistics") {
        const data = await alerts.getStatistics()
        setStatistics(data || null)
      }
    } catch (error) {
      console.error("Error loading alert data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleEvaluateAlerts = async () => {
    setEvaluating(true)
    try {
      const result = await alerts.evaluateAlerts()
      alert(
        `Evaluación completada:\n` +
          `- Alertas evaluadas: ${result.total_evaluadas}\n` +
          `- Condiciones cumplidas: ${result.condiciones_cumplidas}\n` +
          `- Alertas generadas: ${result.alertas_generadas}\n` +
          `- Emails enviados: ${result.emails_enviados}`,
      )
      loadData()
    } catch (error) {
      console.error("Error evaluating alerts:", error)
      alert("Error al evaluar alertas")
    } finally {
      setEvaluating(false)
    }
  }

  const handleCreateAlert = () => {
    setEditingAlert(null)
    setDialogOpen(true)
  }

  const handleEditAlert = (alert: ConfiguredAlert) => {
    setEditingAlert(alert)
    setDialogOpen(true)
  }

  const handleDeleteAlert = async (id: number) => {
    if (!confirm("¿Está seguro de eliminar esta alerta configurada?")) return

    try {
      await alerts.deleteConfigured(id)
      loadData()
    } catch (error) {
      console.error("Error deleting alert:", error)
      alert("Error al eliminar alerta")
    }
  }

  const handleToggleActive = async (alert: ConfiguredAlert) => {
    try {
      await alerts.updateConfigured(alert.id, { activo: !alert.activo })
      loadData()
    } catch (error) {
      console.error("Error toggling alert:", error)
      alert("Error al cambiar estado de alerta")
    }
  }

  const handleResolveAlert = async (id: number) => {
    const notes = prompt("Notas de resolución (opcional):")
    try {
      await alerts.resolve(id, notes || undefined)
      loadData()
    } catch (error) {
      console.error("Error resolving alert:", error)
      alert("Error al resolver alerta")
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "CRITICAL":
        return "bg-red-100 text-red-800 border-red-300"
      case "HIGH":
        return "bg-orange-100 text-orange-800 border-orange-300"
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-800 border-yellow-300"
      case "LOW":
        return "bg-blue-100 text-blue-800 border-blue-300"
      case "INFO":
        return "bg-gray-100 text-gray-800 border-gray-300"
      default:
        return "bg-gray-100 text-gray-800 border-gray-300"
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "CLIMATICA":
        return "🌡️"
      case "SUELO":
        return "🌱"
      case "NUTRIENTE":
        return "🧪"
      case "ENFERMEDAD":
        return "🦠"
      case "SISTEMA":
        return "⚙️"
      default:
        return "📊"
    }
  }

  const formatSensorField = (field: string) => {
    const fieldNames: Record<string, string> = {
      temp_ambiente: "Temperatura Ambiente",
      humedad_ambiente: "Humedad Ambiente",
      radiacion: "Radiación Solar",
      viento_vel: "Velocidad Viento",
      lluvia: "Lluvia",
      humedad_suelo: "Humedad Suelo",
      temp_suelo: "Temperatura Suelo",
      ph: "pH",
      conductividad: "Conductividad",
      nitrogeno: "Nitrógeno",
      fosforo: "Fósforo",
      potasio: "Potasio",
      nivel_bateria: "Nivel Batería",
      intensidad_senal: "Intensidad Señal",
    }
    return fieldNames[field] || field
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Gestión de Alertas</h2>
          <p className="text-gray-600">Configure y monitoree alertas automáticas del sistema</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleEvaluateAlerts} disabled={evaluating} variant="outline">
            <Play className="w-4 h-4 mr-2" />
            {evaluating ? "Evaluando..." : "Evaluar Ahora"}
          </Button>
          <Button onClick={handleCreateAlert}>
            <Plus className="w-4 h-4 mr-2" />
            Nueva Alerta
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="configured">Alertas Configuradas</TabsTrigger>
          <TabsTrigger value="generated">Alertas Generadas</TabsTrigger>
          <TabsTrigger value="statistics">Estadísticas</TabsTrigger>
        </TabsList>

        <TabsContent value="configured" className="space-y-4">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin h-12 w-12 rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
              <p className="mt-4 text-gray-600">Cargando alertas configuradas...</p>
            </div>
          ) : configuredAlerts.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold mb-2">No hay alertas configuradas</h3>
                <p className="text-gray-600 mb-4">Cree su primera alerta para comenzar el monitoreo automático</p>
                <Button onClick={handleCreateAlert}>
                  <Plus className="w-4 h-4 mr-2" />
                  Crear Primera Alerta
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {configuredAlerts.map((alert) => (
                <Card key={alert.id} className={`${!alert.activo ? "opacity-60" : ""}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">{getCategoryIcon(alert.categoria)}</span>
                          <CardTitle className="text-lg">{alert.nombre}</CardTitle>
                          <Badge className={getSeverityColor(alert.nivel_severidad)}>{alert.nivel_severidad}</Badge>
                          {alert.activo ? (
                            <Badge className="bg-green-100 text-green-800">Activa</Badge>
                          ) : (
                            <Badge variant="outline">Inactiva</Badge>
                          )}
                        </div>
                        <CardDescription>{alert.descripcion}</CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleEditAlert(alert)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleActive(alert)}
                          className={alert.activo ? "text-orange-600" : "text-green-600"}
                        >
                          {alert.activo ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDeleteAlert(alert.id)}>
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600 font-medium">Campo Sensor</p>
                        <p className="font-semibold">{formatSensorField(alert.campo_sensor)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 font-medium">Condición</p>
                        <p className="font-semibold">
                          {alert.operador} {alert.valor_umbral}
                          {alert.valor_umbral_max && ` - ${alert.valor_umbral_max}`}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600 font-medium">Duración</p>
                        <p className="font-semibold">{alert.duracion_minima_minutos} min</p>
                      </div>
                      <div>
                        <p className="text-gray-600 font-medium">Email</p>
                        <p className="font-semibold">{alert.enviar_email ? "Sí" : "No"}</p>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex items-center gap-2 text-sm">
                        <Activity className="w-4 h-4 text-gray-500" />
                        <p className="text-gray-600 font-medium">Alcance:</p>
                        {alert.aplica_a_todas_parcelas ? (
                          <Badge variant="outline" className="bg-blue-50">
                            Todas las parcelas
                          </Badge>
                        ) : (
                          <div className="flex gap-2">
                            {alert.parcela_nombre && (
                              <Badge variant="outline" className="bg-green-50">
                                Parcela: {alert.parcela_nombre}
                              </Badge>
                            )}
                            {alert.zona_nombre && (
                              <Badge variant="outline" className="bg-purple-50">
                                Zona: {alert.zona_nombre}
                              </Badge>
                            )}
                            {alert.estacion_nombre && (
                              <Badge variant="outline" className="bg-orange-50">
                                Estación: {alert.estacion_nombre}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="generated" className="space-y-4">
          <AlertHistoryView alerts={generatedAlerts} isLoading={isLoading} onResolve={handleResolveAlert} />
        </TabsContent>

        <TabsContent value="statistics" className="space-y-4">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin h-12 w-12 rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
              <p className="mt-4 text-gray-600">Cargando estadísticas...</p>
            </div>
          ) : statistics ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Total Configuradas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{statistics.total_configuradas}</div>
                  <p className="text-xs text-gray-600 mt-1">{statistics.activas} activas</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Total Evaluaciones</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{statistics.total_evaluaciones}</div>
                  <p className="text-xs text-gray-600 mt-1">Evaluaciones realizadas</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Alertas Generadas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-orange-600">{statistics.total_alertas_generadas}</div>
                  <p className="text-xs text-gray-600 mt-1">Total de alertas</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-gray-600">Tasa de Activación</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">
                    {statistics.total_evaluaciones > 0
                      ? ((statistics.total_alertas_generadas / statistics.total_evaluaciones) * 100).toFixed(1)
                      : 0}
                    %
                  </div>
                  <p className="text-xs text-gray-600 mt-1">Alertas / Evaluaciones</p>
                </CardContent>
              </Card>

              {statistics.por_categoria && Object.keys(statistics.por_categoria).length > 0 && (
                <Card className="md:col-span-2">
                  <CardHeader>
                    <CardTitle>Por Categoría</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(statistics.por_categoria).map(([cat, data]: [string, any]) => (
                        <div key={cat} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{getCategoryIcon(cat)}</span>
                            <span className="font-medium">{cat}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-600">{data.total} configuradas</span>
                            <Badge variant="outline">{data.alertas_generadas} generadas</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {statistics.por_severidad && Object.keys(statistics.por_severidad).length > 0 && (
                <Card className="md:col-span-2">
                  <CardHeader>
                    <CardTitle>Por Severidad</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(statistics.por_severidad).map(([sev, data]: [string, any]) => (
                        <div key={sev} className="flex items-center justify-between">
                          <Badge className={getSeverityColor(sev)}>{sev}</Badge>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-600">{data.total} configuradas</span>
                            <Badge variant="outline">{data.alertas_generadas} generadas</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">No hay estadísticas disponibles</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <AlertConfigDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        alert={editingAlert}
        onSave={() => {
          setDialogOpen(false)
          loadData()
        }}
      />
    </div>
  )
}

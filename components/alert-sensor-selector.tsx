"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useApi } from "@/hooks/use-api"
import { Activity, Plus, Trash2, CheckCircle, XCircle, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface AlertSensor {
  id: number
  alerta_configurada_id: number
  estacion_id: number
  campo_sensor: string
  operador?: string
  valor_umbral?: number
  valor_umbral_max?: number
  periodo_evaluacion?: string
  activo: boolean
  estacion_nombre?: string
  tipo_sensor_nombre?: string
  sensor_unidad?: string
}

interface Station {
  id: number
  nombre: string
  ubicacion: string
}

interface AlertSensorSelectorProps {
  alertId: number
  onUpdate?: () => void
}

export function AlertSensorSelector({ alertId, onUpdate }: AlertSensorSelectorProps) {
  const [sensors, setSensors] = useState<AlertSensor[]>([])
  const [stations, setStations] = useState<Station[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [selectedStations, setSelectedStations] = useState<number[]>([])
  const [selectedSensorField, setSelectedSensorField] = useState("temp_ambiente")
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null)

  const { alerts, stations: stationsApi } = useApi()

  useEffect(() => {
    loadData()
  }, [alertId])

  const loadData = async () => {
    setIsLoading(true)
    try {
      console.log(`[v0] Loading sensors for alert ${alertId}...`)
      const [sensorsData, stationsData] = await Promise.all([alerts.getAlertSensors(alertId), stationsApi.getList()])
      console.log("[v0] Alert sensors loaded:", sensorsData)
      console.log("[v0] Stations loaded:", stationsData)
      setSensors(sensorsData || [])
      setStations(stationsData || [])
    } catch (error) {
      console.error("[v0] Error loading alert sensors:", error)
      showAlert("error", "Error al cargar sensores de la alerta")
    } finally {
      setIsLoading(false)
    }
  }

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message })
    setTimeout(() => setAlert(null), 5000)
  }

  const handleToggleSensor = async (sensorId: number) => {
    try {
      console.log(`[v0] Toggling sensor ${sensorId}...`)
      await alerts.toggleAlertSensor(sensorId)
      showAlert("success", "Estado del sensor actualizado")
      loadData()
      onUpdate?.()
    } catch (error) {
      console.error("[v0] Error toggling sensor:", error)
      showAlert("error", "Error al cambiar estado del sensor")
    }
  }

  const handleRemoveSensor = async (sensorId: number) => {
    if (!confirm("¿Eliminar este sensor de la alerta?")) return

    try {
      console.log(`[v0] Removing sensor ${sensorId}...`)
      await alerts.removeAlertSensor(sensorId)
      showAlert("success", "Sensor eliminado de la alerta")
      loadData()
      onUpdate?.()
    } catch (error) {
      console.error("[v0] Error removing sensor:", error)
      showAlert("error", "Error al eliminar sensor")
    }
  }

  const handleBulkAddSensors = async () => {
    if (selectedStations.length === 0) {
      showAlert("error", "Seleccione al menos una estación")
      return
    }

    const sensorsToAdd = selectedStations.map((stationId) => ({
      estacion_id: stationId,
      campo_sensor: selectedSensorField,
      activo: true,
    }))

    try {
      console.log("[v0] Adding sensors in bulk:", sensorsToAdd)
      await alerts.bulkAddSensors(alertId, sensorsToAdd)
      showAlert("success", `${selectedStations.length} sensor(es) agregado(s) exitosamente`)
      setShowAddForm(false)
      setSelectedStations([])
      loadData()
      onUpdate?.()
    } catch (error) {
      console.error("[v0] Error adding sensors:", error)
      showAlert("error", "Error al agregar sensores")
    }
  }

  const toggleStationSelection = (stationId: number) => {
    setSelectedStations((prev) =>
      prev.includes(stationId) ? prev.filter((id) => id !== stationId) : [...prev, stationId],
    )
  }

  const sensorFields = [
    { value: "temp_ambiente", label: "Temperatura Ambiente", icon: "🌡️", unit: "°C" },
    { value: "humedad_ambiente", label: "Humedad Ambiente", icon: "💧", unit: "%" },
    { value: "radiacion", label: "Radiación Solar", icon: "☀️", unit: "W/m²" },
    { value: "viento_vel", label: "Velocidad Viento", icon: "💨", unit: "m/s" },
    { value: "viento_dir", label: "Dirección Viento", icon: "🧭", unit: "°" },
    { value: "lluvia", label: "Lluvia", icon: "🌧️", unit: "mm" },
    { value: "humedad_suelo", label: "Humedad Suelo", icon: "🌱", unit: "%" },
    { value: "temp_suelo", label: "Temperatura Suelo", icon: "🌡️", unit: "°C" },
    { value: "ph", label: "pH", icon: "🧪", unit: "" },
    { value: "conductividad", label: "Conductividad", icon: "⚡", unit: "µS/cm" },
    { value: "nitrogeno", label: "Nitrógeno (N)", icon: "🔬", unit: "mg/kg" },
    { value: "fosforo", label: "Fósforo (P)", icon: "🔬", unit: "mg/kg" },
    { value: "potasio", label: "Potasio (K)", icon: "🔬", unit: "mg/kg" },
  ]

  const groupedSensors = sensors.reduce(
    (acc, sensor) => {
      const key = sensor.campo_sensor
      if (!acc[key]) {
        acc[key] = []
      }
      acc[key].push(sensor)
      return acc
    },
    {} as Record<string, AlertSensor[]>,
  )

  return (
    <div className="space-y-4">
      {/* Alert Messages */}
      {alert && (
        <Alert className={alert.type === "success" ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
          {alert.type === "success" ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <AlertDescription>{alert.message}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Sensores en esta Alerta
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                {sensors.length} sensores configurados ({sensors.filter((s) => s.activo).length} activos,{" "}
                {sensors.filter((s) => !s.activo).length} inactivos)
              </p>
            </div>
            <Button onClick={() => setShowAddForm(!showAddForm)} size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Agregar Sensores
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {showAddForm && (
            <div className="mb-6 p-4 border rounded-lg bg-blue-50">
              <h4 className="font-semibold mb-3">Agregar Sensores a la Alerta</h4>

              <div className="space-y-4">
                <div>
                  <Label>Tipo de Sensor ({sensorFields.length} tipos disponibles)</Label>
                  <Select value={selectedSensorField} onValueChange={setSelectedSensorField}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {sensorFields.map((field) => (
                        <SelectItem key={field.value} value={field.value}>
                          {field.icon} {field.label} {field.unit && `(${field.unit})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1">
                    Mostrando todos los {sensorFields.length} tipos de sensores disponibles
                  </p>
                </div>

                <div>
                  <Label>Seleccionar Estaciones ({stations.length} disponibles)</Label>
                  <div className="mt-2 max-h-48 overflow-y-auto border rounded-lg p-3 bg-white">
                    {stations.length === 0 ? (
                      <p className="text-sm text-gray-500 text-center py-4">No hay estaciones disponibles</p>
                    ) : (
                      stations.map((station) => (
                        <div key={station.id} className="flex items-center space-x-2 py-2">
                          <Checkbox
                            id={`station-${station.id}`}
                            checked={selectedStations.includes(station.id)}
                            onCheckedChange={() => toggleStationSelection(station.id)}
                          />
                          <Label htmlFor={`station-${station.id}`} className="flex-1 cursor-pointer">
                            {station.nombre}
                            <span className="text-xs text-gray-500 ml-2">({station.ubicacion})</span>
                          </Label>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleBulkAddSensors} disabled={selectedStations.length === 0}>
                    Agregar {selectedStations.length} Sensor(es)
                  </Button>
                  <Button variant="outline" onClick={() => setShowAddForm(false)}>
                    Cancelar
                  </Button>
                </div>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin h-8 w-8 rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
              <p className="mt-2 text-sm text-gray-600">Cargando sensores...</p>
            </div>
          ) : sensors.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No hay sensores configurados para esta alerta</p>
              <p className="text-sm mt-1">Agregue sensores para comenzar el monitoreo</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(groupedSensors).map(([fieldName, fieldSensors]) => {
                const fieldInfo = sensorFields.find((f) => f.value === fieldName)
                const activeSensors = fieldSensors.filter((s) => s.activo).length
                return (
                  <div key={fieldName} className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <span className="text-xl">{fieldInfo?.icon}</span>
                      {fieldInfo?.label || fieldName}
                      <Badge variant="outline">
                        {fieldSensors.length} estaciones ({activeSensors} activas)
                      </Badge>
                    </h4>
                    <div className="space-y-2">
                      {fieldSensors.map((sensor) => (
                        <div
                          key={sensor.id}
                          className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                            sensor.activo ? "bg-white border-green-200" : "bg-gray-50 opacity-60 border-gray-200"
                          }`}
                        >
                          <div className="flex items-center gap-3 flex-1">
                            <div className="flex flex-col items-center">
                              <Switch checked={sensor.activo} onCheckedChange={() => handleToggleSensor(sensor.id)} />
                              <span className="text-xs text-gray-500 mt-1">{sensor.activo ? "ON" : "OFF"}</span>
                            </div>
                            <div>
                              <p className="font-medium">{sensor.estacion_nombre}</p>
                              {sensor.valor_umbral && (
                                <p className="text-xs text-gray-600">
                                  Umbral: {sensor.operador} {sensor.valor_umbral}
                                  {sensor.valor_umbral_max && ` - ${sensor.valor_umbral_max}`}
                                  {fieldInfo?.unit && ` ${fieldInfo.unit}`}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {sensor.activo ? (
                              <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Activo
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-gray-100">
                                <XCircle className="w-3 h-3 mr-1" />
                                Inactivo
                              </Badge>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemoveSensor(sensor.id)}
                              className="hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

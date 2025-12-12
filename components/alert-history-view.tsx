"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, AlertTriangle, Info } from "lucide-react"
import { format, parseISO } from "date-fns"
import { es } from "date-fns/locale"

interface Alert {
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

interface AlertHistoryViewProps {
  alerts: Alert[]
  isLoading: boolean
  onResolve: (id: number) => void
}

export function AlertHistoryView({ alerts, isLoading, onResolve }: AlertHistoryViewProps) {
  const getAlertIcon = (tipo: string) => {
    switch (tipo) {
      case "critical":
        return <AlertTriangle className="w-5 h-5 text-red-600" />
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-orange-600" />
      case "info":
        return <Info className="w-5 h-5 text-blue-600" />
      default:
        return <Info className="w-5 h-5 text-gray-600" />
    }
  }

  const getAlertColor = (tipo: string) => {
    switch (tipo) {
      case "critical":
        return "border-l-4 border-red-500 bg-red-50"
      case "warning":
        return "border-l-4 border-orange-500 bg-orange-50"
      case "info":
        return "border-l-4 border-blue-500 bg-blue-50"
      default:
        return "border-l-4 border-gray-500 bg-gray-50"
    }
  }

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin h-12 w-12 rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
        <p className="mt-4 text-gray-600">Cargando alertas generadas...</p>
      </div>
    )
  }

  if (alerts.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-400" />
          <h3 className="text-lg font-semibold mb-2">No hay alertas generadas</h3>
          <p className="text-gray-600">El sistema no ha detectado condiciones que requieran atención</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {alerts.map((alert) => (
        <Card key={alert.id} className={`${getAlertColor(alert.tipo)} ${alert.resuelta ? "opacity-60" : ""}`}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                {getAlertIcon(alert.tipo)}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <CardTitle className="text-base">{alert.titulo}</CardTitle>
                    {alert.resuelta ? (
                      <Badge className="bg-green-100 text-green-800">Resuelta</Badge>
                    ) : (
                      <Badge variant="destructive">Activa</Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-700">{alert.mensaje}</p>
                </div>
              </div>
              {!alert.resuelta && (
                <Button size="sm" variant="outline" onClick={() => onResolve(alert.id)}>
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Resolver
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              {alert.parcela_nombre && (
                <div>
                  <p className="text-gray-600 font-medium">Parcela</p>
                  <p className="font-semibold">{alert.parcela_nombre}</p>
                </div>
              )}
              {alert.regla_nombre && (
                <div>
                  <p className="text-gray-600 font-medium">Regla</p>
                  <p className="font-semibold">{alert.regla_nombre}</p>
                </div>
              )}
              {alert.valor_actual !== undefined && (
                <div>
                  <p className="text-gray-600 font-medium">Valor Actual</p>
                  <p className="font-semibold">{alert.valor_actual}</p>
                </div>
              )}
              {alert.valor_umbral !== undefined && (
                <div>
                  <p className="text-gray-600 font-medium">Umbral</p>
                  <p className="font-semibold">{alert.valor_umbral}</p>
                </div>
              )}
              <div>
                <p className="text-gray-600 font-medium">Fecha</p>
                <p className="font-semibold">
                  {format(parseISO(alert.created_at), "dd/MM/yyyy HH:mm", { locale: es })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

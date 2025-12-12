"use client"

import { useDatabaseConnection } from "../hooks/use-database-connection"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { CheckCircle, Database } from "lucide-react"

export function ConnectionStatusBanner() {
  const { connectionStatus } = useDatabaseConnection()

  return (
    <Alert className="border-green-200 bg-green-50">
      <CheckCircle className="h-4 w-4" />
      <AlertTitle>Datos Reales Activos</AlertTitle>
      <AlertDescription className="flex items-center justify-between">
        <span>Conectado a la base de datos MySQL. Mostrando datos en tiempo real.</span>
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4" />
          <span className="text-xs">
            {connectionStatus.timestamp && `Última verificación: ${connectionStatus.timestamp}`}
          </span>
        </div>
      </AlertDescription>
    </Alert>
  )
}

"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, Settings } from "lucide-react"
import { ActiveAlerts } from "./active-alerts"
import { AlertManagement } from "./alert-management"

export function AlertsSystem() {
  const [activeTab, setActiveTab] = useState("active")

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Sistema de Alertas</h1>
          <p className="text-gray-600">Monitoreo automático y notificaciones inteligentes</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="active" className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Alertas Activas
          </TabsTrigger>
          <TabsTrigger value="management" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Configuración
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          <ActiveAlerts />
        </TabsContent>

        <TabsContent value="management" className="space-y-4">
          <AlertManagement />
        </TabsContent>
      </Tabs>
    </div>
  )
}

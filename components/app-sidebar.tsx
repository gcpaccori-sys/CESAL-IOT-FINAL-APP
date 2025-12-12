"use client"

import type * as React from "react"
import { useAuth } from "../hooks/use-auth"
import {
  BarChart3,
  MapPin,
  Bell,
  Layers,
  Grid3X3,
  Radio,
  FileText,
  TrendingUp,
  GitCompare,
  UserCog,
  Lock,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  activeView: string
  onViewChange: (view: string) => void
}

export function AppSidebar({ activeView, onViewChange, ...props }: AppSidebarProps) {
  const { user, hasPermission } = useAuth()
  const { setOpenMobile, isMobile } = useSidebar()

  const handleViewChange = (view: string) => {
    onViewChange(view)
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  const navigationItems = [
    {
      title: "Principal",
      items: [
        { id: "dashboard", title: "Dashboard", icon: BarChart3, permission: "view_dashboard" },
        { id: "map", title: "Mapa Interactivo", icon: MapPin, permission: "view_dashboard" },
        { id: "alerts", title: "Alertas", icon: Bell, permission: "view_alerts" },
      ],
    },
    {
      title: "Gestión de Datos",
      items: [
        { id: "zones", title: "Zonas", icon: Layers, permission: "manage_zones" },
        { id: "parcels", title: "Parcelas", icon: Grid3X3, permission: "manage_parcels" },
        { id: "stations", title: "Estaciones", icon: Radio, permission: "manage_stations" },
      ],
    },
    {
      title: "Análisis",
      items: [
        { id: "sensor-charts", title: "Gráficos de Sensores", icon: TrendingUp, permission: "view_dashboard" },
        { id: "sensor-comparison", title: "Comparar Sensores", icon: GitCompare, permission: "view_dashboard" },
      ],
    },
  ]

  if (hasPermission("manage_users")) {
    navigationItems.push({
      title: "Administración",
      items: [
        { id: "team", title: "Equipo", icon: UserCog, permission: "manage_users" },
        { id: "access", title: "Control de Acceso", icon: Lock, permission: "manage_users" },
        { id: "audit-logs", title: "Logs de Auditoría", icon: FileText, permission: "view_audit" },
      ],
    })
  }

  return (
    <Sidebar {...props} className="border-r border-gray-200 bg-white">
      <SidebarHeader className="border-b border-gray-200 p-2 sm:p-4 bg-white">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0">
            <img src="/images/cesal-logo.png" alt="CESAL Logo" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-sm sm:text-lg text-gray-900 truncate">ÑAWPARIY AVANZA</h2>
            <p className="text-xs text-gray-600 hidden sm:block">Agricultura de Precisión - Apurímac</p>
          </div>
        </div>
        {user && (
          <div className="mt-2 sm:mt-3 p-2 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600">Conectado como:</p>
            <p className="text-xs sm:text-sm font-medium truncate">{user.nombre}</p>
          </div>
        )}

        {/* Información del Proyecto */}
        <div className="mt-2 sm:mt-3 p-2 sm:p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
          <div className="text-xs space-y-1">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
              <span className="font-medium text-green-800">INICTEL-UNI</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
              <span className="font-medium text-blue-800">CESAL</span>
            </div>
            <div className="text-gray-600 mt-1">Financiado por AECID</div>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-1 sm:px-2 bg-white">
        {navigationItems.map((section) => (
          <SidebarGroup key={section.title}>
            <SidebarGroupLabel className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 py-1">
              {section.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items
                  .filter((item) => {
                    if (!item.permission) return true
                    if (!user) return false

                    return hasPermission(item.permission)
                  })
                  .map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        isActive={activeView === item.id}
                        className="hover:bg-gray-100 data-[active=true]:bg-blue-50 data-[active=true]:text-blue-700 data-[active=true]:border-r-2 data-[active=true]:border-blue-700 px-2 py-2 sm:px-3 sm:py-2 min-h-[44px]"
                        onClick={() => handleViewChange(item.id)}
                      >
                        <item.icon className="w-4 h-4 flex-shrink-0" />
                        <span className="text-xs sm:text-sm truncate">{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-gray-200 p-2 sm:p-4 bg-white">
        <div className="text-xs text-gray-500 text-center space-y-2">
          <div className="flex items-center justify-center gap-1 mb-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Sistema Activo</span>
          </div>
          <div className="bg-gray-50 rounded-lg p-2 space-y-1">
            <div className="font-medium text-gray-700 text-xs sm:text-sm">Corredor Abancay-Aymaraes</div>
            <div className="text-xs">Región Apurímac, Perú</div>
            <div className="text-green-600 font-medium text-xs">350 Familias Beneficiarias</div>
          </div>
          {user && <div className="mt-2 text-blue-600 text-xs">Nivel: {user.nivel.toUpperCase()}</div>}
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}

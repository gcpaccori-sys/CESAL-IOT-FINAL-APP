"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  FileText,
  Search,
  CalendarIcon,
  Download,
  Eye,
  Edit,
  Trash2,
  LogIn,
  LogOut,
  User,
  Shield,
  Database,
  Map,
  BarChart3,
  Settings,
  AlertTriangle,
  Clock,
  Filter,
  RefreshCw,
  ArrowLeft,
} from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { APP_CONFIG } from "../config/app-config"
import { useAuth } from "@/hooks/use-auth"

interface AuditLog {
  id: string
  timestamp: Date
  userId: string
  userName: string
  userRole: string
  action: string
  module: string
  details: string
  ipAddress: string
  userAgent: string
  severity: "info" | "warning" | "critical"
  metadata?: any
}

interface LogStats {
  total: number
  today: number
  critical: number
  warning: number
  uniqueUsers: number
}

const MOCK_AUDIT_LOGS: AuditLog[] = [
  {
    id: "log_001",
    timestamp: new Date("2024-01-20T10:30:00"),
    userId: "1",
    userName: "Dr. Carlos Mendoza",
    userRole: "admin",
    action: "LOGIN",
    module: "Authentication",
    details: "Inicio de sesión exitoso",
    ipAddress: "192.168.1.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    severity: "info",
  },
  {
    id: "log_002",
    timestamp: new Date("2024-01-20T10:35:00"),
    userId: "1",
    userName: "Dr. Carlos Mendoza",
    userRole: "admin",
    action: "VIEW",
    module: "Dashboard",
    details: "Accedió al dashboard principal - Parcela Norte",
    ipAddress: "192.168.1.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    severity: "info",
  },
  {
    id: "log_003",
    timestamp: new Date("2024-01-20T10:40:00"),
    userId: "1",
    userName: "Dr. Carlos Mendoza",
    userRole: "admin",
    action: "CREATE",
    module: "Users",
    details: "Creó nuevo usuario: Ing. Ana García (Operador)",
    ipAddress: "192.168.1.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    severity: "warning",
    metadata: { newUserId: "4", newUserRole: "gestor" },
  },
  {
    id: "log_004",
    timestamp: new Date("2024-01-20T11:15:00"),
    userId: "2",
    userName: "Ing. María Torres",
    userRole: "gestor",
    action: "LOGIN",
    module: "Authentication",
    details: "Inicio de sesión exitoso",
    ipAddress: "192.168.1.105",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
    severity: "info",
  },
  {
    id: "log_005",
    timestamp: new Date("2024-01-20T11:20:00"),
    userId: "2",
    userName: "Ing. María Torres",
    userRole: "gestor",
    action: "EXPORT",
    module: "Reports",
    details: "Exportó datos de sensores - Parcela Norte (Enero 2024)",
    ipAddress: "192.168.1.105",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
    severity: "warning",
    metadata: { exportType: "CSV", recordCount: 1250, dateRange: "2024-01-01 to 2024-01-20" },
  },
  {
    id: "log_006",
    timestamp: new Date("2024-01-20T11:45:00"),
    userId: "2",
    userName: "Ing. María Torres",
    userRole: "gestor",
    action: "UPDATE",
    module: "Sensors",
    details: "Modificó configuración del sensor: Termómetro Principal Norte",
    ipAddress: "192.168.1.105",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
    severity: "warning",
    metadata: { sensorId: "sensor_001", changes: ["nombre", "varianteVisualizacion"] },
  },
  {
    id: "log_007",
    timestamp: new Date("2024-01-20T12:00:00"),
    userId: "3",
    userName: "Juan Pérez",
    userRole: "viewer",
    action: "LOGIN",
    module: "Authentication",
    details: "Inicio de sesión exitoso",
    ipAddress: "192.168.1.110",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
    severity: "info",
  },
  {
    id: "log_008",
    timestamp: new Date("2024-01-20T12:05:00"),
    userId: "3",
    userName: "Juan Pérez",
    userRole: "viewer",
    action: "VIEW",
    module: "Map",
    details: "Accedió al mapa interactivo de zonas",
    ipAddress: "192.168.1.110",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
    severity: "info",
  },
  {
    id: "log_009",
    timestamp: new Date("2024-01-20T12:30:00"),
    userId: "1",
    userName: "Dr. Carlos Mendoza",
    userRole: "admin",
    action: "DELETE",
    module: "Users",
    details: "Eliminó usuario: Test User (ID: temp_001)",
    ipAddress: "192.168.1.100",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    severity: "critical",
    metadata: { deletedUserId: "temp_001", deletedUserRole: "viewer" },
  },
  {
    id: "log_010",
    timestamp: new Date("2024-01-20T13:00:00"),
    userId: "2",
    userName: "Ing. María Torres",
    userRole: "gestor",
    action: "LOGOUT",
    module: "Authentication",
    details: "Cerró sesión",
    ipAddress: "192.168.1.105",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
    severity: "info",
  },
]

interface AuditLogsProps {
  onBackToDashboard?: () => void
}

export function AuditLogs({ onBackToDashboard }: AuditLogsProps) {
  const { user: currentUser, hasPermission } = useAuth()
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([])
  const [stats, setStats] = useState<LogStats>({
    total: 0,
    today: 0,
    critical: 0,
    warning: 0,
    uniqueUsers: 0,
  })
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedUser, setSelectedUser] = useState("all")
  const [selectedModule, setSelectedModule] = useState("all")
  const [selectedAction, setSelectedAction] = useState("all")
  const [selectedSeverity, setSelectedSeverity] = useState("all")
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({})
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const [isUsingRealData, setIsUsingRealData] = useState(false)

  // Load logs on component mount
  useEffect(() => {
    loadLogs()
  }, [])

  const loadLogs = async () => {
    setIsLoading(true)
    try {
      // Check if we should use real data
      if (!APP_CONFIG.USE_MOCK_DATA) {
        try {
          const response = await fetch(`${APP_CONFIG.API_BASE_URL}/audit/get_logs.php`)
          if (response.ok) {
            const data = await response.json()
            setLogs(data.logs)
            setFilteredLogs(data.logs)
            setStats(data.stats)
            setIsUsingRealData(true)
            return
          }
        } catch (error) {
          console.log("Falling back to mock data:", error)
        }
      }

      // Use mock data as fallback
      const mockLogs: AuditLog[] = [
        {
          id: "log_001",
          timestamp: new Date("2024-01-20T10:30:00"),
          userId: "1",
          userName: "Dr. Carlos Mendoza",
          userRole: "admin",
          action: "LOGIN",
          module: "Authentication",
          details: "Inicio de sesión exitoso",
          ipAddress: "192.168.1.100",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          severity: "info",
        },
        {
          id: "log_002",
          timestamp: new Date("2024-01-20T10:35:00"),
          userId: "1",
          userName: "Dr. Carlos Mendoza",
          userRole: "admin",
          action: "VIEW",
          module: "Dashboard",
          details: "Accedió al dashboard principal - Parcela Norte",
          ipAddress: "192.168.1.100",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          severity: "info",
        },
        {
          id: "log_003",
          timestamp: new Date("2024-01-20T10:40:00"),
          userId: "1",
          userName: "Dr. Carlos Mendoza",
          userRole: "admin",
          action: "CREATE",
          module: "Users",
          details: "Creó nuevo usuario: Ing. Ana García (Operador)",
          ipAddress: "192.168.1.100",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          severity: "warning",
          metadata: { newUserId: "4", newUserRole: "gestor" },
        },
        {
          id: "log_004",
          timestamp: new Date("2024-01-20T11:15:00"),
          userId: "2",
          userName: "Ing. María Torres",
          userRole: "gestor",
          action: "LOGIN",
          module: "Authentication",
          details: "Inicio de sesión exitoso",
          ipAddress: "192.168.1.105",
          userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
          severity: "info",
        },
        {
          id: "log_005",
          timestamp: new Date("2024-01-20T11:20:00"),
          userId: "2",
          userName: "Ing. María Torres",
          userRole: "gestor",
          action: "EXPORT",
          module: "Reports",
          details: "Exportó datos de sensores - Parcela Norte (Enero 2024)",
          ipAddress: "192.168.1.105",
          userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
          severity: "warning",
          metadata: { exportType: "CSV", recordCount: 1250, dateRange: "2024-01-01 to 2024-01-20" },
        },
        {
          id: "log_006",
          timestamp: new Date("2024-01-20T11:45:00"),
          userId: "2",
          userName: "Ing. María Torres",
          userRole: "gestor",
          action: "UPDATE",
          module: "Sensors",
          details: "Modificó configuración del sensor: Termómetro Principal Norte",
          ipAddress: "192.168.1.105",
          userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
          severity: "warning",
          metadata: { sensorId: "sensor_001", changes: ["nombre", "varianteVisualizacion"] },
        },
        {
          id: "log_007",
          timestamp: new Date("2024-01-20T12:00:00"),
          userId: "3",
          userName: "Juan Pérez",
          userRole: "viewer",
          action: "LOGIN",
          module: "Authentication",
          details: "Inicio de sesión exitoso",
          ipAddress: "192.168.1.110",
          userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
          severity: "info",
        },
        {
          id: "log_008",
          timestamp: new Date("2024-01-20T12:05:00"),
          userId: "3",
          userName: "Juan Pérez",
          userRole: "viewer",
          action: "VIEW",
          module: "Map",
          details: "Accedió al mapa interactivo de zonas",
          ipAddress: "192.168.1.110",
          userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
          severity: "info",
        },
        {
          id: "log_009",
          timestamp: new Date("2024-01-20T12:30:00"),
          userId: "1",
          userName: "Dr. Carlos Mendoza",
          userRole: "admin",
          action: "DELETE",
          module: "Users",
          details: "Eliminó usuario: Test User (ID: temp_001)",
          ipAddress: "192.168.1.100",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          severity: "critical",
          metadata: { deletedUserId: "temp_001", deletedUserRole: "viewer" },
        },
        {
          id: "log_010",
          timestamp: new Date("2024-01-20T13:00:00"),
          userId: "2",
          userName: "Ing. María Torres",
          userRole: "gestor",
          action: "LOGOUT",
          module: "Authentication",
          details: "Cerró sesión",
          ipAddress: "192.168.1.105",
          userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
          severity: "info",
        },
      ]

      setLogs(mockLogs)
      setFilteredLogs(mockLogs)

      // Calculate mock stats
      const today = new Date()
      const todayLogs = mockLogs.filter((log) => log.timestamp.toDateString() === today.toDateString())
      const criticalLogs = mockLogs.filter((log) => log.severity === "critical")
      const warningLogs = mockLogs.filter((log) => log.severity === "warning")
      const uniqueUsers = new Set(mockLogs.map((log) => log.userId)).size

      setStats({
        total: mockLogs.length,
        today: todayLogs.length,
        critical: criticalLogs.length,
        warning: warningLogs.length,
        uniqueUsers: uniqueUsers,
      })
      setIsUsingRealData(false)
    } finally {
      setIsLoading(false)
    }
  }

  // Estadísticas
  // const stats = {
  //   total: filteredLogs.length,
  //   today: filteredLogs.filter((log) => {
  //     const today = new Date()
  //     return log.timestamp.toDateString() === today.toDateString()
  //   }).length,
  //   critical: filteredLogs.filter((log) => log.severity === "critical").length,
  //   warning: filteredLogs.filter((log) => log.severity === "warning").length,
  //   uniqueUsers: new Set(filteredLogs.map((log) => log.userId)).size,
  // }

  // Obtener valores únicos para filtros
  const uniqueModules = [...new Set(logs.map((log) => log.module))]
  const uniqueActions = [...new Set(logs.map((log) => log.action))]
  const uniqueUsers = [...new Set(logs.map((log) => ({ id: log.userId, name: log.userName })))]

  // Aplicar filtros
  useEffect(() => {
    let filtered = logs

    // Filtro por búsqueda
    if (searchTerm) {
      filtered = filtered.filter(
        (log) =>
          log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.module.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.ipAddress.includes(searchTerm),
      )
    }

    // Filtro por módulo
    if (selectedModule !== "all") {
      filtered = filtered.filter((log) => log.module === selectedModule)
    }

    // Filtro por acción
    if (selectedAction !== "all") {
      filtered = filtered.filter((log) => log.action === selectedAction)
    }

    // Filtro por severidad
    if (selectedSeverity !== "all") {
      filtered = filtered.filter((log) => log.severity === selectedSeverity)
    }

    // Filtro por usuario
    if (selectedUser !== "all") {
      filtered = filtered.filter((log) => log.userId === selectedUser)
    }

    // Filtro por fecha
    if (dateRange.from) {
      filtered = filtered.filter((log) => log.timestamp >= dateRange.from!)
    }
    if (dateRange.to) {
      filtered = filtered.filter((log) => log.timestamp <= dateRange.to!)
    }

    // Ordenar por fecha descendente
    filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

    setFilteredLogs(filtered)
  }, [logs, searchTerm, selectedModule, selectedAction, selectedSeverity, selectedUser, dateRange])

  const getActionIcon = (action: string) => {
    switch (action) {
      case "LOGIN":
        return <LogIn className="w-4 h-4" />
      case "LOGOUT":
        return <LogOut className="w-4 h-4" />
      case "VIEW":
        return <Eye className="w-4 h-4" />
      case "CREATE":
        return <User className="w-4 h-4" />
      case "UPDATE":
        return <Edit className="w-4 h-4" />
      case "DELETE":
        return <Trash2 className="w-4 h-4" />
      case "EXPORT":
        return <Download className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const getModuleIcon = (module: string) => {
    switch (module) {
      case "Authentication":
        return <Shield className="w-4 h-4" />
      case "Dashboard":
        return <BarChart3 className="w-4 h-4" />
      case "Map":
        return <Map className="w-4 h-4" />
      case "Users":
        return <User className="w-4 h-4" />
      case "Sensors":
        return <Settings className="w-4 h-4" />
      case "Reports":
        return <FileText className="w-4 h-4" />
      default:
        return <Database className="w-4 h-4" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-200"
      case "warning":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      default:
        return "bg-blue-100 text-blue-800 border-blue-200"
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-purple-100 text-purple-800"
      case "gestor":
        return "bg-green-100 text-green-800"
      case "viewer":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const exportLogs = () => {
    const csvContent = [
      ["Fecha", "Usuario", "Rol", "Acción", "Módulo", "Detalles", "IP", "Severidad"].join(","),
      ...filteredLogs.map((log) =>
        [
          format(log.timestamp, "yyyy-MM-dd HH:mm:ss"),
          log.userName,
          log.userRole,
          log.action,
          log.module,
          `"${log.details}"`,
          log.ipAddress,
          log.severity,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `audit-logs-${format(new Date(), "yyyy-MM-dd")}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const clearFilters = () => {
    setSearchTerm("")
    setSelectedModule("all")
    setSelectedAction("all")
    setSelectedSeverity("all")
    setSelectedUser("all")
    setDateRange({})
  }

  const refreshLogs = () => {
    setIsLoading(true)
    // Simular carga de datos
    setTimeout(() => {
      setIsLoading(false)
    }, 1000)
  }

  return (
    <div className="space-y-6">
      {onBackToDashboard && (
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBackToDashboard}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Dashboard
          </Button>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Logs</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Hoy</p>
                <p className="text-2xl font-bold">{stats.today}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <div>
                <p className="text-sm text-gray-600">Críticos</p>
                <p className="text-2xl font-bold">{stats.critical}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="text-sm text-gray-600">Advertencias</p>
                <p className="text-2xl font-bold">{stats.warning}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Usuarios</p>
                <p className="text-2xl font-bold">{stats.uniqueUsers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filtros de Auditoría
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Limpiar Filtros
              </Button>
              <Button variant="outline" size="sm" onClick={refreshLogs} disabled={isLoading}>
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                Actualizar
              </Button>
              <Button variant="outline" size="sm" onClick={exportLogs}>
                <Download className="w-4 h-4 mr-2" />
                Exportar CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Filter by User */}
            <Select value={selectedUser} onValueChange={setSelectedUser}>
              <SelectTrigger>
                <SelectValue placeholder="Usuario" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los usuarios</SelectItem>
                {uniqueUsers.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Filter by Module */}
            <Select value={selectedModule} onValueChange={setSelectedModule}>
              <SelectTrigger>
                <SelectValue placeholder="Módulo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los módulos</SelectItem>
                {uniqueModules.map((module) => (
                  <SelectItem key={module} value={module}>
                    {module}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Filter by Action */}
            <Select value={selectedAction} onValueChange={setSelectedAction}>
              <SelectTrigger>
                <SelectValue placeholder="Acción" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las acciones</SelectItem>
                {uniqueActions.map((action) => (
                  <SelectItem key={action} value={action}>
                    {action}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Filter by Severity */}
            <Select value={selectedSeverity} onValueChange={setSelectedSeverity}>
              <SelectTrigger>
                <SelectValue placeholder="Severidad" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las severidades</SelectItem>
                <SelectItem value="info">Información</SelectItem>
                <SelectItem value="warning">Advertencia</SelectItem>
                <SelectItem value="critical">Crítico</SelectItem>
              </SelectContent>
            </Select>

            {/* Filter by Date */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="justify-start text-left font-normal bg-transparent">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "dd/MM/yy")} - {format(dateRange.to, "dd/MM/yy")}
                      </>
                    ) : (
                      format(dateRange.from, "dd/MM/yyyy")
                    )
                  ) : (
                    "Seleccionar fecha"
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange.from}
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={2}
                  locale={es}
                />
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
      </Card>

      {/* Log List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Registro de Auditoría ({filteredLogs.length} entradas)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredLogs.length === 0 ? (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>No se encontraron logs que coincidan con los filtros aplicados.</AlertDescription>
            </Alert>
          ) : (
            <ScrollArea className="h-[600px]">
              <div className="space-y-3">
                {filteredLogs.map((log) => (
                  <div key={log.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        {/* Action Icon */}
                        <div className="flex-shrink-0 mt-1">{getActionIcon(log.action)}</div>

                        <div className="flex-1 min-w-0">
                          {/* Header with user and timestamp */}
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={getRoleColor(log.userRole)}>{log.userRole.toUpperCase()}</Badge>
                            <span className="font-medium text-gray-900">{log.userName}</span>
                            <span className="text-sm text-gray-500">
                              {format(log.timestamp, "dd/MM/yyyy HH:mm:ss", { locale: es })}
                            </span>
                          </div>

                          {/* Action Details */}
                          <div className="flex items-center gap-2 mb-2">
                            {getModuleIcon(log.module)}
                            <span className="text-sm font-medium text-gray-700">{log.module}</span>
                            <Badge variant="outline" className="text-xs">
                              {log.action}
                            </Badge>
                          </div>

                          <p className="text-sm text-gray-600 mb-2">{log.details}</p>

                          {/* Additional Metadata */}
                          {log.metadata && (
                            <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                              <strong>Metadata:</strong> {JSON.stringify(log.metadata, null, 2)}
                            </div>
                          )}

                          {/* Technical Info */}
                          <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                            <span>IP: {log.ipAddress}</span>
                            <span>ID: {log.id}</span>
                          </div>
                        </div>
                      </div>

                      {/* Severity Badge */}
                      <Badge className={getSeverityColor(log.severity)} variant="outline">
                        {log.severity.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

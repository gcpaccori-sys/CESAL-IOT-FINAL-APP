"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../hooks/use-auth"
import { useApi } from "@/hooks/use-api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import {
  Shield,
  Users,
  Eye,
  Download,
  Settings,
  BarChart3,
  MapPin,
  Bell,
  Layers,
  Grid3X3,
  Radio,
  FileText,
  Cpu,
  Link,
  TrendingUp,
  FileBarChart,
  GitCompare,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowLeft,
} from "lucide-react"

interface Permission {
  id: string
  name: string
  description: string
  category: string
  icon: any
}

interface Role {
  id: string
  name: string
  description: string
  permissions: string[]
  userCount: number
}

interface UserPermission {
  userId: string
  userName: string
  userRole: string
  permissions: string[]
  inheritedPermissions: string[]
  customPermissions: string[]
}

interface PermissionsManagementProps {
  onBackToDashboard?: () => void
}

export function PermissionsManagement({ onBackToDashboard }: PermissionsManagementProps) {
  const { user: currentUser, hasPermission } = useAuth()
  const { permissions: permissionsApi, users: usersApi } = useApi()
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [userPermissions, setUserPermissions] = useState<UserPermission[]>([])
  const [selectedRole, setSelectedRole] = useState<string>("admin")
  const [selectedUser, setSelectedUser] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null)

  useEffect(() => {
    loadSystemPermissions()
    loadUsers()
  }, [])

  const loadSystemPermissions = async () => {
    try {
      console.log("[v0] Loading system permissions from API...")
      const data = await permissionsApi.getSystemPermissions()
      console.log("[v0] System permissions loaded:", data)

      // Map API permissions to frontend format with icons
      const mappedPermissions: Permission[] = data.map((p: any) => ({
        id: p.nombre,
        name: p.nombre.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase()),
        description: p.descripcion,
        category: p.modulo,
        icon: getIconForPermission(p.nombre),
      }))

      setPermissions(mappedPermissions)
    } catch (err: any) {
      console.error("[v0] Error loading system permissions:", err)
      showAlert("error", "Error al cargar permisos del sistema")
    }
  }

  const loadUsers = async () => {
    try {
      console.log("[v0] Loading users for permissions management...")
      const usersData = await usersApi.getList()
      console.log("[v0] Users loaded:", usersData)

      // Load permissions for each user
      const userPermsPromises = usersData.map(async (user: any) => {
        try {
          const perms = await permissionsApi.getUserPermissions(user.id)
          return {
            userId: user.id.toString(),
            userName: user.nombre,
            userRole: user.nivel,
            permissions: perms.map((p: any) => p.permiso_nombre),
            inheritedPermissions: [], // Will be calculated based on role
            customPermissions: perms.map((p: any) => p.permiso_nombre),
          }
        } catch (err) {
          console.error(`[v0] Error loading permissions for user ${user.id}:`, err)
          return null
        }
      })

      const userPermsData = (await Promise.all(userPermsPromises)).filter(Boolean) as UserPermission[]
      setUserPermissions(userPermsData)

      // Calculate role statistics
      const roleStats = {
        admin: usersData.filter((u: any) => u.nivel === "admin").length,
        operador: usersData.filter((u: any) => u.nivel === "operador").length,
        visualizador: usersData.filter((u: any) => u.nivel === "visualizador").length,
      }

      // Load role permissions
      const rolesData: Role[] = [
        {
          id: "admin",
          name: "Administrador",
          description: "Acceso completo al sistema",
          permissions: [],
          userCount: roleStats.admin,
        },
        {
          id: "operador",
          name: "Operador",
          description: "Acceso a gestión y configuración",
          permissions: [],
          userCount: roleStats.operador,
        },
        {
          id: "visualizador",
          name: "Visualizador",
          description: "Solo visualización de datos",
          permissions: [],
          userCount: roleStats.visualizador,
        },
      ]

      // Load permissions for each role
      for (const role of rolesData) {
        try {
          const rolePerms = await permissionsApi.getRolePermissions(role.id)
          role.permissions = rolePerms.permissions || []
        } catch (err) {
          console.error(`[v0] Error loading permissions for role ${role.id}:`, err)
        }
      }

      setRoles(rolesData)
    } catch (err: any) {
      console.error("[v0] Error loading users:", err)
      showAlert("error", "Error al cargar usuarios")
    }
  }

  const getIconForPermission = (permissionName: string) => {
    const iconMap: Record<string, any> = {
      view_dashboard: BarChart3,
      view_map: MapPin,
      view_alerts: Bell,
      view_charts: TrendingUp,
      manage_zones: Layers,
      manage_parcels: Grid3X3,
      manage_stations: Radio,
      view_sensor_logs: FileText,
      manage_sensors: Cpu,
      manage_sensor_mapping: Link,
      view_sensor_comparison: GitCompare,
      export_data: Download,
      generate_reports: FileBarChart,
      manage_users: Users,
      manage_permissions: Shield,
      system_settings: Settings,
    }
    return iconMap[permissionName] || Shield
  }

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message })
    setTimeout(() => setAlert(null), 5000)
  }

  const handleRolePermissionChange = async (roleId: string, permissionId: string, enabled: boolean) => {
    setIsLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 500))

      setRoles((prev) =>
        prev.map((role) => {
          if (role.id === roleId) {
            const newPermissions = enabled
              ? [...role.permissions, permissionId]
              : role.permissions.filter((p) => p !== permissionId)
            return { ...role, permissions: newPermissions }
          }
          return role
        }),
      )

      // Actualizar permisos heredados de usuarios con este rol
      setUserPermissions((prev) =>
        prev.map((userPerm) => {
          if (userPerm.userRole === roleId) {
            const role = roles.find((r) => r.id === roleId)
            if (role) {
              const newInheritedPermissions = enabled
                ? [...userPerm.inheritedPermissions, permissionId]
                : userPerm.inheritedPermissions.filter((p) => p !== permissionId)

              const newTotalPermissions = [...new Set([...newInheritedPermissions, ...userPerm.customPermissions])]

              return {
                ...userPerm,
                inheritedPermissions: newInheritedPermissions,
                permissions: newTotalPermissions,
              }
            }
          }
          return userPerm
        }),
      )

      showAlert("success", `Permiso ${enabled ? "otorgado" : "revocado"} exitosamente`)
    } catch (error) {
      showAlert("error", "Error al actualizar permisos")
    } finally {
      setIsLoading(false)
    }
  }

  const handleUserPermissionChange = async (userId: string, permissionId: string, enabled: boolean) => {
    setIsLoading(true)
    try {
      console.log(`[v0] ${enabled ? "Granting" : "Revoking"} permission ${permissionId} for user ${userId}`)

      const userPerm = userPermissions.find((u) => u.userId === userId)
      if (!userPerm) return

      const newPermissions = enabled
        ? [...userPerm.permissions, permissionId]
        : userPerm.permissions.filter((p) => p !== permissionId)

      await permissionsApi.bulkUpdateUserPermissions(Number(userId), newPermissions, Number(currentUser?.id || 1))

      // Update local state
      setUserPermissions((prev) =>
        prev.map((userPerm) => {
          if (userPerm.userId === userId) {
            return {
              ...userPerm,
              permissions: newPermissions,
              customPermissions: newPermissions,
            }
          }
          return userPerm
        }),
      )

      showAlert("success", `Permiso ${enabled ? "otorgado" : "revocado"} exitosamente`)
    } catch (error) {
      console.error("[v0] Error updating user permission:", error)
      showAlert("error", "Error al actualizar permisos")
    } finally {
      setIsLoading(false)
    }
  }

  const getPermissionsByCategory = (categoryName: string) => {
    return permissions.filter((p) => p.category === categoryName)
  }

  const categories = [...new Set(permissions.map((p) => p.category))]

  const selectedRoleData = roles.find((r) => r.id === selectedRole)
  const selectedUserData = userPermissions.find((u) => u.userId === selectedUser)

  const stats = {
    totalPermissions: permissions.length,
    totalRoles: roles.length,
    totalUsers: userPermissions.length,
    customPermissions: userPermissions.reduce((acc, user) => acc + user.customPermissions.length, 0),
  }

  if (!hasPermission("manage_users")) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>No tienes permisos para gestionar permisos del sistema.</AlertDescription>
      </Alert>
    )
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

      {/* Alert */}
      {alert && (
        <Alert className={alert.type === "success" ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
          {alert.type === "success" ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
          <AlertDescription>{alert.message}</AlertDescription>
        </Alert>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-600" />
              Total Permisos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPermissions}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="w-4 h-4 text-green-600" />
              Roles Definidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.totalRoles}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Eye className="w-4 h-4 text-purple-600" />
              Usuarios Activos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.totalUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Settings className="w-4 h-4 text-orange-600" />
              Permisos Personalizados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.customPermissions}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs para gestión */}
      <Tabs defaultValue="roles" className="space-y-4">
        <TabsList>
          <TabsTrigger value="roles">Permisos por Rol</TabsTrigger>
          <TabsTrigger value="users">Permisos por Usuario</TabsTrigger>
        </TabsList>

        {/* Gestión por Roles */}
        <TabsContent value="roles" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Configuración de Permisos por Rol</CardTitle>
                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.id} value={role.id}>
                        {role.name} ({role.userCount} usuarios)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedRoleData && (
                <div className="text-sm text-gray-600">
                  {selectedRoleData.description} • {selectedRoleData.permissions.length} permisos activos
                </div>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {categories.map((category) => (
                  <div key={category} className="space-y-3">
                    <h3 className="font-medium text-gray-900 border-b pb-2">{category}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {getPermissionsByCategory(category).map((permission) => {
                        const isEnabled = selectedRoleData?.permissions.includes(permission.id) || false
                        const IconComponent = permission.icon

                        return (
                          <div key={permission.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <IconComponent className="w-4 h-4 text-gray-600" />
                              <div>
                                <div className="font-medium text-sm">{permission.name}</div>
                                <div className="text-xs text-gray-500">{permission.description}</div>
                              </div>
                            </div>
                            <Switch
                              checked={isEnabled}
                              onCheckedChange={(enabled) =>
                                handleRolePermissionChange(selectedRole, permission.id, enabled)
                              }
                              disabled={isLoading}
                            />
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Gestión por Usuario */}
        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Permisos Personalizados por Usuario</CardTitle>
                <Select value={selectedUser} onValueChange={setSelectedUser}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Seleccionar usuario" />
                  </SelectTrigger>
                  <SelectContent>
                    {userPermissions.map((user) => (
                      <SelectItem key={user.userId} value={user.userId}>
                        {user.userName} ({user.userRole})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedUserData && (
                <div className="flex items-center gap-4 text-sm">
                  <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                    Rol: {selectedUserData.userRole}
                  </Badge>
                  <span className="text-gray-600">
                    {selectedUserData.inheritedPermissions.length} permisos heredados
                  </span>
                  <span className="text-gray-600">
                    {selectedUserData.customPermissions.length} permisos personalizados
                  </span>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {selectedUserData ? (
                <div className="space-y-6">
                  {categories.map((category) => (
                    <div key={category} className="space-y-3">
                      <h3 className="font-medium text-gray-900 border-b pb-2">{category}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {getPermissionsByCategory(category).map((permission) => {
                          const isInherited = selectedUserData.inheritedPermissions.includes(permission.id)
                          const isCustom = selectedUserData.customPermissions.includes(permission.id)
                          const isEnabled = selectedUserData.permissions.includes(permission.id)
                          const IconComponent = permission.icon

                          return (
                            <div
                              key={permission.id}
                              className="flex items-center justify-between p-3 border rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                <IconComponent className="w-4 h-4 text-gray-600" />
                                <div>
                                  <div className="font-medium text-sm flex items-center gap-2">
                                    {permission.name}
                                    {isInherited && (
                                      <Badge variant="outline" className="text-xs">
                                        Heredado
                                      </Badge>
                                    )}
                                    {isCustom && (
                                      <Badge className="text-xs bg-orange-100 text-orange-800 hover:bg-orange-100">
                                        Personalizado
                                      </Badge>
                                    )}
                                  </div>
                                  <div className="text-xs text-gray-500">{permission.description}</div>
                                </div>
                              </div>
                              <Switch
                                checked={isEnabled}
                                onCheckedChange={(enabled) =>
                                  handleUserPermissionChange(selectedUser, permission.id, enabled)
                                }
                                disabled={isLoading || isInherited}
                              />
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Selecciona un usuario para gestionar sus permisos personalizados
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

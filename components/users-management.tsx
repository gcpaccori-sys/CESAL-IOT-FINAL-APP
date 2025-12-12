"use client"

import { DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { DropdownMenuLabel } from "@/components/ui/dropdown-menu"
import type React from "react"
import { useState, useEffect } from "react"
import { useAuth } from "../hooks/use-auth"
import { useApi } from "@/hooks/use-api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Users,
  UserPlus,
  Edit,
  Trash2,
  Shield,
  Eye,
  Search,
  Filter,
  MoreHorizontal,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Phone,
  Mail,
  MapPin,
  Lock,
  ArrowLeft,
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface User {
  id: string
  nombre: string
  email: string
  telefono: string
  nivel: "admin" | "operador" | "visualizador"
  estado: "activo" | "inactivo"
  departamento: string
  fechaCreacion: string
  ultimoAcceso: string
  permisos?: string[]
}

interface SystemPermission {
  id: number
  nombre: string
  descripcion: string
  modulo: string
  accion: string
}

interface UserPermission {
  id: number
  usuario_id: number
  permiso_nombre: string
  otorgado_por: number
  fecha_otorgado: string
}

interface UsersManagementProps {
  onBackToDashboard?: () => void
}

export function UsersManagement({ onBackToDashboard }: UsersManagementProps) {
  const { user: currentUser, hasPermission } = useAuth()
  const { users: usersApi, permissions: permissionsApi, isLoading, error } = useApi()
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRole, setFilterRole] = useState("todos")
  const [filterStatus, setFilterStatus] = useState("todos")
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null)

  const [showPermissionsModal, setShowPermissionsModal] = useState(false)
  const [systemPermissions, setSystemPermissions] = useState<SystemPermission[]>([])
  const [userPermissions, setUserPermissions] = useState<string[]>([])
  const [loadingPermissions, setLoadingPermissions] = useState(false)

  // Load users on component mount
  useEffect(() => {
    loadUsers()
    loadSystemPermissions()
  }, [])

  const loadUsers = async () => {
    try {
      console.log("[v0] Loading users from API...")
      const data = await usersApi.getList()
      console.log("[v0] Users loaded:", data)
      setUsers(data)
      setFilteredUsers(data)
    } catch (err: any) {
      console.error("[v0] Error loading users:", err)
      showAlert("error", err.message || "Error al cargar usuarios")
    }
  }

  const loadSystemPermissions = async () => {
    try {
      console.log("[v0] Loading system permissions from API...")
      const data = await permissionsApi.getSystemPermissions()
      console.log("[v0] System permissions loaded:", data)
      setSystemPermissions(data)
    } catch (err: any) {
      console.error("[v0] Error loading system permissions:", err)
    }
  }

  const loadUserPermissions = async (userId: number) => {
    setLoadingPermissions(true)
    try {
      console.log(`[v0] Loading permissions for user ${userId}...`)
      const data = await permissionsApi.getUserPermissions(userId)
      console.log("[v0] User permissions loaded:", data)
      const permissionNames = data.map((p: UserPermission) => p.permiso_nombre)
      setUserPermissions(permissionNames)
    } catch (err: any) {
      console.error("[v0] Error loading user permissions:", err)
      showAlert("error", "Error al cargar permisos del usuario")
    } finally {
      setLoadingPermissions(false)
    }
  }

  const handleSavePermissions = async () => {
    if (!selectedUser || !currentUser) return

    setLoadingPermissions(true)
    try {
      console.log(`[v0] Saving permissions for user ${selectedUser.id}:`, userPermissions)
      await permissionsApi.bulkUpdateUserPermissions(Number(selectedUser.id), userPermissions, Number(currentUser.id))
      showAlert("success", "Permisos actualizados exitosamente")
      setShowPermissionsModal(false)
      loadUsers()
    } catch (err: any) {
      console.error("[v0] Error saving permissions:", err)
      showAlert("error", err.message || "Error al actualizar permisos")
    } finally {
      setLoadingPermissions(false)
    }
  }

  const togglePermission = (permissionName: string) => {
    setUserPermissions((prev) =>
      prev.includes(permissionName) ? prev.filter((p) => p !== permissionName) : [...prev, permissionName],
    )
  }

  // Filtrar usuarios
  useEffect(() => {
    let filtered = users

    if (searchTerm) {
      filtered = filtered.filter(
        (user) =>
          user.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.departamento.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (filterRole !== "todos") {
      filtered = filtered.filter((user) => user.nivel === filterRole)
    }

    if (filterStatus !== "todos") {
      filtered = filtered.filter((user) => user.estado === filterStatus)
    }

    setFilteredUsers(filtered)
  }, [users, searchTerm, filterRole, filterStatus])

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message })
    setTimeout(() => setAlert(null), 5000)
  }

  const handleCreateUser = async (userData: Partial<User>) => {
    try {
      console.log("[v0] Creating user:", userData)
      await usersApi.create(userData)
      setShowCreateModal(false)
      showAlert("success", "Usuario creado exitosamente")
      loadUsers()
    } catch (err: any) {
      console.error("[v0] Error creating user:", err)
      showAlert("error", err.message || "Error al crear usuario")
    }
  }

  const handleEditUser = async (userData: Partial<User> & { id: string }) => {
    if (!selectedUser) return

    try {
      console.log(`[v0] Updating user ${selectedUser.id}:`, userData)
      await usersApi.update(Number(selectedUser.id), userData)
      setShowEditModal(false)
      setSelectedUser(null)
      showAlert("success", "Usuario actualizado exitosamente")
      loadUsers()
    } catch (err: any) {
      console.error("[v0] Error updating user:", err)
      showAlert("error", err.message || "Error al actualizar usuario")
    }
  }

  const handleToggleStatus = async (userId: string) => {
    const user = users.find((u) => u.id === userId)
    if (!user) return

    // Validar que no se desactive el último admin
    if (user.nivel === "admin" && user.estado === "activo") {
      const activeAdmins = users.filter((u) => u.nivel === "admin" && u.estado === "activo")
      if (activeAdmins.length === 1) {
        showAlert("error", "No se puede desactivar el último administrador")
        return
      }
    }

    try {
      const newStatus = user.estado === "activo" ? "inactivo" : "activo"
      console.log(`[v0] Toggling user ${userId} status to ${newStatus}`)
      await usersApi.toggleStatus(Number(userId), newStatus)
      showAlert("success", `Usuario ${user.estado === "activo" ? "desactivado" : "activado"} exitosamente`)
      loadUsers()
    } catch (err: any) {
      console.error("[v0] Error toggling user status:", err)
      showAlert("error", err.message || "Error al cambiar estado del usuario")
    }
  }

  const handleDeleteUser = async (userId: string) => {
    const user = users.find((u) => u.id === userId)
    if (!user) return

    // Validar que no se elimine el último admin
    if (user.nivel === "admin") {
      const activeAdmins = users.filter((u) => u.nivel === "admin" && u.id !== userId)
      if (activeAdmins.length === 0) {
        showAlert("error", "No se puede eliminar el último administrador")
        return
      }
    }

    if (!confirm(`¿Estás seguro de eliminar al usuario ${user.nombre}?`)) return

    try {
      console.log(`[v0] Deleting user ${userId}`)
      await usersApi.delete(Number(userId))
      showAlert("success", "Usuario eliminado exitosamente")
      loadUsers()
    } catch (err: any) {
      console.error("[v0] Error deleting user:", err)
      showAlert("error", err.message || "Error al eliminar usuario")
    }
  }

  const handleManagePermissions = async (user: User) => {
    setSelectedUser(user)
    await loadUserPermissions(Number(user.id))
    setShowPermissionsModal(true)
  }

  const getRoleBadgeColor = (nivel: string) => {
    switch (nivel) {
      case "admin":
        return "bg-red-100 text-red-800 hover:bg-red-100"
      case "operador":
        return "bg-blue-100 text-blue-800 hover:bg-blue-100"
      case "visualizador":
        return "bg-green-100 text-green-800 hover:bg-green-100"
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-100"
    }
  }

  const getStatusBadgeColor = (estado: string) => {
    return estado === "activo"
      ? "bg-green-100 text-green-800 hover:bg-green-100"
      : "bg-gray-100 text-gray-800 hover:bg-gray-100"
  }

  const stats = {
    total: users.length,
    activos: users.filter((u) => u.estado === "activo").length,
    admins: users.filter((u) => u.nivel === "admin").length,
    operadores: users.filter((u) => u.nivel === "operador").length,
    visualizadores: users.filter((u) => u.nivel === "visualizador").length,
  }

  if (!hasPermission("manage_users")) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>No tienes permisos para gestionar usuarios.</AlertDescription>
      </Alert>
    )
  }

  const groupedPermissions = systemPermissions.reduce(
    (acc, permission) => {
      if (!acc[permission.modulo]) {
        acc[permission.modulo] = []
      }
      acc[permission.modulo].push(permission)
      return acc
    },
    {} as Record<string, SystemPermission[]>,
  )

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
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              Total Usuarios
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Activos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.activos}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Shield className="w-4 h-4 text-red-600" />
              Administradores
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.admins}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Edit className="w-4 h-4 text-blue-600" />
              Operadores
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.operadores}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Eye className="w-4 h-4 text-green-600" />
              Visualizadores
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.visualizadores}</div>
          </CardContent>
        </Card>
      </div>

      {/* Controles */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Gestión de Usuarios</CardTitle>
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Nuevo Usuario
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Crear Nuevo Usuario</DialogTitle>
                </DialogHeader>
                <UserForm onSubmit={handleCreateUser} isLoading={isLoading} />
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filtros */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Buscar por nombre, email o departamento..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterRole} onValueChange={setFilterRole}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los roles</SelectItem>
                <SelectItem value="admin">Administradores</SelectItem>
                <SelectItem value="operador">Operadores</SelectItem>
                <SelectItem value="visualizador">Visualizadores</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="activo">Activos</SelectItem>
                <SelectItem value="inactivo">Inactivos</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tabla */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuario</TableHead>
                  <TableHead>Contacto</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Último Acceso</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{user.nombre}</div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {user.departamento}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-sm flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {user.email}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {user.telefono}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getRoleBadgeColor(user.nivel)}>
                        {user.nivel.charAt(0).toUpperCase() + user.nivel.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusBadgeColor(user.estado)}>
                          {user.estado.charAt(0).toUpperCase() + user.estado.slice(1)}
                        </Badge>
                        <Switch
                          checked={user.estado === "activo"}
                          onCheckedChange={() => handleToggleStatus(user.id)}
                          disabled={isLoading}
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{user.ultimoAcceso}</div>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedUser(user)
                              setShowEditModal(true)
                            }}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          {hasPermission("manage_permissions") && (
                            <DropdownMenuItem onClick={() => handleManagePermissions(user)}>
                              <Lock className="w-4 h-4 mr-2" />
                              Permisos
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeleteUser(user.id)}
                            className="text-red-600"
                            disabled={user.nivel === "admin" && stats.admins === 1}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-8 text-gray-500">No se encontraron usuarios con los filtros aplicados.</div>
          )}
        </CardContent>
      </Card>

      {/* Modal de Edición */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Usuario</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <UserForm initialData={selectedUser} onSubmit={handleEditUser} isLoading={isLoading} isEdit={true} />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showPermissionsModal} onOpenChange={setShowPermissionsModal}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Gestionar Permisos - {selectedUser?.nombre}</DialogTitle>
          </DialogHeader>

          {loadingPermissions ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-gray-500">Cargando permisos...</div>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedPermissions).map(([module, permissions]) => (
                <div key={module} className="space-y-3">
                  <h3 className="font-semibold text-sm uppercase text-gray-700 border-b pb-2">{module}</h3>
                  <div className="grid grid-cols-1 gap-3">
                    {permissions.map((permission) => (
                      <div key={permission.id} className="flex items-start space-x-3">
                        <Checkbox
                          id={`permission-${permission.id}`}
                          checked={userPermissions.includes(permission.nombre)}
                          onCheckedChange={() => togglePermission(permission.nombre)}
                        />
                        <div className="flex-1">
                          <Label htmlFor={`permission-${permission.id}`} className="text-sm font-medium cursor-pointer">
                            {permission.nombre}
                          </Label>
                          <p className="text-xs text-gray-500">{permission.descripcion}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="flex gap-2 pt-4 border-t">
                <Button onClick={handleSavePermissions} disabled={loadingPermissions} className="flex-1">
                  {loadingPermissions ? "Guardando..." : "Guardar Permisos"}
                </Button>
                <Button variant="outline" onClick={() => setShowPermissionsModal(false)} disabled={loadingPermissions}>
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Componente del formulario de usuario
function UserForm({
  initialData,
  onSubmit,
  isLoading,
  isEdit = false,
}: {
  initialData?: User
  onSubmit: (data: Partial<User>) => void
  isLoading: boolean
  isEdit?: boolean
}) {
  const [formData, setFormData] = useState({
    nombre: initialData?.nombre || "",
    email: initialData?.email || "",
    telefono: initialData?.telefono || "",
    nivel: initialData?.nivel || "visualizador",
    departamento: initialData?.departamento || "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="nombre">Nombre Completo</Label>
        <Input
          id="nombre"
          value={formData.nombre}
          onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="telefono">Teléfono</Label>
        <Input
          id="telefono"
          value={formData.telefono}
          onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
          placeholder="+51 987 654 321"
        />
      </div>

      <div>
        <Label htmlFor="departamento">Departamento</Label>
        <Input
          id="departamento"
          value={formData.departamento}
          onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="nivel">Rol</Label>
        <Select value={formData.nivel} onValueChange={(value) => setFormData({ ...formData, nivel: value as any })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="visualizador">Visualizador</SelectItem>
            <SelectItem value="operador">Operador</SelectItem>
            <SelectItem value="admin">Administrador</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={isLoading} className="flex-1">
          {isLoading ? "Guardando..." : isEdit ? "Actualizar" : "Crear Usuario"}
        </Button>
      </div>
    </form>
  )
}

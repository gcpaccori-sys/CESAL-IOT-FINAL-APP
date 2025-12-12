"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useApi } from "@/hooks/use-api"
import { UserPlus, Edit, Trash2, Search, Mail, Phone, Building, Calendar } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

interface User {
  id: number
  nombre: string
  email: string
  nivel: "admin" | "operador" | "visualizador"
  estado: "activo" | "inactivo"
  avatar?: string
  telefono?: string
  departamento?: string
  fecha_creacion: string
  ultimo_acceso?: string
}

const NIVEL_LABELS = {
  admin: "Administrador",
  operador: "Operador",
  visualizador: "Visualizador",
}

const NIVEL_COLORS = {
  admin: "bg-red-100 text-red-800",
  operador: "bg-blue-100 text-blue-800",
  visualizador: "bg-green-100 text-green-800",
}

export function UserManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    password: "",
    nivel: "visualizador" as "admin" | "operador" | "visualizador",
    estado: "activo" as "activo" | "inactivo",
    telefono: "",
    departamento: "",
  })

  const { users: usersApi } = useApi()

  const loadUsers = async () => {
    try {
      setIsLoading(true)
      const data = await usersApi.getList()
      console.log("[v0] Loaded users:", data)
      setUsers(data || [])
      setFilteredUsers(data || [])
    } catch (error) {
      console.error("[v0] Error loading users:", error)
      setUsers([])
      setFilteredUsers([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const filtered = users.filter(
        (user) =>
          user.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (user.departamento && user.departamento.toLowerCase().includes(searchTerm.toLowerCase())),
      )
      setFilteredUsers(filtered)
    } else {
      setFilteredUsers(users)
    }
  }, [searchTerm, users])

  const handleOpenDialog = (user?: User) => {
    if (user) {
      setEditingUser(user)
      setFormData({
        nombre: user.nombre,
        email: user.email,
        password: "",
        nivel: user.nivel,
        estado: user.estado,
        telefono: user.telefono || "",
        departamento: user.departamento || "",
      })
    } else {
      setEditingUser(null)
      setFormData({
        nombre: "",
        email: "",
        password: "",
        nivel: "visualizador",
        estado: "activo",
        telefono: "",
        departamento: "",
      })
    }
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setEditingUser(null)
    setFormData({
      nombre: "",
      email: "",
      password: "",
      nivel: "visualizador",
      estado: "activo",
      telefono: "",
      departamento: "",
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingUser) {
        // Update user
        const updateData: any = {
          nombre: formData.nombre,
          email: formData.email,
          nivel: formData.nivel,
          estado: formData.estado,
          telefono: formData.telefono,
          departamento: formData.departamento,
        }
        if (formData.password) {
          updateData.password = formData.password
        }
        await usersApi.update(editingUser.id, updateData)
        console.log("[v0] User updated successfully")
      } else {
        // Create user
        await usersApi.create(formData)
        console.log("[v0] User created successfully")
      }
      handleCloseDialog()
      loadUsers()
    } catch (error) {
      console.error("[v0] Error saving user:", error)
      alert("Error al guardar el usuario. Por favor, intenta de nuevo.")
    }
  }

  const handleDelete = async (userId: number) => {
    if (!confirm("¿Estás seguro de que deseas eliminar este usuario?")) {
      return
    }
    try {
      await usersApi.delete(userId)
      console.log("[v0] User deleted successfully")
      loadUsers()
    } catch (error) {
      console.error("[v0] Error deleting user:", error)
      alert("Error al eliminar el usuario. Por favor, intenta de nuevo.")
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Gestión de Usuarios</CardTitle>
              <CardDescription>Administra los usuarios del sistema y sus roles</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => handleOpenDialog()}>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Nuevo Usuario
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <form onSubmit={handleSubmit}>
                  <DialogHeader>
                    <DialogTitle>{editingUser ? "Editar Usuario" : "Crear Nuevo Usuario"}</DialogTitle>
                    <DialogDescription>
                      {editingUser
                        ? "Modifica la información del usuario"
                        : "Completa los datos para crear un nuevo usuario"}
                    </DialogDescription>
                  </DialogHeader>

                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="nombre">Nombre completo *</Label>
                        <Input
                          id="nombre"
                          value={formData.nombre}
                          onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="password">
                          Contraseña {editingUser ? "(dejar vacío para no cambiar)" : "*"}
                        </Label>
                        <Input
                          id="password"
                          type="password"
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          required={!editingUser}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="telefono">Teléfono</Label>
                        <Input
                          id="telefono"
                          value={formData.telefono}
                          onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="nivel">Nivel de acceso *</Label>
                        <Select
                          value={formData.nivel}
                          onValueChange={(value: any) => setFormData({ ...formData, nivel: value })}
                        >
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
                      <div className="space-y-2">
                        <Label htmlFor="estado">Estado *</Label>
                        <Select
                          value={formData.estado}
                          onValueChange={(value: any) => setFormData({ ...formData, estado: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="activo">Activo</SelectItem>
                            <SelectItem value="inactivo">Inactivo</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="departamento">Departamento</Label>
                      <Input
                        id="departamento"
                        value={formData.departamento}
                        onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
                      />
                    </div>
                  </div>

                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={handleCloseDialog}>
                      Cancelar
                    </Button>
                    <Button type="submit">{editingUser ? "Guardar Cambios" : "Crear Usuario"}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar por nombre, email o departamento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin h-8 w-8 rounded-full border-b-2 border-blue-600" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No se encontraron usuarios</p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuario</TableHead>
                    <TableHead>Contacto</TableHead>
                    <TableHead>Nivel</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Departamento</TableHead>
                    <TableHead>Fecha Creación</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-semibold text-blue-700">
                            {user.avatar || user.nombre.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium">{user.nombre}</div>
                            <div className="text-sm text-gray-500 flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {user.telefono && (
                          <div className="text-sm flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {user.telefono}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={NIVEL_COLORS[user.nivel]}>{NIVEL_LABELS[user.nivel]}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.estado === "activo" ? "default" : "secondary"}>
                          {user.estado === "activo" ? "Activo" : "Inactivo"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.departamento && (
                          <div className="text-sm flex items-center gap-1">
                            <Building className="w-3 h-3" />
                            {user.departamento}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(user.fecha_creacion), "dd/MM/yyyy", { locale: es })}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleOpenDialog(user)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDelete(user.id)}>
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

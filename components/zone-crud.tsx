"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
  Leaf,
  Ruler,
  Save,
  X,
  AlertTriangle,
  CheckCircle,
  Users,
  Radio,
} from "lucide-react"

interface Zone {
  id: string
  name: string
  description: string
  crop: string
  area: number
  altitude: number
  location: string
  coordinates: { lat: number; lng: number }[]
  status: "active" | "maintenance" | "inactive"
  color: string
  createdAt: string
  updatedAt: string
  stationCount: number
}

interface Station {
  id: string
  name: string
  zoneId: string
  coordinates: { lat: number; lng: number }
  status: "online" | "offline" | "warning"
  batteryLevel: number
  signalStrength: number
  lastUpdate: string
  sensorTypes: string[]
}

interface User {
  id: string
  name: string
  email: string
  role: "admin" | "gestor" | "viewer"
  status: "active" | "inactive"
  createdAt: string
  lastLogin: string
}

// Datos simulados
const MOCK_ZONES: Zone[] = [
  {
    id: "zone_1",
    name: "Parcela Norte - Maíz",
    description: "Zona principal de cultivo de maíz con sistema de riego tecnificado",
    crop: "Maíz",
    area: 25000,
    altitude: 3200,
    location: "Sector A, Comunidad Ñawpariy, Apurímac",
    coordinates: [
      { lat: -13.634, lng: -72.8814 },
      { lat: -13.635, lng: -72.88 },
      { lat: -13.636, lng: -72.8795 },
      { lat: -13.637, lng: -72.881 },
    ],
    status: "active",
    color: "#10B981",
    createdAt: "2024-01-15",
    updatedAt: "2024-12-17",
    stationCount: 2,
  },
  {
    id: "zone_2",
    name: "Parcela Sur - Quinua",
    description: "Cultivo orgánico de quinua certificada",
    crop: "Quinua",
    area: 18000,
    altitude: 3350,
    location: "Sector B, Comunidad Ñawpariy, Apurímac",
    coordinates: [
      { lat: -13.644, lng: -72.8714 },
      { lat: -13.643, lng: -72.87 },
      { lat: -13.645, lng: -72.8695 },
      { lat: -13.646, lng: -72.871 },
    ],
    status: "active",
    color: "#F59E0B",
    createdAt: "2024-02-20",
    updatedAt: "2024-12-16",
    stationCount: 1,
  },
]

const MOCK_STATIONS: Station[] = [
  {
    id: "station_1",
    name: "Estación Norte-01",
    zoneId: "zone_1",
    coordinates: { lat: -13.635, lng: -72.8807 },
    status: "online",
    batteryLevel: 85,
    signalStrength: 92,
    lastUpdate: "2024-12-17 14:30:25",
    sensorTypes: ["Temperatura", "Humedad", "Viento", "Radiación", "Suelo"],
  },
  {
    id: "station_2",
    name: "Estación Sur-01",
    zoneId: "zone_2",
    coordinates: { lat: -13.644, lng: -72.8702 },
    status: "warning",
    batteryLevel: 25,
    signalStrength: 68,
    lastUpdate: "2024-12-17 14:25:10",
    sensorTypes: ["Temperatura", "Humedad", "Suelo"],
  },
]

const MOCK_USERS: User[] = [
  {
    id: "user_1",
    name: "Dr. Carlos Mendoza",
    email: "carlos.mendoza@cesal.org",
    role: "admin",
    status: "active",
    createdAt: "2024-01-01",
    lastLogin: "2024-12-17 14:30:00",
  },
  {
    id: "user_2",
    name: "Ing. María Torres",
    email: "maria.torres@cesal.org",
    role: "gestor",
    status: "active",
    createdAt: "2024-01-15",
    lastLogin: "2024-12-17 13:45:00",
  },
  {
    id: "user_3",
    name: "Juan Pérez",
    email: "juan.perez@cesal.org",
    role: "viewer",
    status: "active",
    createdAt: "2024-02-01",
    lastLogin: "2024-12-16 16:20:00",
  },
]

export function ZoneCRUD() {
  // Estados para zonas
  const [zones, setZones] = useState<Zone[]>(MOCK_ZONES)
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null)
  const [isZoneDialogOpen, setIsZoneDialogOpen] = useState(false)
  const [isEditingZone, setIsEditingZone] = useState(false)
  const [zoneForm, setZoneForm] = useState<Partial<Zone>>({})

  // Estados para estaciones
  const [stations, setStations] = useState<Station[]>(MOCK_STATIONS)
  const [selectedStation, setSelectedStation] = useState<Station | null>(null)
  const [isStationDialogOpen, setIsStationDialogOpen] = useState(false)
  const [isEditingStation, setIsEditingStation] = useState(false)
  const [stationForm, setStationForm] = useState<Partial<Station>>({})

  // Estados para usuarios
  const [users, setUsers] = useState<User[]>(MOCK_USERS)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false)
  const [isEditingUser, setIsEditingUser] = useState(false)
  const [userForm, setUserForm] = useState<Partial<User>>({})

  const [activeTab, setActiveTab] = useState("zones")
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null)

  // Funciones para mostrar alertas
  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message })
    setTimeout(() => setAlert(null), 3000)
  }

  // CRUD para Zonas
  const handleCreateZone = () => {
    setZoneForm({
      name: "",
      description: "",
      crop: "",
      area: 0,
      altitude: 3200,
      location: "",
      coordinates: [],
      status: "active",
      color: "#10B981",
    })
    setIsEditingZone(false)
    setIsZoneDialogOpen(true)
  }

  const handleEditZone = (zone: Zone) => {
    setZoneForm(zone)
    setSelectedZone(zone)
    setIsEditingZone(true)
    setIsZoneDialogOpen(true)
  }

  const calculateArea = (coordinates: { lat: number; lng: number }[]) => {
    if (coordinates.length < 3) return 0
    // Cálculo simplificado del área usando coordenadas GPS
    let area = 0
    for (let i = 0; i < coordinates.length; i++) {
      const j = (i + 1) % coordinates.length
      area += (coordinates[j].lng - coordinates[i].lng) * (coordinates[j].lat + coordinates[i].lat)
    }
    return (Math.abs(area) * 111000 * 111000) / 2 // Conversión aproximada a m²
  }

  const handleSaveZone = () => {
    if (!zoneForm.name || !zoneForm.crop || !zoneForm.location) {
      showAlert("error", "Por favor completa todos los campos requeridos")
      return
    }

    if (!zoneForm.coordinates || zoneForm.coordinates.length < 3) {
      showAlert("error", "Necesitas al menos 3 coordenadas para crear una zona")
      return
    }

    const calculatedArea = calculateArea(zoneForm.coordinates)

    if (isEditingZone && selectedZone) {
      // Actualizar zona existente
      const updatedZone = {
        ...selectedZone,
        ...zoneForm,
        area: calculatedArea,
        updatedAt: new Date().toISOString().split("T")[0],
      } as Zone

      setZones(zones.map((z) => (z.id === selectedZone.id ? updatedZone : z)))
      showAlert("success", "Zona actualizada correctamente")
    } else {
      // Crear nueva zona
      const newZone: Zone = {
        id: `zone_${Date.now()}`,
        ...zoneForm,
        area: calculatedArea,
        createdAt: new Date().toISOString().split("T")[0],
        updatedAt: new Date().toISOString().split("T")[0],
        stationCount: 0,
      } as Zone

      setZones([...zones, newZone])
      showAlert("success", "Zona creada correctamente")
    }

    setIsZoneDialogOpen(false)
    setZoneForm({})
    setSelectedZone(null)
  }

  const handleDeleteZone = (zoneId: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta zona?")) {
      setZones(zones.filter((z) => z.id !== zoneId))
      // También eliminar estaciones asociadas
      setStations(stations.filter((s) => s.zoneId !== zoneId))
      showAlert("success", "Zona eliminada correctamente")
    }
  }

  // CRUD para Estaciones
  const handleCreateStation = () => {
    setStationForm({
      name: "",
      zoneId: "",
      coordinates: { lat: -13.635, lng: -72.881 },
      status: "online",
      batteryLevel: 100,
      signalStrength: 100,
      sensorTypes: [],
    })
    setIsEditingStation(false)
    setIsStationDialogOpen(true)
  }

  const handleEditStation = (station: Station) => {
    setStationForm(station)
    setSelectedStation(station)
    setIsEditingStation(true)
    setIsStationDialogOpen(true)
  }

  const handleSaveStation = () => {
    if (!stationForm.name || !stationForm.zoneId) {
      showAlert("error", "Por favor completa todos los campos requeridos")
      return
    }

    if (isEditingStation && selectedStation) {
      // Actualizar estación existente
      const updatedStation = {
        ...selectedStation,
        ...stationForm,
      } as Station

      setStations(stations.map((s) => (s.id === selectedStation.id ? updatedStation : s)))
      showAlert("success", "Estación actualizada correctamente")
    } else {
      // Crear nueva estación
      const newStation: Station = {
        id: `station_${Date.now()}`,
        ...stationForm,
        lastUpdate: new Date().toISOString().replace("T", " ").substring(0, 19),
      } as Station

      setStations([...stations, newStation])

      // Actualizar contador de estaciones en la zona
      setZones(zones.map((z) => (z.id === newStation.zoneId ? { ...z, stationCount: z.stationCount + 1 } : z)))

      showAlert("success", "Estación creada correctamente")
    }

    setIsStationDialogOpen(false)
    setStationForm({})
    setSelectedStation(null)
  }

  const handleDeleteStation = (stationId: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta estación?")) {
      const station = stations.find((s) => s.id === stationId)
      setStations(stations.filter((s) => s.id !== stationId))

      // Actualizar contador de estaciones en la zona
      if (station) {
        setZones(
          zones.map((z) => (z.id === station.zoneId ? { ...z, stationCount: Math.max(0, z.stationCount - 1) } : z)),
        )
      }

      showAlert("success", "Estación eliminada correctamente")
    }
  }

  // CRUD para Usuarios
  const handleCreateUser = () => {
    setUserForm({
      name: "",
      email: "",
      role: "viewer",
      status: "active",
    })
    setIsEditingUser(false)
    setIsUserDialogOpen(true)
  }

  const handleEditUser = (user: User) => {
    setUserForm(user)
    setSelectedUser(user)
    setIsEditingUser(true)
    setIsUserDialogOpen(true)
  }

  const handleSaveUser = () => {
    if (!userForm.name || !userForm.email) {
      showAlert("error", "Por favor completa todos los campos requeridos")
      return
    }

    if (isEditingUser && selectedUser) {
      // Actualizar usuario existente
      const updatedUser = {
        ...selectedUser,
        ...userForm,
      } as User

      setUsers(users.map((u) => (u.id === selectedUser.id ? updatedUser : u)))
      showAlert("success", "Usuario actualizado correctamente")
    } else {
      // Crear nuevo usuario
      const newUser: User = {
        id: `user_${Date.now()}`,
        ...userForm,
        createdAt: new Date().toISOString().split("T")[0],
        lastLogin: "Nunca",
      } as User

      setUsers([...users, newUser])
      showAlert("success", "Usuario creado correctamente")
    }

    setIsUserDialogOpen(false)
    setUserForm({})
    setSelectedUser(null)
  }

  const handleDeleteUser = (userId: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar este usuario?")) {
      setUsers(users.filter((u) => u.id !== userId))
      showAlert("success", "Usuario eliminado correctamente")
    }
  }

  const getStatusBadge = (status: string, type: "zone" | "station" | "user") => {
    const colors = {
      zone: {
        active: "bg-green-100 text-green-800",
        maintenance: "bg-yellow-100 text-yellow-800",
        inactive: "bg-red-100 text-red-800",
      },
      station: {
        online: "bg-green-100 text-green-800",
        warning: "bg-yellow-100 text-yellow-800",
        offline: "bg-red-100 text-red-800",
      },
      user: {
        active: "bg-green-100 text-green-800",
        inactive: "bg-red-100 text-red-800",
      },
    }

    const labels = {
      zone: {
        active: "Activa",
        maintenance: "Mantenimiento",
        inactive: "Inactiva",
      },
      station: {
        online: "En Línea",
        warning: "Alerta",
        offline: "Desconectada",
      },
      user: {
        active: "Activo",
        inactive: "Inactivo",
      },
    }

    return (
      <Badge
        className={`${colors[type][status as keyof (typeof colors)[typeof type]]} hover:${colors[type][status as keyof (typeof colors)[typeof type]]}`}
      >
        {labels[type][status as keyof (typeof labels)[typeof type]]}
      </Badge>
    )
  }

  const getRoleBadge = (role: string) => {
    const colors = {
      admin: "bg-red-100 text-red-800",
      gestor: "bg-blue-100 text-blue-800",
      viewer: "bg-gray-100 text-gray-800",
    }

    const labels = {
      admin: "Administrador",
      gestor: "Gestor",
      viewer: "Visualizador",
    }

    return (
      <Badge className={`${colors[role as keyof typeof colors]} hover:${colors[role as keyof typeof colors]}`}>
        {labels[role as keyof typeof labels]}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestión del Sistema</h2>
          <p className="text-gray-600">Administra zonas, estaciones y usuarios</p>
        </div>
      </div>

      {/* Alertas */}
      {alert && (
        <Alert className={alert.type === "success" ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
          {alert.type === "success" ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
          <AlertDescription className={alert.type === "success" ? "text-green-800" : "text-red-800"}>
            {alert.message}
          </AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="zones">Zonas ({zones.length})</TabsTrigger>
          <TabsTrigger value="stations">Estaciones ({stations.length})</TabsTrigger>
          <TabsTrigger value="users">Usuarios ({users.length})</TabsTrigger>
        </TabsList>

        {/* Tab de Zonas */}
        <TabsContent value="zones" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Gestión de Zonas</h3>
            <Button onClick={handleCreateZone}>
              <Plus className="w-4 h-4 mr-2" />
              Nueva Zona
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Zona</TableHead>
                    <TableHead>Cultivo</TableHead>
                    <TableHead>Área</TableHead>
                    <TableHead>Estaciones</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Actualizada</TableHead>
                    <TableHead className="w-[100px]">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {zones.map((zone) => (
                    <TableRow key={zone.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: zone.color }}></div>
                          <div>
                            <div className="font-medium">{zone.name}</div>
                            <div className="text-sm text-gray-600 truncate max-w-[200px]">{zone.location}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Leaf className="w-4 h-4 text-green-600" />
                          {zone.crop}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Ruler className="w-4 h-4 text-blue-600" />
                          {(zone.area / 10000).toFixed(1)} ha
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Radio className="w-4 h-4 text-purple-600" />
                          {zone.stationCount}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(zone.status, "zone")}</TableCell>
                      <TableCell className="text-sm text-gray-600">{zone.updatedAt}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleEditZone(zone)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDeleteZone(zone.id)} className="text-red-600">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab de Estaciones */}
        <TabsContent value="stations" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Gestión de Estaciones</h3>
            <Button onClick={handleCreateStation}>
              <Plus className="w-4 h-4 mr-2" />
              Nueva Estación
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Estación</TableHead>
                    <TableHead>Zona</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Batería</TableHead>
                    <TableHead>Señal</TableHead>
                    <TableHead>Última Actualización</TableHead>
                    <TableHead className="w-[100px]">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stations.map((station) => {
                    const zone = zones.find((z) => z.id === station.zoneId)
                    return (
                      <TableRow key={station.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Radio className="w-4 h-4 text-blue-600" />
                            <div>
                              <div className="font-medium">{station.name}</div>
                              <div className="text-sm text-gray-600">
                                {station.coordinates.lat.toFixed(4)}°, {station.coordinates.lng.toFixed(4)}°
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: zone?.color || "#gray" }}
                            ></div>
                            {zone?.name || "Sin zona"}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(station.status, "station")}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <div
                              className={`w-2 h-2 rounded-full ${
                                station.batteryLevel > 50
                                  ? "bg-green-500"
                                  : station.batteryLevel > 20
                                    ? "bg-yellow-500"
                                    : "bg-red-500"
                              }`}
                            ></div>
                            {station.batteryLevel}%
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <div
                              className={`w-2 h-2 rounded-full ${
                                station.signalStrength > 70
                                  ? "bg-green-500"
                                  : station.signalStrength > 40
                                    ? "bg-yellow-500"
                                    : "bg-red-500"
                              }`}
                            ></div>
                            {station.signalStrength}%
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">{station.lastUpdate}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleEditStation(station)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleDeleteStation(station.id)}
                                className="text-red-600"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Eliminar
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab de Usuarios */}
        <TabsContent value="users" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Gestión de Usuarios</h3>
            <Button onClick={handleCreateUser}>
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Usuario
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuario</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Último Acceso</TableHead>
                    <TableHead>Creado</TableHead>
                    <TableHead className="w-[100px]">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-blue-600" />
                          <div>
                            <div className="font-medium">{user.name}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">{user.email}</TableCell>
                      <TableCell>{getRoleBadge(user.role)}</TableCell>
                      <TableCell>{getStatusBadge(user.status, "user")}</TableCell>
                      <TableCell className="text-sm text-gray-600">{user.lastLogin}</TableCell>
                      <TableCell className="text-sm text-gray-600">{user.createdAt}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleEditUser(user)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDeleteUser(user.id)} className="text-red-600">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialog para Zonas */}
      <Dialog open={isZoneDialogOpen} onOpenChange={setIsZoneDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isEditingZone ? "Editar Zona" : "Crear Nueva Zona"}</DialogTitle>
            <DialogDescription>
              {isEditingZone ? "Modifica los datos de la zona" : "Ingresa los datos de la nueva zona"}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="zoneName">Nombre *</Label>
                <Input
                  id="zoneName"
                  value={zoneForm.name || ""}
                  onChange={(e) => setZoneForm({ ...zoneForm, name: e.target.value })}
                  placeholder="Ej: Parcela Norte - Maíz"
                />
              </div>
              <div>
                <Label htmlFor="zoneDescription">Descripción</Label>
                <Textarea
                  id="zoneDescription"
                  value={zoneForm.description || ""}
                  onChange={(e) => setZoneForm({ ...zoneForm, description: e.target.value })}
                  placeholder="Describe las características de la zona"
                />
              </div>
              <div>
                <Label htmlFor="zoneCrop">Cultivo *</Label>
                <Select
                  value={zoneForm.crop || ""}
                  onValueChange={(value) => setZoneForm({ ...zoneForm, crop: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar cultivo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Maíz">Maíz</SelectItem>
                    <SelectItem value="Quinua">Quinua</SelectItem>
                    <SelectItem value="Papa">Papa</SelectItem>
                    <SelectItem value="Habas">Habas</SelectItem>
                    <SelectItem value="Trigo">Trigo</SelectItem>
                    <SelectItem value="Cebada">Cebada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Coordenadas de la Zona</Label>
                <div className="space-y-2 max-h-32 overflow-y-auto border rounded p-2">
                  {(zoneForm.coordinates || []).map((coord, index) => (
                    <div key={index} className="flex items-center gap-2 text-xs">
                      <span className="w-8">P{index + 1}:</span>
                      <Input
                        type="number"
                        step="0.000001"
                        value={coord.lat}
                        onChange={(e) => {
                          const newCoords = [...(zoneForm.coordinates || [])]
                          newCoords[index] = { ...coord, lat: Number(e.target.value) }
                          setZoneForm({ ...zoneForm, coordinates: newCoords })
                        }}
                        placeholder="Latitud"
                        className="h-8"
                      />
                      <Input
                        type="number"
                        step="0.000001"
                        value={coord.lng}
                        onChange={(e) => {
                          const newCoords = [...(zoneForm.coordinates || [])]
                          newCoords[index] = { ...coord, lng: Number(e.target.value) }
                          setZoneForm({ ...zoneForm, coordinates: newCoords })
                        }}
                        placeholder="Longitud"
                        className="h-8"
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const newCoords = (zoneForm.coordinates || []).filter((_, i) => i !== index)
                          setZoneForm({ ...zoneForm, coordinates: newCoords })
                        }}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const newCoords = [...(zoneForm.coordinates || []), { lat: -13.635, lng: -72.881 }]
                      setZoneForm({ ...zoneForm, coordinates: newCoords })
                    }}
                    className="w-full"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Agregar Punto
                  </Button>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <Label htmlFor="zoneLocation">Ubicación *</Label>
                <Input
                  id="zoneLocation"
                  value={zoneForm.location || ""}
                  onChange={(e) => setZoneForm({ ...zoneForm, location: e.target.value })}
                  placeholder="Ej: Sector A, Comunidad Ñawpariy"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="zoneArea">Área (m²)</Label>
                  <Input
                    id="zoneArea"
                    type="number"
                    value={zoneForm.area || ""}
                    onChange={(e) => setZoneForm({ ...zoneForm, area: Number(e.target.value) })}
                    placeholder="25000"
                  />
                </div>
                <div>
                  <Label htmlFor="zoneAltitude">Altitud (m)</Label>
                  <Input
                    id="zoneAltitude"
                    type="number"
                    value={zoneForm.altitude || ""}
                    onChange={(e) => setZoneForm({ ...zoneForm, altitude: Number(e.target.value) })}
                    placeholder="3200"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="zoneStatus">Estado</Label>
                <Select
                  value={zoneForm.status || "active"}
                  onValueChange={(value) => setZoneForm({ ...zoneForm, status: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Activa</SelectItem>
                    <SelectItem value="maintenance">Mantenimiento</SelectItem>
                    <SelectItem value="inactive">Inactiva</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="zoneColor">Color</Label>
                <div className="flex gap-2 mt-1">
                  {["#10B981", "#F59E0B", "#8B5CF6", "#EF4444", "#3B82F6", "#F97316"].map((color) => (
                    <button
                      key={color}
                      className={`w-8 h-8 rounded-full border-2 ${
                        zoneForm.color === color ? "border-gray-800" : "border-gray-300"
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => setZoneForm({ ...zoneForm, color })}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
          {zoneForm.coordinates && zoneForm.coordinates.length >= 3 && (
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="text-sm font-medium mb-1">Área calculada:</div>
              <div className="text-lg font-bold text-blue-600">
                {(calculateArea(zoneForm.coordinates) / 10000).toFixed(2)} hectáreas
              </div>
              <div className="text-xs text-gray-600">
                {Math.round(calculateArea(zoneForm.coordinates))} metros cuadrados
              </div>
            </div>
          )}
          <div className="flex gap-2 pt-4">
            <Button onClick={handleSaveZone} className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              {isEditingZone ? "Actualizar" : "Crear"} Zona
            </Button>
            <Button variant="outline" onClick={() => setIsZoneDialogOpen(false)}>
              <X className="w-4 h-4 mr-2" />
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog para Estaciones */}
      <Dialog open={isStationDialogOpen} onOpenChange={setIsStationDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isEditingStation ? "Editar Estación" : "Crear Nueva Estación"}</DialogTitle>
            <DialogDescription>
              {isEditingStation ? "Modifica los datos de la estación" : "Ingresa los datos de la nueva estación"}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="stationName">Nombre *</Label>
                <Input
                  id="stationName"
                  value={stationForm.name || ""}
                  onChange={(e) => setStationForm({ ...stationForm, name: e.target.value })}
                  placeholder="Ej: Estación Norte-01"
                />
              </div>
              <div>
                <Label htmlFor="stationZone">Zona *</Label>
                <Select
                  value={stationForm.zoneId || ""}
                  onValueChange={(value) => setStationForm({ ...stationForm, zoneId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar zona" />
                  </SelectTrigger>
                  <SelectContent>
                    {zones.map((zone) => (
                      <SelectItem key={zone.id} value={zone.id}>
                        {zone.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="stationLat">Latitud</Label>
                  <Input
                    id="stationLat"
                    type="number"
                    step="0.000001"
                    value={stationForm.coordinates?.lat || ""}
                    onChange={(e) =>
                      setStationForm({
                        ...stationForm,
                        coordinates: {
                          ...stationForm.coordinates!,
                          lat: Number(e.target.value),
                        },
                      })
                    }
                    placeholder="-13.635"
                  />
                </div>
                <div>
                  <Label htmlFor="stationLng">Longitud</Label>
                  <Input
                    id="stationLng"
                    type="number"
                    step="0.000001"
                    value={stationForm.coordinates?.lng || ""}
                    onChange={(e) =>
                      setStationForm({
                        ...stationForm,
                        coordinates: {
                          ...stationForm.coordinates!,
                          lng: Number(e.target.value),
                        },
                      })
                    }
                    placeholder="-72.881"
                  />
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <Label htmlFor="stationStatus">Estado</Label>
                <Select
                  value={stationForm.status || "online"}
                  onValueChange={(value) => setStationForm({ ...stationForm, status: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">En Línea</SelectItem>
                    <SelectItem value="warning">Alerta</SelectItem>
                    <SelectItem value="offline">Desconectada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="stationBattery">Batería (%)</Label>
                  <Input
                    id="stationBattery"
                    type="number"
                    min="0"
                    max="100"
                    value={stationForm.batteryLevel || ""}
                    onChange={(e) => setStationForm({ ...stationForm, batteryLevel: Number(e.target.value) })}
                    placeholder="85"
                  />
                </div>
                <div>
                  <Label htmlFor="stationSignal">Señal (%)</Label>
                  <Input
                    id="stationSignal"
                    type="number"
                    min="0"
                    max="100"
                    value={stationForm.signalStrength || ""}
                    onChange={(e) => setStationForm({ ...stationForm, signalStrength: Number(e.target.value) })}
                    placeholder="92"
                  />
                </div>
              </div>
              <div>
                <Label>Tipos de Sensores</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {["Temperatura", "Humedad", "Viento", "Radiación", "Suelo", "Lluvia"].map((sensor) => (
                    <label key={sensor} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={stationForm.sensorTypes?.includes(sensor) || false}
                        onChange={(e) => {
                          const current = stationForm.sensorTypes || []
                          if (e.target.checked) {
                            setStationForm({
                              ...stationForm,
                              sensorTypes: [...current, sensor],
                            })
                          } else {
                            setStationForm({
                              ...stationForm,
                              sensorTypes: current.filter((s) => s !== sensor),
                            })
                          }
                        }}
                      />
                      <span className="text-sm">{sensor}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-2 pt-4">
            <Button onClick={handleSaveStation} className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              {isEditingStation ? "Actualizar" : "Crear"} Estación
            </Button>
            <Button variant="outline" onClick={() => setIsStationDialogOpen(false)}>
              <X className="w-4 h-4 mr-2" />
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog para Usuarios */}
      <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isEditingUser ? "Editar Usuario" : "Crear Nuevo Usuario"}</DialogTitle>
            <DialogDescription>
              {isEditingUser ? "Modifica los datos del usuario" : "Ingresa los datos del nuevo usuario"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="userName">Nombre Completo *</Label>
              <Input
                id="userName"
                value={userForm.name || ""}
                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                placeholder="Ej: Dr. Carlos Mendoza"
              />
            </div>
            <div>
              <Label htmlFor="userEmail">Correo Electrónico *</Label>
              <Input
                id="userEmail"
                type="email"
                value={userForm.email || ""}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                placeholder="usuario@cesal.org"
              />
            </div>
            <div>
              <Label htmlFor="userRole">Rol</Label>
              <Select
                value={userForm.role || "viewer"}
                onValueChange={(value) => setUserForm({ ...userForm, role: value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrador</SelectItem>
                  <SelectItem value="gestor">Gestor</SelectItem>
                  <SelectItem value="viewer">Visualizador</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="userStatus">Estado</Label>
              <Select
                value={userForm.status || "active"}
                onValueChange={(value) => setUserForm({ ...userForm, status: value as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Activo</SelectItem>
                  <SelectItem value="inactive">Inactivo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-2 pt-4">
            <Button onClick={handleSaveUser} className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              {isEditingUser ? "Actualizar" : "Crear"} Usuario
            </Button>
            <Button variant="outline" onClick={() => setIsUserDialogOpen(false)}>
              <X className="w-4 h-4 mr-2" />
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

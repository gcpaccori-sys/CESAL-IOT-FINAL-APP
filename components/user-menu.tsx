"use client"

import { useAuth } from "../hooks/use-auth"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { User, Settings, LogOut, Shield } from "lucide-react"

export function UserMenu() {
  const { user, logout, hasPermission } = useAuth()

  if (!user) return null

  const getRoleBadge = (nivel: string) => {
    const badges = {
      admin: <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Administrador</Badge>,
      gestor: <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Gestor</Badge>,
      viewer: <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Visualizador</Badge>,
    }
    return badges[nivel as keyof typeof badges] || badges.viewer
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-blue-600 text-white font-semibold">
              {user.avatar ||
                user.nombre
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .substring(0, 2)}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-2">
            <p className="text-sm font-medium leading-none">{user.nombre}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
            <div className="flex items-center gap-2">{getRoleBadge(user.nivel)}</div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem>
          <User className="mr-2 h-4 w-4" />
          <span>Perfil</span>
        </DropdownMenuItem>

        {hasPermission("edit_sensors") && (
          <DropdownMenuItem>
            <Settings className="mr-2 h-4 w-4" />
            <span>Configuración</span>
          </DropdownMenuItem>
        )}

        {hasPermission("manage_users") && (
          <DropdownMenuItem>
            <Shield className="mr-2 h-4 w-4" />
            <span>Gestión de Usuarios</span>
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={logout} className="text-red-600">
          <LogOut className="mr-2 h-4 w-4" />
          <span>Cerrar Sesión</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

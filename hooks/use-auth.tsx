"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { APP_CONFIG } from "../config/app-config"

interface User {
  id: number
  nombre: string
  email: string
  nivel: "admin" | "operador" | "visualizador"
  telefono?: string
  departamento?: string
  avatar: string
  permisos?: string[]
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (userData: {
    nombre: string
    email: string
    password: string
    telefono?: string
    departamento?: string
  }) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  hasPermission: (permission: string) => boolean
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const savedUser = localStorage.getItem("cesal_user")
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser)
        setUser(parsedUser)
        // Load permissions from API
        loadUserPermissions(parsedUser.id)
      } catch (err) {
        console.error("[v0] Error parsing saved user:", err)
        localStorage.removeItem("cesal_user")
      }
    }
  }, [])

  const loadUserPermissions = async (userId: number) => {
    try {
      const response = await fetch(`${APP_CONFIG.API_BASE_URL}/permissions/user/${userId}`)
      const data = await response.json()

      if (data.success && data.data) {
        const permissions = data.data.map((p: any) => p.permiso_nombre)
        setUser((prev) => (prev ? { ...prev, permisos: permissions } : null))

        // Update localStorage with permissions
        const savedUser = localStorage.getItem("cesal_user")
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser)
          parsedUser.permisos = permissions
          localStorage.setItem("cesal_user", JSON.stringify(parsedUser))
        }
      }
    } catch (err) {
      console.error("[v0] Error loading user permissions:", err)
    }
  }

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true)

    try {
      console.log("[v0] Attempting login for:", email)

      const response = await fetch(`${APP_CONFIG.API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        console.error("[v0] Non-JSON response from API")
        return { success: false, error: "Error de servidor: respuesta inválida" }
      }

      const data = await response.json()
      console.log("[v0] Login response:", data)

      if (data.success && data.data && data.data.user) {
        const userData = data.data.user

        if (!userData.permisos || !Array.isArray(userData.permisos)) {
          console.error("[v0] User data missing permissions array:", userData)
          userData.permisos = []
        }

        console.log(
          "[v0] User logged in successfully with",
          userData.permisos.length,
          "permissions:",
          userData.permisos,
        )

        setUser(userData)
        localStorage.setItem("cesal_user", JSON.stringify(userData))

        if (data.data.token) {
          localStorage.setItem("cesal_token", data.data.token)
        }

        return { success: true }
      } else {
        console.error("[v0] Login failed:", data.message)
        return { success: false, error: data.message || "Credenciales incorrectas" }
      }
    } catch (err) {
      console.error("[v0] Login error:", err)
      return { success: false, error: "Error de conexión con el servidor" }
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (userData: {
    nombre: string
    email: string
    password: string
    telefono?: string
    departamento?: string
  }): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true)

    try {
      const response = await fetch(`${APP_CONFIG.API_BASE_URL}/users/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...userData,
          nivel: "visualizador",
          estado: "activo",
        }),
      })

      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        return { success: false, error: "Error de servidor: respuesta inválida" }
      }

      const data = await response.json()

      if (data.success) {
        return { success: true }
      } else {
        return { success: false, error: data.message || "Error al registrar usuario" }
      }
    } catch (err) {
      console.error("[v0] Registration error:", err)
      return { success: false, error: "Error de conexión con el servidor" }
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("cesal_user")
    localStorage.removeItem("cesal_token")
  }

  const hasPermission = (permission: string): boolean => {
    if (!user) {
      console.log("[v0] Permission check failed: No user logged in")
      return false
    }

    if (user.nivel === "admin") {
      console.log(`[v0] Permission check for ${permission}: true (admin user)`)
      return true
    }

    if (user.permisos && Array.isArray(user.permisos)) {
      const hasIt = user.permisos.includes(permission)
      console.log(`[v0] Permission check for ${permission}:`, hasIt, "User permissions:", user.permisos)
      return hasIt
    }

    console.log("[v0] Permission check failed: User has no permissions array")
    return false
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, hasPermission, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

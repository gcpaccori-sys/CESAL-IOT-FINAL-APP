"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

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
  logout: () => void
  hasPermission: (permission: string) => boolean
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    if (email === "admin@example.com" && password === "password") {
      setUser({
        id: 1,
        nombre: "Admin User",
        email: "admin@example.com",
        nivel: "admin",
        avatar: "/avatars/1.png",
        permisos: ["read", "write", "delete"],
      })
      setIsLoading(false)
      return { success: true }
    } else if (email === "operator@example.com" && password === "password") {
      setUser({
        id: 2,
        nombre: "Operator User",
        email: "operator@example.com",
        nivel: "operador",
        avatar: "/avatars/2.png",
        permisos: ["read", "write"],
      })
      setIsLoading(false)
      return { success: true }
    } else {
      setIsLoading(false)
      return { success: false, error: "Invalid credentials" }
    }
  }

  const logout = () => {
    setUser(null)
  }

  const hasPermission = (permission: string): boolean => {
    if (!user || !user.permisos) {
      return false
    }
    return user.permisos.includes(permission)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, hasPermission, isLoading }}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

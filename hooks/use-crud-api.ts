"use client"

import { useState } from "react"
import { APP_CONFIG } from "../config/app-config"

interface CrudOptions {
  endpoint: string
  onSuccess?: (data: any) => void
  onError?: (error: string) => void
}

export function useCrudApi({ endpoint, onSuccess, onError }: CrudOptions) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const apiCall = async (method: string, data?: any, id?: string | number) => {
    setLoading(true)
    setError(null)

    try {
      const url = id ? `${APP_CONFIG.API_BASE_URL}/${endpoint}?id=${id}` : `${APP_CONFIG.API_BASE_URL}/${endpoint}`

      const options: RequestInit = {
        method,
        headers: {
          "Content-Type": "application/json",
        },
      }

      if (data && (method === "POST" || method === "PUT")) {
        options.body = JSON.stringify(data)
      }

      const response = await fetch(url, options)
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || `Error ${response.status}`)
      }

      if (result.success) {
        onSuccess?.(result.data || result)
        return result.data || result
      } else {
        throw new Error(result.error || "Error desconocido")
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error de conexión"
      setError(errorMessage)
      onError?.(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const getAll = (params?: Record<string, any>) => {
    const queryString = params ? "?" + new URLSearchParams(params).toString() : ""
    return apiCall("GET", null, queryString)
  }

  const getById = (id: string | number) => {
    return apiCall("GET", null, id)
  }

  const create = (data: any) => {
    return apiCall("POST", data)
  }

  const update = (id: string | number, data: any) => {
    return apiCall("PUT", { ...data, id })
  }

  const remove = (id: string | number) => {
    return apiCall("DELETE", null, id)
  }

  return {
    loading,
    error,
    getAll,
    getById,
    create,
    update,
    remove,
    clearError: () => setError(null),
  }
}

// Hooks específicos para cada módulo
export const useZonesCrud = () => useCrudApi({ endpoint: "zones/crud_zones.php" })
export const useParcelsCrud = () => useCrudApi({ endpoint: "parcels/crud_parcels.php" })
export const useStationsCrud = () => useCrudApi({ endpoint: "stations/crud_stations.php" })
export const useSensorsCrud = () => useCrudApi({ endpoint: "sensors/crud_sensors.php" })
export const useAlertsCrud = () => useCrudApi({ endpoint: "alerts/crud_alerts.php" })
export const useUsersCrud = () => useCrudApi({ endpoint: "users/crud_users.php" })

"use client"

import { useState } from "react"
import { buildApiUrl, getAuthHeaders, debugLog } from "@/config/app-config"

interface ApiResponse<T = any> {
  success: boolean
  message: string
  data?: T
  timestamp: string
  debug?: any
  error_code?: number
  version?: string
}

export const useApi = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const apiCall = async <T = any>(endpoint: string, options: RequestInit = {}): Promise<T> => {
    setLoading(true)
    setError(null)

    try {
      const url = buildApiUrl(endpoint)
      debugLog(`Making API call to: ${url}`, { method: options.method || "GET" })

      const response = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
          ...options.headers,
        },
        mode: "cors",
        credentials: "omit",
      })

      debugLog(`Response status: ${response.status}`, {
        ok: response.ok,
        statusText: response.statusText,
      })

      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`
        try {
          const errorText = await response.text()
          if (errorText) {
            debugLog("Error response body:", errorText)
            try {
              const errorJson = JSON.parse(errorText)
              if (errorJson.message) {
                errorMessage = errorJson.message
              }
            } catch {
              errorMessage = errorText.substring(0, 200)
            }
          }
        } catch (textError) {
          debugLog("Could not read error response:", textError)
        }
        throw new Error(errorMessage)
      }

      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text()
        debugLog("Non-JSON response received:", text.substring(0, 500))
        throw new Error("La respuesta del servidor no es JSON válido")
      }

      const result: ApiResponse<T> = await response.json()
      debugLog("API Response:", result)

      if (!result.success) {
        throw new Error(result.message || "Error en la API")
      }

      return result.data as T
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error desconocido"
      debugLog("API Error:", errorMessage)
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Health Check
  const health = {
    check: () => apiCall("/health"),
    database: () => apiCall("/health/database"),
    cors: () => apiCall("/health/cors"),
  }

  // Authentication
  const auth = {
    login: (credentials: { email: string; password: string }) =>
      apiCall("/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    logout: () =>
      apiCall("/auth/logout", {
        method: "POST",
      }),
    me: () => apiCall("/auth/me"),
  }

  // Dashboard
  const dashboard = {
    getSummary: () => apiCall("/dashboard/summary"),
    getStats: () => apiCall("/dashboard/stats"),
  }

  // Sensors
  const sensors = {
    getDashboard: () => apiCall("/sensors/dashboard"),
    getList: (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : ""
      return apiCall(`/sensors/list${queryString ? "?" + queryString : ""}`)
    },
    getSensor: (id: string) => apiCall(`/sensors/${id}`),
    getTypes: () => apiCall("/sensors/types"),
    create: (sensorData: any) =>
      apiCall("/sensors/create", {
        method: "POST",
        body: JSON.stringify(sensorData),
      }),
    update: (id: string, sensorData: any) =>
      apiCall(`/sensors/${id}`, {
        method: "PUT",
        body: JSON.stringify(sensorData),
      }),
    delete: (id: string) =>
      apiCall(`/sensors/${id}`, {
        method: "DELETE",
      }),
  }

  // Sensor Data
  const sensorData = {
    receive: (data: any) =>
      apiCall("/sensor-data/receive", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    getLatest: (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : ""
      return apiCall(`/sensor-data/latest${queryString ? "?" + queryString : ""}`)
    },
    getHistorical: (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : ""
      return apiCall(`/sensor-data/historical${queryString ? "?" + queryString : ""}`)
    },
    getStatistics: (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : ""
      return apiCall(`/sensor-data/statistics${queryString ? "?" + queryString : ""}`)
    },
    getParcelaData: (id: number) => apiCall(`/sensor-data/parcela/${id}`),
  }

  // Zones
  const zones = {
    getList: () => apiCall("/zones/list"),
    getZone: (id: number) => apiCall(`/zones/${id}`),
    create: (zoneData: any) => {
      const cleanData = { ...zoneData }
      if (cleanData.area_hectareas) cleanData.area_hectareas = Number(cleanData.area_hectareas)
      if (cleanData.altitud) cleanData.altitud = Number(cleanData.altitud)
      if (cleanData.intervalo_galeria) cleanData.intervalo_galeria = Number(cleanData.intervalo_galeria)

      console.log("[v0] Creating zone with data:", cleanData)
      return apiCall("/zones/create", {
        method: "POST",
        body: JSON.stringify(cleanData),
      })
    },
    update: (id: number, zoneData: any) => {
      const cleanData = { ...zoneData }
      if (cleanData.area_hectareas) cleanData.area_hectareas = Number(cleanData.area_hectareas)
      if (cleanData.altitud) cleanData.altitud = Number(cleanData.altitud)
      if (cleanData.intervalo_galeria) cleanData.intervalo_galeria = Number(cleanData.intervalo_galeria)

      console.log(`[v0] Updating zone ${id} with data:`, cleanData)
      return apiCall(`/zones/${id}`, {
        method: "PUT",
        body: JSON.stringify(cleanData),
      })
    },
    delete: (id: number) => {
      console.log(`[v0] Deleting zone ${id}`)
      return apiCall(`/zones/${id}`, {
        method: "DELETE",
      })
    },
  }

  // Parcels
  const parcels = {
    getList: (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : ""
      return apiCall(`/parcels${queryString ? "?" + queryString : ""}`)
    },
    getParcel: (id: number) => apiCall(`/parcels/${id}`),
    create: (parcelData: any) =>
      apiCall("/parcels/create", {
        method: "POST",
        body: JSON.stringify(parcelData),
      }),
    update: (id: number, parcelData: any) =>
      apiCall(`/parcels/${id}`, {
        method: "PUT",
        body: JSON.stringify(parcelData),
      }),
    delete: (id: number) =>
      apiCall(`/parcels/${id}`, {
        method: "DELETE",
      }),
  }

  // Stations
  const stations = {
    getList: () => apiCall("/stations"),
    getStation: (id: number) => apiCall(`/stations/${id}`),
    create: (stationData: any) =>
      apiCall("/stations/create", {
        method: "POST",
        body: JSON.stringify(stationData),
      }),
    update: (id: number, stationData: any) =>
      apiCall(`/stations/${id}`, {
        method: "PUT",
        body: JSON.stringify(stationData),
      }),
    delete: (id: number) =>
      apiCall(`/stations/${id}`, {
        method: "DELETE",
      }),
  }

  // Alerts
  const alerts = {
    getList: (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : ""
      return apiCall(`/alerts/list${queryString ? "?" + queryString : ""}`)
    },
    getActive: () => apiCall("/alerts/active"),
    create: (alertData: any) =>
      apiCall("/alerts/create", {
        method: "POST",
        body: JSON.stringify(alertData),
      }),
    acknowledge: (id: number, notes?: string) =>
      apiCall(`/alerts/${id}/acknowledge`, {
        method: "PUT",
        body: JSON.stringify({ notes }),
      }),
    resolve: (id: number, notes?: string) =>
      apiCall(`/alerts/${id}/resolve`, {
        method: "PUT",
        body: JSON.stringify({ notes }),
      }),
    getConfigured: (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : ""
      return apiCall(`/alerts/configured${queryString ? "?" + queryString : ""}`)
    },
    getConfiguredById: (id: number) => apiCall(`/alerts/configured/${id}`),
    createConfigured: (alertData: any) =>
      apiCall("/alerts/configured", {
        method: "POST",
        body: JSON.stringify(alertData),
      }),
    updateConfigured: (id: number, alertData: any) =>
      apiCall(`/alerts/configured/${id}`, {
        method: "PUT",
        body: JSON.stringify(alertData),
      }),
    deleteConfigured: (id: number) =>
      apiCall(`/alerts/configured/${id}`, {
        method: "DELETE",
      }),
    sendTestEmail: (id: number) =>
      apiCall(`/alerts/configured/${id}/test-email`, {
        method: "POST",
      }),
    getEmailMethodsStats: () => apiCall("/alerts/email-methods-stats"),
    evaluateAlerts: () => apiCall("/alerts/evaluate", { method: "POST" }),
    getStatistics: () => apiCall("/alerts/statistics"),
    getAlertSensors: (alertId: number) => apiCall(`/alerts/configured/${alertId}/sensors`),
    addSensorToAlert: (data: any) =>
      apiCall("/alerts/configured/sensors", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateAlertSensor: (sensorId: number, data: any) =>
      apiCall(`/alerts/configured/sensors/${sensorId}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    toggleAlertSensor: (sensorId: number) =>
      apiCall(`/alerts/configured/sensors/${sensorId}/toggle`, {
        method: "PUT",
      }),
    removeAlertSensor: (sensorId: number) =>
      apiCall(`/alerts/configured/sensors/${sensorId}`, {
        method: "DELETE",
      }),
    bulkAddSensors: (alertId: number, sensores: any[]) =>
      apiCall("/alerts/configured/sensors/bulk", {
        method: "POST",
        body: JSON.stringify({ alerta_configurada_id: alertId, sensores }),
      }),
  }

  // Users
  const users = {
    getList: () => apiCall("/users/list"),
    getUser: (id: number) => apiCall(`/users/${id}`),
    create: (userData: any) =>
      apiCall("/users/create", {
        method: "POST",
        body: JSON.stringify(userData),
      }),
    update: (id: number, userData: any) =>
      apiCall(`/users/${id}`, {
        method: "PUT",
        body: JSON.stringify(userData),
      }),
    delete: (id: number) =>
      apiCall(`/users/${id}`, {
        method: "DELETE",
      }),
    toggleStatus: (id: number, estado: "activo" | "inactivo") =>
      apiCall(`/users/${id}`, {
        method: "PUT",
        body: JSON.stringify({ estado }),
      }),
  }

  // Permissions API methods
  const permissions = {
    // System permissions
    getSystemPermissions: () => apiCall("/permissions/system"),
    createSystemPermission: (permissionData: any) =>
      apiCall("/permissions/system", {
        method: "POST",
        body: JSON.stringify(permissionData),
      }),

    // User permissions
    getUserPermissions: (userId: number) => apiCall(`/permissions/user/${userId}`),
    grantPermission: (data: { usuario_id: number; permiso_nombre: string; otorgado_por: number }) =>
      apiCall("/permissions/grant", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    revokePermission: (permissionId: number) =>
      apiCall(`/permissions/${permissionId}`, {
        method: "DELETE",
      }),
    bulkUpdateUserPermissions: (userId: number, permissions: string[], otorgadoPor: number) =>
      apiCall(`/permissions/user/${userId}/bulk`, {
        method: "PUT",
        body: JSON.stringify({ permissions, otorgado_por: otorgadoPor }),
      }),

    // Role permissions
    getRolePermissions: (role: string) => apiCall(`/permissions/role/${role}`),
  }

  // Audit
  const audit = {
    getLogs: (params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : ""
      return apiCall(`/audit/logs${queryString ? "?" + queryString : ""}`)
    },
    getStats: (days?: number) => {
      const queryString = days ? `?days=${days}` : ""
      return apiCall(`/audit/stats${queryString}`)
    },
  }

  // Métodos de compatibilidad con el frontend existente
  const fetchParcelas = async (zona_id?: number) => {
    try {
      console.log(`[v0] Fetching parcelas from API for zona: ${zona_id || "all"}`)
      const params = zona_id ? { zona_id } : undefined
      const data = await parcels.getList(params)
      console.log(`[v0] Raw parcelas data from API:`, data)

      return Array.isArray(data)
        ? data.map((parcel: any) => ({
            id: parcel.id,
            nombre: parcel.nombre,
            ubicacion: parcel.ubicacion || parcel.zona_nombre,
            ultima_lectura: parcel.ultima_lectura,
            total_sensores: parcel.total_sensores,
            zona_nombre: parcel.zona_nombre,
          }))
        : []
    } catch (error) {
      console.error(`[v0] Error fetching parcelas:`, error)
      debugLog("Error fetching parcelas:", error)
      return []
    }
  }

  const fetchSensorData = async (parcelaId: number) => {
    try {
      console.log(`[v0] Fetching sensor data for parcela: ${parcelaId}`)
      const data = await sensorData.getLatest({ parcela_id: parcelaId, limit: 1 })
      console.log(`[v0] Raw API response:`, data)

      if (data && Array.isArray(data) && data.length > 0) {
        const latest = data[0]
        console.log(`[v0] Latest data from API:`, latest)

        const mappedData = {
          id_parcela: latest.parcela_id,
          fecha_envio: latest.fecha_envio,
          fecha_local: latest.fecha_local,
          // Mapeo correcto de nombres de campos de la base de datos
          temp_amb: latest.temp_ambiente || 0,
          hum_amb: latest.humedad_ambiente || 0,
          rad: latest.radiacion || 0,
          v_viento: latest.viento_vel || 0,
          d_viento: latest.viento_dir || 0,
          lluvia: latest.lluvia || 0,
          hum_suelo: latest.humedad_suelo || 0,
          temp_suelo: latest.temp_suelo || 0,
          cond: latest.conductividad || 0,
          ph: latest.ph || 7,
          n: latest.nitrogeno || 0,
          p: latest.fosforo || 0,
          k: latest.potasio || 0,
        }

        console.log(`[v0] Mapped sensor data:`, mappedData)
        return mappedData
      }

      console.log(`[v0] No sensor data found for parcela ${parcelaId}`)
      return null
    } catch (error) {
      console.error(`[v0] Error fetching sensor data for parcela ${parcelaId}:`, error)
      debugLog("Error fetching sensor data:", error)
      return null
    }
  }

  const fetchStatistics = async (params?: any) => {
    try {
      console.log(`[v0] Fetching statistics with params:`, params)
      const data = await sensorData.getStatistics(params)
      console.log(`[v0] Raw statistics from API:`, data)

      if (data) {
        const mappedStats = {
          temp_amb: {
            min: data.temperatura?.min || 0,
            max: data.temperatura?.max || 50,
            avg: data.temperatura?.promedio || 25,
          },
          hum_amb: {
            min: data.humedad_ambiente?.min || 0,
            max: data.humedad_ambiente?.max || 100,
            avg: data.humedad_ambiente?.promedio || 50,
          },
          rad: {
            min: data.radiacion?.min || 0,
            max: data.radiacion?.max || 1000,
            avg: data.radiacion?.promedio || 500,
          },
          v_viento: {
            min: data.viento?.min || 0,
            max: data.viento?.max || 20,
            avg: data.viento?.promedio || 5,
          },
          lluvia: {
            min: 0,
            max: data.lluvia?.total || 100,
            avg: data.lluvia?.promedio || 10,
          },
        }

        console.log(`[v0] Mapped statistics:`, mappedStats)
        return mappedStats
      }

      return null
    } catch (error) {
      console.error(`[v0] Error fetching statistics:`, error)
      debugLog("Error fetching statistics:", error)
      throw error
    }
  }

  const fetchHistoricalData = async (params?: any) => {
    try {
      return await sensorData.getHistorical(params)
    } catch (error) {
      debugLog("Error fetching historical data:", error)
      throw error
    }
  }

  const parcelsApi = {
    getList: parcels.getList,
  }

  const sensorDataApi = {
    getLatest: sensorData.getLatest,
    getHistorical: sensorData.getHistorical,
  }

  const isLoading = loading

  return {
    loading,
    error,
    isLoading,
    health,
    auth,
    dashboard,
    sensors,
    sensorData,
    zones,
    parcels,
    stations,
    alerts,
    users,
    permissions,
    audit,
    // Métodos de compatibilidad
    fetchParcelas,
    fetchSensorData,
    fetchStatistics,
    fetchHistoricalData,
    parcelsApi,
    sensorDataApi,
  }
}

export default useApi

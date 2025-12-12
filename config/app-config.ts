/**
 * Configuración de la aplicación
 * Actualizada para API v3.0 con ruteo corregido
 */

export const APP_CONFIG = {
  API_BASE_URL: "https://citeapurimac.org/NawapariyProject/api-v3",
  API_VERSION: "3.0",

  // Configuración de datos
  CHECK_DB_CONNECTION: false, // Temporalmente deshabilitado debido a error 404 en el servidor
  FORCE_REAL_DATA: true, // Forzar uso de datos reales sin verificar conexión

  // Configuración de actualización
  REFRESH_INTERVAL: 30000, // 30 segundos

  // Configuración de la aplicación
  APP_NAME: "CESAL IoT Dashboard",
  APP_VERSION: "1.0.0",

  // Configuración de desarrollo
  DEBUG_MODE: true,

  // Configuración de autenticación
  AUTH_TOKEN_KEY: "cesal_auth_token",
  USER_DATA_KEY: "cesal_user_data",

  // Configuración de uploads
  MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB
  ALLOWED_FILE_TYPES: ["jpg", "jpeg", "png", "gif", "pdf", "csv", "xlsx"],

  // Configuración de mapas
  DEFAULT_MAP_CENTER: {
    lat: -13.6333,
    lng: -72.8833,
  },
  DEFAULT_MAP_ZOOM: 13,

  // Configuración de sensores
  SENSOR_UPDATE_INTERVAL: 15000, // 15 segundos
  ALERT_CHECK_INTERVAL: 60000, // 1 minuto

  // Configuración de exportación
  EXPORT_FORMATS: ["csv", "json", "xlsx"],

  // URLs de endpoints principales
  ENDPOINTS: {
    HEALTH: "/health",
    AUTH: "/auth/login",
    DASHBOARD: "/dashboard/summary",
    SENSORS: "/sensors/dashboard",
    SENSOR_DATA: "/sensor-data/receive",
    ZONES: "/zones/list",
    PARCELS: "/parcels/list",
    STATIONS: "/stations/list",
    ALERTS: "/alerts/active",
    USERS: "/users/list",
    AUDIT: "/audit/logs",
  },

  // Configuración de timeouts
  REQUEST_TIMEOUT: 30000, // 30 segundos

  // Configuración de reintentos
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, // 1 segundo
}

// Función helper para construir URLs completas
export function buildApiUrl(endpoint: string, params?: Record<string, string | number>): string {
  let url = `${APP_CONFIG.API_BASE_URL}${endpoint}`

  if (params) {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      searchParams.append(key, String(value))
    })
    url += `?${searchParams.toString()}`
  }

  return url
}

// Función para obtener headers de autenticación
export function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-API-Version": APP_CONFIG.API_VERSION,
  }

  if (typeof window !== "undefined") {
    const token = localStorage.getItem(APP_CONFIG.AUTH_TOKEN_KEY)
    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }
  }

  return headers
}

// Función para logging de debugging
export function debugLog(message: string, data?: any) {
  if (APP_CONFIG.DEBUG_MODE) {
    console.log(`[CESAL API] ${message}`, data || "")
  }
}

export default APP_CONFIG

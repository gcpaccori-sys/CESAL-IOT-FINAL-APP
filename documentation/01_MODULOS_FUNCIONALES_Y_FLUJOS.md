# INFORME DE MÓDULOS FUNCIONALES - ÑAWPARIY AVANZA

**Proyecto:** Sistema de Monitoreo Agroclimático IoT  
**Versión:** 3.0  
**Fecha:** Diciembre 2024  
**Desarrollador:** CESAL - Universidad Nacional de Ingeniería (INICTEL-UNI)  
**Financiamiento:** AECID

---

## ÍNDICE

1. [Introducción](#introducción)
2. [Módulos Disponibles en el Sidebar](#módulos-disponibles-en-el-sidebar)
3. [Descripción Detallada de Flujos](#descripción-detallada-de-flujos)
4. [Arquitectura General del Sistema](#arquitectura-general-del-sistema)

---

## Introducción

El Sistema **ÑAWPARIY AVANZA** es una plataforma de agricultura de precisión diseñada para el monitoreo agroclimático en la región de Apurímac, Perú. El sistema permite a 350 familias beneficiarias y 10 organizaciones monitorear cultivos (especialmente paltos y quinua) a través de estaciones de monitoreo con múltiples sensores.

### Tecnología Base
- **Frontend:** React + Next.js (App Router)
- **UI Framework:** ShadCN/UI con Tailwind CSS
- **Backend API:** PHP REST API v3
- **Base de Datos:** MySQL/MariaDB
- **Autenticación:** JWT Token + Control de Acceso Basado en Roles (RBAC)
- **Ubicación:** Corredor Abancay-Aymaraes, Región Apurímac

---

## MÓDULOS DISPONIBLES EN EL SIDEBAR

El sistema está organizado en 4 secciones principales según permisos del usuario:

### SECCIÓN 1: PRINCIPAL

#### 1.1 Dashboard
**Icono:** `BarChart3`  
**Permiso Requerido:** `view_dashboard`  
**Descripción:** Panel de control principal del sistema

**Funcionalidades:**
- Visualización en tiempo real de estaciones de monitoreo
- Tarjetas informativas con estadísticas generales
- Información del proyecto (350 familias, 10 organizaciones, 2 cooperativas)
- Acceso rápido a datos de sensores más recientes
- Botón de actualización manual de datos
- Indicador de conexión en vivo (Live Data)

**Datos Mostrados:**
- Número total de estaciones activas/inactivas
- Última lectura de sensores
- Estado de batería de dispositivos
- Nivel de señal de estaciones

---

#### 1.2 Mapa Interactivo
**Icono:** `MapPin`  
**Permiso Requerido:** `view_dashboard`  
**Descripción:** Visualización geoespacial de zonas, parcelas y estaciones

**Funcionalidades:**
- Renderización de zonas poligonales en mapa
- Marcadores de estaciones con estado en vivo
- Información emergente (popups) con detalles de ubicación
- Coordenadas GPS precisas para cada estación
- Zoom y navegación interactiva
- Integración con componente `ZoneMap`

**Datos Mostrados:**
- Zonas con polígonos de cobertura
- Parcelas asociadas a cada zona
- Estaciones con pin de ubicación
- Estado de conectividad de cada estación

---

#### 1.3 Alertas
**Icono:** `Bell`  
**Permiso Requerido:** `view_alerts`  
**Descripción:** Sistema completo de alertas y notificaciones agroclimáticas

**Subcategorías:**
1. **Alertas Activas**
   - Alertas disparadas en tiempo real
   - Estado: crítica, advertencia, información
   - Historial de eventos
   - Opción de resolver alertas manualmente

2. **Alertas Configuradas**
   - Definición de umbrales por sensor
   - Configuración de sensibilidad (debounce)
   - Reglas por zona, parcela o estación específica
   - Configuración de notificaciones por email
   - Categorías: climática, suelo, riego, equipos

**Flujo de Alertas:**
\`\`\`
Sensor detecta anomalía 
  ↓
Comparar contra umbral configurado
  ↓
Evaluar duración mínima (debounce)
  ↓
Disparar alerta si cumple condiciones
  ↓
Enviar email a destinatarios
  ↓
Registrar en auditoría
  ↓
Usuario resuelve alerta
\`\`\`

**Configuración de Alertas:**
- **Campo Sensor:** temperatura, humedad, radiación, viento, lluvia, suelo
- **Operadores:** >, <, >=, <=, ==, !=, entre
- **Severidad:** INFO, LOW, MEDIUM, HIGH, CRITICAL
- **Ventana de Evaluación:** 1-24 horas
- **Notificación:** Email personalizado

---

### SECCIÓN 2: GESTIÓN DE DATOS

#### 2.1 Zonas
**Icono:** `Layers`  
**Permiso Requerido:** `manage_zones`  
**Descripción:** Administración de zonas de cultivo

**Operaciones CRUD Completo:**
- **Create:** Nueva zona con cultivo, área, altitud, ubicación
- **Read:** Listar todas las zonas con filtros
- **Update:** Editar propiedades de zona
- **Delete:** Eliminar zona (cascada: elimina parcelas y estaciones asociadas)

**Atributos de Zona:**
- `nombre`: Ej. "Parcela Norte - Maíz"
- `descripcion`: Texto descriptivo
- `cultivo`: Tipo de cultivo (Maíz, Quinua, Palta, etc.)
- `area_hectareas`: Extensión en hectáreas
- `altitud`: En metros sobre el nivel del mar
- `ubicacion`: Nombre geográfico
- `coordenadas`: Puntos GPS (mín. 3 para crear polígono)
- `estado`: active, maintenance, inactive
- `color`: Código hex para visualización en mapa

**Datos Relacionados:**
- Parcelas contenidas en la zona
- Estaciones de monitoreo
- Sensores activos
- Historial de cambios

**Flujo de Gestión de Zonas:**
\`\`\`
Ingresar a "Zonas" → Listar zonas existentes
  ↓
Crear Nueva Zona:
  - Llenar formulario con datos básicos
  - Seleccionar coordenadas GPS en mapa
  - Asignar cultivo y altitud
  - Guardar zona
  
Editar Zona Existente:
  - Seleccionar zona de lista
  - Modificar atributos
  - Actualizar coordenadas si es necesario
  - Guardar cambios
  
Eliminar Zona:
  - Confirmar acción
  - Sistema elimina todas las parcelas y estaciones asociadas
  - Confirmación de éxito
\`\`\`

---

#### 2.2 Parcelas
**Icono:** `Grid3X3`  
**Permiso Requerido:** `manage_parcels`  
**Descripción:** Subdivisiones de zonas para organización más granular

**Características:**
- Relación jerárquica: Zona → Parcela → Estación → Sensor
- Cada parcela pertenece a una zona específica
- Heredan configuración de zona padre

**Operaciones:**
- Crear parcelas dentro de zonas
- Vincular estaciones a parcelas
- Monitoreo específico por parcela
- Reportes por parcela
- Historial de lecturas por parcela

**Flujo de Gestión de Parcelas:**
\`\`\`
Seleccionar zona
  ↓
Crear nueva parcela dentro de zona
  ↓
Asignar nombre y descripción
  ↓
Vincular estaciones de monitoreo
  ↓
Ver sensores y datos en tiempo real
\`\`\`

---

#### 2.3 Estaciones
**Icono:** `Radio`  
**Permiso Requerido:** `manage_stations`  
**Descripción:** Dispositivos hardware de monitoreo

**Atributos de Estación:**
- `nombre`: Identificador único
- `codigo`: Código técnico para hardware
- `parcela_id`: Relación jerárquica
- `zona_nombre`: Zona contenedora
- `coordenadas`: GPS exacto (latitud, longitud)
- `estado`: online, offline, warning
- `nivel_bateria`: Porcentaje 0-100%
- `señal`: Fortaleza de conexión (0-100%)
- `ultima_lectura`: Timestamp de última comunicación
- `sensores_asociados`: Lista de sensores

**Especificaciones Técnicas:**
- Modelo IoT con múltiples sensores integrados
- Comunicación inalámbrica GSM/4G
- Batería recargable o solar
- Almacenamiento local de datos
- Protección IP67 para ambiente exterior

**Sensores por Estación (típico):**
- Temperatura ambiente
- Humedad relativa
- Radiación solar
- Velocidad y dirección del viento
- Precipitación (lluvia)
- Humedad del suelo
- Temperatura del suelo
- Conductividad eléctrica
- pH del suelo
- Nutrientes (N, P, K)

**Flujo de Gestión de Estaciones:**
\`\`\`
Registrar nueva estación
  ↓
Ingresar datos técnicos y GPS
  ↓
Asignar a parcela/zona
  ↓
Validar conectividad
  ↓
Calibrar sensores
  ↓
Activar monitoreo
  ↓
Visualizar en dashboard
\`\`\`

**Estados y Alertas:**
- **Online:** Comunicación activa, datos actualizados
- **Offline:** Sin comunicación > 30 minutos
- **Warning:** Batería baja (<25%), señal débil

---

### SECCIÓN 3: ANÁLISIS

#### 3.1 Gráficos de Sensores
**Icono:** `TrendingUp`  
**Permiso Requerido:** `view_dashboard`  
**Descripción:** Visualización histórica de datos de sensores

**Tipos de Gráficos:**
- **Líneas:** Evolución temporal de temperatura, humedad, radiación
- **Áreas:** Acumulativos como precipitación
- **Barras:** Comparativas de períodos

**Períodos Disponibles:**
- Últimas 24 horas
- Última semana
- Último mes
- Rango personalizado

**Datos Mostrados:**
- Valores mínimo, máximo, promedio
- Desviación estándar
- Tendencias (aumento/disminución)
- Anomalías detectadas
- Comparación con histórico

**Flujo de Análisis:**
\`\`\`
Seleccionar sensor del dashboard
  ↓
Sistema carga histórico de 24h
  ↓
Visualizar gráfico interactivo
  ↓
Hovering muestra valores exactos
  ↓
Opción de expandir período
  ↓
Descargar datos en CSV/Excel
\`\`\`

---

#### 3.2 Comparar Sensores
**Icono:** `GitCompare`  
**Permiso Requerido:** `view_dashboard`  
**Descripción:** Análisis comparativo entre múltiples sensores

**Funcionalidades:**
- Seleccionar múltiples sensores para comparar
- Gráficos sobrepuestos con diferentes colores
- Normalización de escalas para comparación justa
- Estadísticas comparativas
- Correlación entre variables

**Casos de Uso:**
- Comparar temperatura vs humedad (relación psicométrica)
- Analizar lecturas de múltiples estaciones en zona
- Detectar desviaciones entre sensores similares
- Validar funcionamiento correcto de equipos

**Flujo:**
\`\`\`
Entrar a "Comparar Sensores"
  ↓
Seleccionar zona/parcela
  ↓
Elegir múltiples sensores
  ↓
Definir período
  ↓
Ver gráficos comparativos
  ↓
Analizar correlaciones
  ↓
Generar reporte
\`\`\`

---

### SECCIÓN 4: ADMINISTRACIÓN (Solo para Usuarios con Permiso `manage_users`)

#### 4.1 Equipo
**Icono:** `UserCog`  
**Permiso Requerido:** `manage_users`  
**Descripción:** Gestión de usuarios del sistema

**Atributos de Usuario:**
- `nombre`: Nombre completo
- `email`: Correo único
- `nivel_acceso`: admin, operador, visualizador
- `estado`: activo, inactivo
- `departamento`: Área de responsabilidad
- `teléfono`: Contacto
- `fecha_creacion`: Cuando se creó la cuenta
- `ultimo_acceso`: Última conexión registrada

**Niveles de Acceso:**
1. **Admin:** Acceso total a todos los módulos, gestión de permisos
2. **Operador:** Acceso a datos, alertas, análisis; puede crear nuevas entidades
3. **Visualizador:** Solo lectura, sin capacidad de edición

**Flujo de Gestión:**
\`\`\`
Admin va a "Equipo"
  ↓
Ver lista de usuarios
  ↓
Crear nuevo usuario:
  - Ingresar email
  - Asignar nombre
  - Seleccionar nivel de acceso
  - Enviar invitación con contraseña temporal
  
Editar usuario:
  - Cambiar nivel de acceso
  - Actualizar información
  - Cambiar estado (activo/inactivo)
  
Eliminar usuario:
  - Confirmación de acción
  - Se mantienen auditoría de registros
\`\`\`

---

#### 4.2 Control de Acceso
**Icono:** `Lock`  
**Permiso Requerido:** `manage_users`  
**Descripción:** Control granular de permisos a nivel de módulo

**Tipos de Permisos:**
- `view_dashboard`: Ver dashboard
- `view_alerts`: Ver alertas
- `manage_zones`: CRUD zonas
- `manage_parcels`: CRUD parcelas
- `manage_stations`: CRUD estaciones
- `manage_users`: Gestión de usuarios
- `view_audit`: Ver logs de auditoría

**Flujo de Control de Acceso:**
\`\`\`
Administrador selecciona usuario
  ↓
Ver permisos actuales
  ↓
Asignar/revocar permisos específicos
  ↓
Configurar permisos por zona/parcela si aplica
  ↓
Guardar cambios
  ↓
Cambios efectivos inmediatamente
\`\`\`

---

#### 4.3 Logs de Auditoría
**Icono:** `FileText`  
**Permiso Requerido:** `view_audit`  
**Descripción:** Registro de todas las acciones del sistema

**Información Registrada:**
- **Quién:** Usuario que realizó la acción
- **Qué:** Acción específica (crear, editar, eliminar)
- **Cuándo:** Timestamp exacto
- **Dónde:** Módulo afectado (zonas, usuarios, alertas, etc.)
- **Resultado:** Éxito o fallo
- **IP y Dispositivo:** Información de sesión

**Ejemplos de Eventos:**
- Usuario X creó zona "Parcela Norte" a las 14:30
- Usuario Y editó umbral de alerta en estación Z
- Usuario W eliminó usuario obsoleto
- Cambio de contraseña por usuario V

**Filtros Disponibles:**
- Por usuario
- Por módulo
- Por tipo de acción
- Por rango de fechas
- Por resultado (éxito/fallo)

**Flujo:**
\`\`\`
Admin accede a "Logs de Auditoría"
  ↓
Ver listado de eventos recientes
  ↓
Aplicar filtros según necesidad
  ↓
Ver detalles de evento específico
  ↓
Exportar reporte de auditoría
\`\`\`

---

## DESCRIPCIÓN DETALLADA DE FLUJOS

### FLUJO 1: MONITOREO EN TIEMPO REAL (Dashboard)

\`\`\`
INICIO
  ↓
Usuario inicia sesión (email + contraseña)
  ↓
Sistema verifica credenciales en BD
  ↓
JWT token generado y almacenado
  ↓
Dashboard carga (componente CESALDashboard)
  ↓
Cargar lista de estaciones via API /stations
  ↓
Para cada estación:
  - Obtener última lectura de sensores
  - Evaluar estado (online/offline/warning)
  - Renderizar tarjeta visual
  ↓
Usuario puede:
  - Clickear estación → Ver sensores específicos
  - Ver gráficos históricos
  - Recibir alertas en tiempo real
  ↓
Auto-actualización cada 5 minutos
  ↓
Si usuario clickea en estación:
  - Cargar sensores específicos (API /sensors?estacion_id=X)
  - Mostrar datos en tiempo real
  - Renderizar gráficos
\`\`\`

### FLUJO 2: GESTIÓN DE ZONAS

\`\`\`
Usuario admin accede a "Zonas"
  ↓
API retorna lista de zonas existentes
  ↓
Pantalla muestra tabla de zonas
  ↓
Columnas mostradas:
  - Nombre zona
  - Cultivo
  - Área (hectáreas)
  - Número de estaciones
  - Estado
  - Fecha de actualización
  ↓
Usuario puede:

A) CREAR NUEVA ZONA:
  - Click en "Nueva Zona"
  - Formulario abre con campos:
    * Nombre
    * Descripción
    * Tipo de cultivo
    * Área en hectáreas
    * Altitud
    * Ubicación geográfica
    * Seleccionar puntos en mapa (mín 3)
    * Color para visualización
  - Validación: todos campos requeridos
  - Click "Guardar"
  - POST /zones/create
  - Si éxito: Recargar tabla, mostrar confirmación
  - Si error: Mostrar mensaje de error

B) EDITAR ZONA EXISTENTE:
  - Click en icono "Editar" de fila
  - Formulario pre-populated con datos actuales
  - Modificar campos necesarios
  - PUT /zones/{id}
  - Confirmación

C) ELIMINAR ZONA:
  - Click en "Eliminar"
  - Diálogo de confirmación: "¿Estás seguro?"
  - Si confirmado:
    * DELETE /zones/{id}
    * Cascada: se eliminan parcelas y estaciones
    * Auditoría registra acción
    * Tabla se actualiza

\`\`\`

### FLUJO 3: CONFIGURACIÓN Y DISPARO DE ALERTAS

\`\`\`
CONFIGURACIÓN (Admin):
  ↓
Admin accede a "Alertas" → "Alertas Configuradas"
  ↓
Click "Nueva Alerta"
  ↓
Formulario con:
  - Nombre: "Temperatura muy alta"
  - Descripción: texto libre
  - Categoría: CLIMATICA / SUELO / RIEGO / EQUIPOS
  - Campo Sensor: temp_ambiente (dropdown)
  - Operador: > / < / >= / <= / == / entre
  - Valor umbral: 35°C (ej)
  - Duración mínima: 30 minutos (para evitar falsos positivos)
  - Ventana evaluación: 24 horas
  - Nivel severidad: MEDIUM / HIGH / CRITICAL
  - Aplicar a: todas parcelas / parcela específica / zona / estación
  - Notificación email: checkbox + emails destinatarios
  - Mensaje personalizado
  ↓
POST /alerts/configured
  ↓
Alerta guardada en BD

DISPARO AUTOMÁTICO (Cron/AJAX):
  ↓
Cada 5 minutos, sistema evalúa alertas activas
  ↓
Para cada alerta configurada:
  - Obtener datos más recientes del sensor
  - Comparar contra umbral
  - Verificar duración mínima cumplida
  - Revisar ventana de evaluación
  ↓
Si condiciones cumplidas:
  - Crear registro en tabla "alertas_activas"
  - Enviar email a destinatarios configurados
  - Registrar en auditoría
  - Actualizar contador de alertas en UI
  ↓
Usuario ve:
  - Badge rojo con número de alertas
  - Pestaña "Alertas Activas" muestra lista
  - Notificación visual/sonora

RESOLUCIÓN MANUAL:
  ↓
Usuario clickea en alerta activa
  ↓
Button "Resolver"
  ↓
PUT /alerts/{id}/resolve
  ↓
Alerta movida a historial
  ↓
Auditoría registra: "Usuario X resolvió alerta Y"
\`\`\`

### FLUJO 4: RECEPCIÓN Y ALMACENAMIENTO DE DATOS DE SENSORES

\`\`\`
Estación hardware:
  - Realiza mediciones cada 15 minutos
  - Acumula datos en buffer local
  - Cada hora: envía datos a API
  ↓
POST /sensor-data/receive
  {
    estacion_id: 1,
    timestamp: "2024-12-17 14:30:00",
    sensores: {
      temp_ambiente: 24.5,
      humedad_ambiente: 65,
      radiacion: 750,
      viento_vel: 12.5,
      viento_dir: "NE",
      lluvia: 0,
      humedad_suelo: 45,
      temp_suelo: 18.3,
      conductividad: 1.2,
      ph: 6.8,
      nitrogeno: 120,
      fosforo: 45,
      potasio: 280
    }
  }
  ↓
Backend procesa:
  - Valida datos de sensor
  - Asocia a parcela/zona correctas
  - Inserta en tabla "sensor_data"
  - Actualiza "ultima_lectura" en estación
  ↓
Base de datos almacena:
  - Timestamp exacto
  - Todos los valores
  - ID estación, parcela, zona
  ↓
Sistema evalúa alertas automáticamente
  ↓
Frontend:
  - Obtiene datos via GET /sensors?estacion_id=X
  - Renderiza tarjetas con valores actuales
  - Si valor anómalo: resalta visualmente
\`\`\`

---

## ARQUITECTURA GENERAL DEL SISTEMA

\`\`\`
┌─────────────────────────────────────────────────────────────┐
│                    INTERFAZ DE USUARIO                      │
│  (React + Next.js + ShadCN/UI + Tailwind CSS)              │
│                                                             │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐   │
│  │  Dashboard  │  │ Gestión Data │  │   Análisis     │   │
│  │             │  │              │  │                │   │
│  │ - Zonas     │  │ - Zonas      │  │ - Gráficos     │   │
│  │ - Estaciones│  │ - Parcelas   │  │ - Comparación  │   │
│  │ - Sensores  │  │ - Estaciones │  │ - Estadísticas │   │
│  │ - Mapa      │  │              │  │                │   │
│  │ - Alertas   │  └──────────────┘  └────────────────┘   │
│  │ - Reportes  │                                          │
│  └─────────────┘  ┌──────────────────────────────────┐   │
│                   │    ADMINISTRACIÓN (Admin only)    │   │
│                   │  - Usuarios                       │   │
│                   │  - Permisos                       │   │
│                   │  - Auditoría                      │   │
│                   └──────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓
         ┌─────────────────────────────────────┐
         │      API REST (PHP Backend)         │
         │  http://[IP_API]/api/v3/            │
         │                                     │
         │  Endpoints:                         │
         │  POST   /auth/login                 │
         │  GET    /zones/list                 │
         │  GET    /stations                   │
         │  GET    /sensors?estacion_id=X      │
         │  POST   /sensor-data/receive        │
         │  GET    /alerts/active              │
         │  POST   /alerts/configured          │
         │  GET    /audit/logs                 │
         └─────────────────────────────────────┘
                           ↓
         ┌─────────────────────────────────────┐
         │    BASE DE DATOS (MySQL/MariaDB)    │
         │                                     │
         │  Tablas principales:                │
         │  - usuarios                         │
         │  - zonas                            │
         │  - parcelas                         │
         │  - estaciones                       │
         │  - sensores                         │
         │  - sensor_data (millones de filas)  │
         │  - alertas_configuradas             │
         │  - alertas_activas                  │
         │  - audit_logs                       │
         └─────────────────────────────────────┘
                           ↓
         ┌─────────────────────────────────────┐
         │   HARDWARE IoT (Estaciones)         │
         │                                     │
         │  - Microcontrolador (Arduino/ESP32) │
         │  - Múltiples sensores               │
         │  - Comunicación GSM/4G              │
         │  - Almacenamiento local             │
         │  - Batería/Panel solar              │
         └─────────────────────────────────────┘
\`\`\`

---

## MATRIZ DE PERMISOS POR NIVEL DE ACCESO

| Módulo | Admin | Operador | Visualizador |
|--------|-------|----------|--------------|
| Dashboard | ✓ | ✓ | ✓ |
| Mapa | ✓ | ✓ | ✓ |
| Alertas (ver) | ✓ | ✓ | ✓ |
| Alertas (resolver) | ✓ | ✓ | ✗ |
| Zonas (CRUD) | ✓ | ✓ | ✗ |
| Parcelas (CRUD) | ✓ | ✓ | ✗ |
| Estaciones (CRUD) | ✓ | ✓ | ✗ |
| Gráficos | ✓ | ✓ | ✓ |
| Comparar Sensores | ✓ | ✓ | ✓ |
| Usuarios (CRUD) | ✓ | ✗ | ✗ |
| Control Acceso | ✓ | ✗ | ✗ |
| Auditoría | ✓ | ✗ | ✗ |

---

**Fin del Informe - Versión 3.0**
\`\`\`

---

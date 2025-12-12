# MATERIALES DE CAPACITACIÓN PARA USUARIOS FINALES

**Sistema:** ÑAWPARIY AVANZA - Monitoreo Agroclimático IoT  
**Nivel:** Capacitación Integral  
**Fecha:** Diciembre 2024  
**Duración Recomendada:** 3 sesiones de 2 horas cada una

---

## ÍNDICE

1. [Sesión 1: Introducción al Sistema](#sesión-1-introducción-al-sistema)
2. [Sesión 2: Operación Diaria del Dashboard](#sesión-2-operación-diaria-del-dashboard)
3. [Sesión 3: Análisis Avanzado y Toma de Decisiones](#sesión-3-análisis-avanzado-y-toma-de-decisiones)
4. [Ejercicios Prácticos](#ejercicios-prácticos)
5. [Evaluación y Certificación](#evaluación-y-certificación)

---

## SESIÓN 1: INTRODUCCIÓN AL SISTEMA

**Duración:** 2 horas  
**Objetivos:**
- Entender el contexto del proyecto ÑAWPARIY AVANZA
- Familiarizarse con la interfaz general
- Crear primera sesión de usuario
- Navegar básico del sistema

### 1.1 Context y Propósito del Sistema

**¿Qué es ÑAWPARIY AVANZA?**

ÑAWPARIY AVANZA es un sistema de **agricultura de precisión** que utiliza tecnología IoT (Internet of Things) para monitorear cultivos en tiempo real.

**¿Por qué es importante?**

En la región de Apurímac, los agricultores enfrentan:
- Clima impredecible (sequías, heladas, lluvias extremas)
- Suelos variables (diferentes tipos de terreno)
- Falta de información sobre condiciones reales del cultivo
- Decisiones basadas en intuición, no en datos

**Solución: ÑAWPARIY AVANZA**

- Estaciones de monitoreo automáticas en cada parcela
- Sensores que miden: temperatura, humedad, radiación, viento, suelo, nutrientes
- Datos actualizados cada hora en tiempo real
- Alertas automáticas cuando algo es anómalo
- Información para tomar mejores decisiones agrícolas

**Beneficios Esperados:**

1. **Mayor Productividad:** Riego optimizado, menos estrés en plantas
2. **Reducción de Costos:** Menos agua, menos químicos, menos pérdidas
3. **Mejor Calidad:** Cultivos más uniformes y sanos
4. **Sostenibilidad:** Uso responsable de recursos
5. **Empoderamiento:** Agricultores controlan su información

### 1.2 Estructura del Sistema

\`\`\`
┌─────────────────────────────────────┐
│   USUARIO FINAL (Tablet/PC)         │
│   Accede vía navegador web          │
│   Ve datos en tiempo real            │
└──────────────┬──────────────────────┘
               │
    ┌──────────▼──────────┐
    │  Cloud/Servidor     │
    │  (Datos + Alertas)  │
    └──────────┬──────────┘
               │
    ┌──────────▼──────────────┐
    │ Base de Datos Central   │
    │ (Histórico completo)    │
    └──────────┬──────────────┘
               │
    ┌──────────▼──────────┐
    │ ESTACIONES IoT      │
    │ (En cada parcela)   │
    │ ┌──────────────────┐│
    │ │ Sensores:        ││
    │ │ - Temperatura   ││
    │ │ - Humedad       ││
    │ │ - Radiación     ││
    │ │ - Viento        ││
    │ │ - Lluvia        ││
    │ │ - Suelo        ││
    │ └──────────────────┘│
    └─────────────────────┘
\`\`\`

### 1.3 Conceptos Clave

**Zona:**
- Área grande de cultivo (ej: "Parcela Norte")
- Puede tener múltiples parcelas
- Cada zona monitorea un cultivo específico

**Parcela:**
- Subdivisions de zona
- Unidad de decisión agrícola
- Típicamente 1-5 hectáreas

**Estación:**
- Dispositivo físico en el campo
- Colecciona datos cada 15 minutos
- Envía datos cada hora a servidor
- Batería + panel solar

**Sensor:**
- Instrumento que mide magnitud física
- Cada estación tiene múltiples sensores
- Tipos: temperatura, humedad, luz, etc.

**Datos/Lectura:**
- Valores numéricos del sensor
- Timestamp exacto
- Almacenado en servidor para histórico

**Alerta:**
- Notificación automática cuando algo es anómalo
- Ejemplos: "Temperatura > 35°C", "Lluvia > 10mm"
- Puede enviar email, SMS, notificación en app

### 1.4 Login y Primera Sesión

**Acceso a la Plataforma:**

1. Abrir navegador (Chrome, Firefox, Safari, Edge)
2. Ingresar URL: `https://[DOMINIO_O_IP]`
3. Pantalla de login:

\`\`\`
╔════════════════════════════════╗
║   ÑAWPARIY AVANZA              ║
║   Monitoreo Agroclimático      ║
║                                ║
║  Email:        [_____________] ║
║  Contraseña:   [_____________] ║
║                                ║
║          [Login] [Reset]       ║
╚════════════════════════════════╝
\`\`\`

4. Ingresar credenciales recibidas
5. Click "Login"
6. Sistema verifica en base de datos
7. Si credenciales correctas: redirecciona a Dashboard
8. Si incorrectas: muestra error rojo

**Pantalla de Bienvenida - Dashboard:**

\`\`\`
╔════════════════════════════════════════════════════════╗
║ ◀ ÑAWPARIY AVANZA    [Reloj vivo]    [Usuario] [Salir]║
╠════════════════════════════════════════════════════════╣
║ SIDEBAR                  │  CONTENIDO PRINCIPAL        ║
│ ┌──────────────┐          │  ┌────────────────────┐    ║
│ │ Principal    │          │  │ Dashboard Principal│    ║
│ │ □ Dashboard  │          │  │                    │    ║
│ │ □ Mapa       │          │  │ 350 Familias       │    ║
│ │ □ Alertas    │          │  │ 10 Organizaciones  │    ║
│ ├──────────────┤          │  │ 2 Cooperativas     │    ║
│ │ Gestión      │          │  └────────────────────┘    ║
│ │ □ Zonas      │          │  ┌────────────────────┐    ║
│ │ □ Parcelas   │          │  │ Estaciones activas │    ║
│ │ □ Estaciones │          │  │  [Tarjeta 1]       │    ║
│ └──────────────┘          │  │  [Tarjeta 2]       │    ║
│                            │  │  [Tarjeta 3]       │    ║
│                            │  │  ...               │    ║
│                            │  └────────────────────┘    ║
╚════════════════════════════════════════════════════════╝
\`\`\`

### 1.5 Interfaz General

**Elementos Principales:**

1. **Sidebar (Izquierda):**
   - Logo CESAL
   - Usuario logeado
   - Menú de navegación por secciones
   - Estado del sistema

2. **Header (Superior):**
   - Botón menú (☰)
   - Nombre página actual
   - Reloj en vivo
   - Menú usuario
   - Botón logout

3. **Contenido (Centro):**
   - Información según vista seleccionada
   - Tablas, gráficos, formularios
   - Datos en tiempo real

4. **Iconografía:**
   - 🟢 Verde = normal/activo
   - 🟡 Amarillo = advertencia
   - 🔴 Rojo = crítico/inactivo
   - ⚙️ Engranaje = configurar
   - 📊 Gráfico = análisis
   - 🗺️ Mapa = geolocalización

### 1.6 Ejercicio Práctico 1

**Objetivo:** Familiarizarse con la interfaz

**Pasos:**
1. Login con credenciales proporcionadas
2. Explorar cada sección del sidebar sin clickear
3. Identificar: ubicación del usuario, fecha/hora, estado
4. Ir a "Dashboard" → observar estaciones disponibles
5. Ir a "Mapa" → explorar zoom en/fuera
6. Ir a "Alertas" → ver si hay alertas activas
7. Cambiar contraseña (Menú usuario → Cambiar contraseña)
8. Logout y login nuevamente con nueva contraseña

**Tiempo:** 20 minutos  
**Verificación:** Captura de pantalla de dashboard

---

## SESIÓN 2: OPERACIÓN DIARIA DEL DASHBOARD

**Duración:** 2 horas  
**Objetivos:**
- Operar correctamente el dashboard
- Entender datos en tiempo real
- Responder a alertas
- Generar reportes básicos

### 2.1 Lectura de Datos en Tiempo Real

**Tarjetas de Estación:**

Cada estación muestra:

\`\`\`
┌──────────────────────────────┐
│ 📍 Estación-01-Zona-A        │
│                              │
│ Estado: 🟢 Online            │
│ Batería: 85%  [======🔴    ] │
│ Señal: 92%                   │
│ Última lectura: 14:30:25     │
│                              │
│ [Ver Sensores] [📍 Ubicación]│
└──────────────────────────────┘
\`\`\`

**Interpretación:**

| Campo | Significado | Qué hacer si... |
|-------|-------------|-----------------|
| **Estado** | Conectividad con servidor | 🔴 Offline > 1h: revisar estación en campo |
| **Batería** | Carga disponible | 🟡 <30%: cambiar baterías pronto |
| **Señal** | Fortaleza GSM/4G | 🔴 <20%: reposicionar antena |
| **Última lectura** | Tiempo del último dato | 🟡 >1h sin actualizar: problema potencial |

### 2.2 Datos de Sensores

**Al clickear "Ver Sensores" muestra:**

\`\`\`
Estación: Estación-01-Zona-A
Parcela: Parcela Norte - Maíz
Zona: Zona A - Maíz

┌─────────────────────────────────────┐
│ TEMPERATURA AMBIENTE                 │
│ Valor actual: 24.5°C                │
│ Mín/Máx: 18.2°C / 28.3°C            │
│ Promedio: 23.1°C                    │
│ Última lectura: 2024-12-17 14:30:00 │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ HUMEDAD AMBIENTE                     │
│ Valor actual: 65%                   │
│ Mín/Máx: 45% / 82%                  │
│ Promedio: 61%                       │
│ Última lectura: 2024-12-17 14:30:00 │
└─────────────────────────────────────┘

[Similar para otros sensores]
\`\`\`

**Rangos Normales de Referencia:**

| Parámetro | Rango Óptimo | Alerta | Crítico |
|-----------|--------------|--------|---------|
| **Temperatura** | 15-28°C | <10°C o >32°C | <5°C o >35°C |
| **Humedad Ambiente** | 40-70% | <30% o >85% | <20% o >95% |
| **Humedad Suelo** | 50-70% | <40% o >80% | <25% o >85% |
| **pH Suelo** | 6.0-7.5 | <5.5 o >8.0 | <5.0 o >8.5 |
| **Radiación Solar** | 200-800 W/m² | <100 | <50 |
| **Lluvia** | 0 mm/h | >5 mm/h | >15 mm/h |

### 2.3 Gestión de Alertas Activas

**Ver Alertas Activas:**

1. Click en sidebar "Alertas"
2. Seleccionar pestaña "Alertas Activas"
3. Tabla muestra alertas disparadas

\`\`\`
Tipo │ Regla          │ Mensaje              │ Ubicación    │ Hora
───────────────────────────────────────────────────────────────
🔴   │ Temperatura    │ Temp > 35°C en zona A│ Parcela Norte│ 14:25
🟡   │ Batería Baja   │ Batería 22% en Est-02│ Parcela Sur  │ 13:45
🔵   │ Riego Activo   │ Sistema riego activo │ Parcela Este │ 14:20
\`\`\`

**Acciones sobre Alertas:**

**1. Resolver Alerta Manual:**
- Click en botón "Resolver" de la fila
- Sistema marca como resuelta
- Se registra en auditoría
- Email de confirmación (opcional)

**2. Ver Detalles:**
- Click en alerta misma
- Muestra:
  - Regla exacta que disparó
  - Valores del sensor en momento
  - Recomendaciones
  - Historial de similar alertas

**3. Tomar Acción Corrective:**

**Si alerta es "Temperatura Alta":**
- ↓ Reducir riego (plantas necesitan menos agua con más calor)
- ↓ Aumentar sombra temporal si disponible
- ↓ Esperar: puede ser pico corto del día
- ↓ Monitorear: si persiste > 4 horas, puede haber riesgo

**Si alerta es "Humedad Baja":**
- ↑ Aumentar riego inmediatamente
- ↑ Revisar si gotero está obstruido
- ↑ Si lluvia próxima: esperar
- ↑ Chequear: humedad suelo también baja?

**Si alerta es "Batería Baja":**
- 🔋 Ir a estación en campo
- 🔋 Reemplazar baterías o cargar
- 🔋 Revisar panel solar limpio (sin polvo)
- 🔋 Registrar en log: hora cambio, quién realizó

### 2.4 Monitoreo del Mapa

**Acceso:**
1. Click "Mapa Interactivo" en sidebar

**Vista:**
\`\`\`
┌─────────────────────────────────────────────────┐
│ [- / +]    MAPA GEOLOCALIZADO                   │
├─────────────────────────────────────────────────┤
│                                                 │
│  Polígono verde = Zona A                       │
│    📍 🟢 = Estación online                     │
│    📍 🔴 = Estación offline                    │
│  Polígono naranja = Zona B                     │
│    📍 🟡 = Estación en warning                 │
│                                                 │
│          [Ampliar región]                       │
└─────────────────────────────────────────────────┘
\`\`\`

**Interacciones:**

1. **Zoom:** Rueda ratón arriba/abajo o botones +/-
2. **Mover:** Click + arrastrar mapa
3. **Hover en marcador:** Muestra nombre + estado
4. **Click en marcador:** Abre popup:
   \`\`\`
   ┌─────────────────────────┐
   │ Estación-01-Zona-A      │
   │ GPS: -13.635, -72.881   │
   │ Estado: 🟢 Online       │
   │ Batería: 85%            │
   │ [Ver sensores] [Cerrar] │
   └─────────────────────────┘
   \`\`\`
5. **Click "Ver sensores":** Abre vista de datos

**Uso Práctico del Mapa:**

- Verificar cobertura: ¿todas las parcelas monitoreadas?
- Detectar problema en estación: ¿por qué offline?
- Planificar riego: ver distribución espacial de humedad
- Análisis comparativo: diferencias norte/sur de zona

### 2.5 Generación de Reportes Básicos

**Acceso:**
1. Desde cualquier vista, buscar botón "Exportar" o "Descargar"
2. Opciones:
   - 📊 **Excel:** Datos tabulares
   - 📄 **PDF:** Reporte formateado
   - 📋 **CSV:** Formato texto (para importar en otros sistemas)

**Pasos:**
\`\`\`
Ejemplo: Exportar datos de zona en últimas 24h

1. Ir a "Gráficos de Sensores"
2. Seleccionar zona: "Zona A - Maíz"
3. Período: "Últimas 24 horas"
4. Click "Exportar"
5. Elegir formato: "Excel"
6. Sistema genera archivo
7. Descarga: "Zona_A_2024-12-17.xlsx"
\`\`\`

**Contenido Típico de Reporte:**

\`\`\`
REPORTE DE MONITOREO - ÑAWPARIY AVANZA
Período: 17/12/2024 00:00 - 23:59
Zona: Parcela Norte - Maíz
Estación: Estación-01-Zona-A

RESUMEN EJECUTIVO
- Temperatura promedio: 23.1°C (normal)
- Humedad promedio: 61% (normal)
- Radiación acumulada: 18.5 MJ/m² (normal)
- Precipitación: 0 mm (sin lluvia)
- Eventos críticos: 0
- Alertas: 2 (resueltas)

DATOS HORARIOS
Hora │ Temp │ Hum │ Rad │ Viento
─────┼──────┼─────┼─────┼─────
00:00│ 18.2 │ 72% │ 0   │ 0
01:00│ 17.8 │ 75% │ 0   │ 0
...
12:00│ 28.3 │ 45% │ 850 │ 12.5
...
23:00│ 20.1 │ 68% │ 0   │ 3.2

ANÁLISIS
- Sin anomalías significativas
- Recomendación: riego normal
\`\`\`

### 2.6 Ejercicio Práctico 2

**Objetivo:** Operar correctamente los datos

**Escenario:**
Temperatura en Zona A subió a 36°C esta tarde. ¿Qué hacer?

**Pasos:**
1. Ingresar a Dashboard
2. Localizar Estación-01-Zona-A
3. Click "Ver Sensores"
4. Verificar temperatura actual
5. Ir a "Gráficos" → ver histórico últimas 24h
6. Ir a "Alertas Activas" → buscar alerta de temperatura
7. Analizar: ¿es pico corto o sostenido?
8. Decidir acción: aumentar riego sí/no
9. Exportar datos de temperatura en Excel
10. Resol ver alerta si procede

**Tiempo:** 30 minutos  
**Verificación:** Captura de pantalla de acción y reporte exportado

---

## SESIÓN 3: ANÁLISIS AVANZADO Y TOMA DE DECISIONES

**Duración:** 2 horas  
**Objetivos:**
- Análisis comparativo de datos
- Detección de patrones
- Toma de decisiones basada en datos
- Casos de uso agrícolas reales

### 3.1 Análisis de Gráficos Históricos

**Acceso:**
1. Click "Gráficos de Sensores"
2. Seleccionar:
   - Zona/Parcela/Estación
   - Sensor específico (temperatura, humedad, etc.)
   - Período

**Interpretación de Gráficos:**

**Gráfico 1: Temperatura en 24 horas**
\`\`\`
30°C┤                ╭─╮
27°C┤              ╭─╯ ╰─╮
24°C┤            ╭─╯     ╰─╮
21°C┤        ╭───╯         ╰───╮
18°C┤──╭────╯                  ╰────╮──
     └─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴─┴
     00 03 06 09 12 15 18 21 24 (horas)

Interpretación:
- Mínimo: 18.2°C (madrugada, ~4am)
- Máximo: 28.3°C (tarde, ~2pm)
- Patrón normal: baja noches, sube midía
- Conclusión: ciclo térmico normal
\`\`\`

**Gráfico 2: Humedad en 24 horas**
\`\`\`
90%┤╭──────────────────────────────────╮
70%┤│      ╭─────╮              ╭────╮│
50%┤│      │     │              │    ││
    └──────┴─────┴──────────────┴────┴┘
     00    06    12             18    24

Interpretación:
- Máxima: noche (rocío, sin evaporación)
- Mínima: tarde (radiación, evaporación máxima)
- Patrón: inversamente proporcional a temperatura
- Conclusión: relación psicométrica normal
\`\`\`

**Gráfico 3: Radiación Solar (MJ/m²)**
\`\`\`
900 W/m²┤              ╭────────╮
600 W/m²┤          ╭───╯        ╰───╮
300 W/m²┤      ╭───╯                ╰───╮
0   W/m²┤──────╯                        ╰──
        └────────────────────────────────
         00   06   12   18   24 (horas)

Interpretación:
- Pico central: medio día (radiación máxima)
- Pico magnitud: según estación (>900 W/m² normal verano)
- Ausencia: noche
- Conclusión: ciclo solar normal, plantas reciben energía
\`\`\`

### 3.2 Comparación de Sensores

**Caso de Uso 1: Detectar Anomalía en Sensor**

Problema: Estación-02 reporta temperatura extrema (50°C) mientras Estación-01 (200m distancia) reporta 24°C. ¿Sensor roto o evento real?

Solución:
1. Ir a "Comparar Sensores"
2. Seleccionar:
   - Zona: ambas estaciones
   - Sensor: temperatura_ambiente
   - Período: últimas 24 horas
3. Gráfico sobrepuesto:
   \`\`\`
   - Línea azul (Est-01): oscila 18-28°C (normal)
   - Línea roja (Est-02): tiene picos a 50°C (anómalo)
   \`\`\`
4. Conclusión: Sensor probablemente roto o mal calibrado
5. Acción: enviar técnico a revisar Est-02

**Caso de Uso 2: Correlación Temperatura-Humedad**

Pregunta: ¿Hay relación entre temperatura y humedad?

Solución:
1. Comparar Sensores
2. Seleccionar:
   - Ambos: temperatura_ambiente Y humedad_ambiente
   - Período: 1 semana
3. Análisis:
   \`\`\`
   Si temperatura sube → humedad baja (relación inversa ✓)
   Razón: aire caliente tiene más capacidad de contener agua
   Implicación: riego manual necesario cuando sube temperatura
   \`\`\`

**Caso de Uso 3: Impacto de Riego**

Pregunta: ¿Mi riego es efectivo?

Solución:
1. Registrar: cuándo se activó riego (ej: 6am-8am)
2. Comparar Sensores:
   - Humedad suelo vs humedad ambiente
   - Período: 24 horas incluyendo riego
3. Análisis:
   \`\`\`
   Antes riego (6am): humedad suelo 45%
   Después riego (8:30am): humedad suelo 65% (+20%)
   Conclusión: riego muy efectivo
   
   Alterna:
   Antes riego: 45%
   Después riego: 48% (+3%) → riego insuficiente/filtración
   \`\`\`

### 3.3 Toma de Decisiones Agrícolas

**Decisión 1: ¿Cuándo Regar?**

Datos a considerar:
- Humedad suelo actual (objetivo: 50-70%)
- Pronóstico lluvia próximas horas
- Temperatura actual (riego intenso con calor)
- Etapa de cultivo (floracion vs crecimiento)

Proceso de decisión:
\`\`\`
Paso 1: Revisar humedad suelo actual
  ↓
Si < 40%: REGAR INMEDIATAMENTE
Si 40-50%: Riego pronto
Si 50-70%: Riego normal
Si > 70%: No regar, esperar

Paso 2: Revisar pronóstico lluvia
  ↓
Si lluvia próximas 3h: RETRASAR riego
Si sin lluvia próximos días: ADELANTAR riego

Paso 3: Considerar temperatura
  ↓
Si temp > 30°C: riego temprano (4-6am)
Si temp normal: riego flexible

Paso 4: Ejecutar decisión
  ↓
Activar/desactivar sistema de riego
Registrar en log: hora, cantidad, tipo
\`\`\`

**Decisión 2: ¿Cultivo en Riesgo?**

Indicadores de alerta:
- Temperatura < 5°C: riesgo de helada
- Temperatura > 35°C: estrés térmico
- Humedad suelo < 30%: sequía
- pH < 5.5 o > 8.0: toxicidad
- Radiación solar muy baja: falta luz (hongos)

Acciones ante riesgo:
\`\`\`
Helada (T < 5°C):
- Riego: aumentar (agua retiene calor)
- Cobertura: si disponible, cubrir plantas
- Monitoreo: cada 2 horas
- Llamar: técnico agrónomo

Estrés térmico (T > 35°C):
- Riego: muy aumentado
- Sombra: instalar malla sombra si posible
- Horario riego: temprano antes calor
- Monitoreo: cada 1-2 horas

Sequía (humedad suelo < 30%):
- Riego: máximo diario
- Sistema goteo: revisar no obstruido
- Alternativa: riego manual si goteo falla
- Monitoreo: contínuo hasta recuperación
\`\`\`

**Decisión 3: ¿Aplicar Fertilizantes o Pesticidas?**

Factores:
- Nutrientes en suelo (N, P, K)
- Humedad suelo (ideal: 50-70% para absorción)
- Temperatura (ideal: 20-28°C)
- Lluvia próxima (lavarí a químicos)

Recomendaciones:
\`\`\`
ANTES de aplicar fertilizante/pesticida:

1. Revisar datos de 3 días previos:
   - ¿Humedad suelo entre 50-70%? → SÍ aplicar
   - ¿Humedad < 50%? → Esperar riego primero
   - ¿Humedad > 70%? → Esperar a drenar

2. Revisar pronóstico lluvia:
   - ¿Lluvia próximas 24h? → Esperar lluvia pase
   - ¿Sin lluvia 5+ días? → Aplicar ahora

3. Revisar temperatura:
   - ¿Entre 15-30°C? → Óptimo, aplicar
   - ¿< 15°C? → Plantas durmidas, posponer
   - ¿> 35°C? → Riesgo quemadura, esperar tarde

4. Aplicar según protocolo técnico
   - Registrar: fecha, hora, producto, dosis
   - Monitorear: síntomas próximos 3 días
\`\`\`

### 3.4 Reportes Avanzados

**Reporte Tipo 1: Análisis Semanal**

\`\`\`
REPORTE SEMANAL DE MONITOREO
Semana: 11-17 Diciembre 2024
Zona: Parcela Norte - Maíz

TEMPERATURAS
- Promedio: 23.4°C ✓ (normal)
- Máxima: 28.9°C
- Mínima: 16.2°C
- Desviación: 2.1°C (estable)
- Días con estrés: 0 ✓

HUMEDAD SUELO
- Promedio: 58.3% ✓ (óptimo)
- Máxima: 72.1%
- Mínima: 42.8%
- Riego activado: 4 veces
- Duración promedio: 2.5 horas

RADIACIÓN
- Acumulada: 132.5 MJ/m²
- Promedio diario: 18.9 MJ/m²
- Días nublados: 1/7 (15%)
- Conclusión: energía suficiente ✓

EVENTOS IMPORTANTES
- Lluvia: 12mm (14-15 Dic)
- Alertas: 0 críticas, 2 medias (resueltas)
- Cambios: ninguno significativo

RECOMENDACIONES
✓ Mantener riego actual
✓ Aplicar fertilizante cuando humedad > 55%
✓ Próximo análisis: 24 de Diciembre
\`\`\`

**Reporte Tipo 2: Comparación Parcelas**

\`\`\`
REPORTE COMPARATIVO - ZONA A
Período: Última semana
Parcelas: Norte vs Sur

                 NORTE    SUR    DIFERENCIA
Temp promedio:   23.4°C  24.1°C    +0.7°C
Humedad prom:    58.3%   61.2%     +2.9%
Radiación:       132.5   125.3     -5.5%
pH suelo:        6.8     6.5       -0.3

ANÁLISIS
- Parcela Norte: condiciones ideales
- Parcela Sur: ligeramente más húmeda, menos radiación
- Probable causa: sombreo por árboles (sur)
- Recomendación: riego parcela norte más frecuente
\`\`\`

### 3.5 Ejercicio Práctico 3

**Objetivo:** Análisis completo de caso agrícola

**Escenario:** 
Es Lunes por la mañana. Revisas datos de fin de semana en Parcela Norte:
- Sábado: temperatura subió a 33°C
- Domingo: lluvia 15mm
- Hoy lunes: humedad suelo 62%, temperatura 22°C

**Preguntas:**
1. ¿Necesito riego hoy lunes?
2. ¿Hubo algún problema el sábado?
3. ¿Qué pasó biológicamente con lluvia?
4. ¿Qué acciones tomar esta semana?

**Pasos:**
1. Acceder a Gráficos → Parcela Norte
2. Visualizar datos sábado-domingo-lunes
3. Analyar: antes lluvia (29% humedad), después (65%)
4. Comparar: temperatura máxima vs histórico
5. Responder preguntas (20 minutos)
6. Escribir plan de acción (10 minutos)
7. Generar reporte PDF con datos

**Tiempo:** 45 minutos  
**Verificación:** Reporte PDF con análisis y plan de acción

---

## EJERCICIOS PRÁCTICOS

### Ejercicio 1: Básico - Familiarización (20 min)
- Objetivo: conocer interfaz
- Tarea: explorar todas las secciones del dashboard
- Validación: captura de pantalla de cada módulo

### Ejercicio 2: Intermedio - Gestión de Alertas (30 min)
- Objetivo: responder correctamente a alertas
- Tarea: simular alerta temperatura y tomar acción
- Validación: documentar decisión tomada

### Ejercicio 3: Avanzado - Análisis de Datos (45 min)
- Objetivo: análisis completo con decisión
- Tarea: scenario agrícola real con datos
- Validación: reporte con conclusiones

### Ejercicio 4: Experto - Comparación de Opciones (60 min)
- Objetivo: evaluación de opciones de riego
- Tarea: comparar 2 estrategias, elegir mejor
- Validación: justificación técnica de decisión

---

## EVALUACIÓN Y CERTIFICACIÓN

### Criterios de Evaluación

**Conocimiento (40%)**
- Entender arquitectura del sistema
- Explicar conceptos: zona, parcela, estación, sensor
- Interpretar gráficos y datos

**Habilidades Prácticas (40%)**
- Navegar interfaz correctamente
- Generar reportes
- Responder a alertas adecuadamente
- Tomar decisiones basadas en datos

**Actitud (20%)**
- Participación en sesiones
- Preguntas constructivas
- Disposición a aprender

### Test de Conocimiento (30 min)

**Preguntas Tipo:**

1. **¿Qué rango es temperatura óptima para cultivos?**
   a) 10-20°C
   b) 15-28°C ✓
   c) 25-35°C
   d) 30-40°C

2. **Humedad suelo está 35%. ¿Qué hacer?**
   a) Esperar, normal
   b) Riego suave
   c) Riego inmediato ✓
   d) No riego, esperar lluvia

3. **¿Qué significa alerta en rojo (crítica)?**
   a) Información
   b) Advertencia
   c) Acción urgente requerida ✓
   d) Error del sistema

4. **¿Cuál es la relación temperatura-humedad?**
   a) Directa proporcional
   b) Inversa proporcional ✓
   c) Sin relación
   d) Variable según estación

5. **¿Cada cuánto se actualizan datos?**
   a) Cada hora
   b) Cada 15 minutos ✓
   c) Cada 30 minutos
   d) Tiempo real contínuo

### Proyecto Final

**Objetivo:** Demostrar dominio práctico completo

**Proyecto:**
Crear plan de riego optimizado para parcela asignada durante 1 semana

**Entregables:**
1. Análisis de datos históricos (7 días previos)
2. Cuadro de decisiones: días/horarios/cantidades de riego
3. Justificación técnica para cada decisión
4. Reporte con gráficos
5. Presentación oral (5 minutos)

**Rúbrica:**
- Correcta interpretación datos: 30%
- Decisiones agrícolas acertadas: 30%
- Documentación clara: 20%
- Presentación: 20%

### Certificación

**Certificado de Usuario:**
- Válido por 1 año
- Requisitos:
  * Asistencia 100% a sesiones
  * Aprobación test (≥70%)
  * Aprobación proyecto final (≥70%)
- Beneficios:
  * Acceso prioritario a soporte
  * Descuento en capacitación avanzada
  * Reconocimiento público en sistema

---

## APÉNDICES

### A. Glosario de Términos

- **IoT:** Internet of Things (Internet de las Cosas)
- **Estación:** Dispositivo de monitoreo con múltiples sensores
- **Sensor:** Instrumento que mide magnitud física
- **Umbral:** Valor límite que dispara alerta
- **Dashboard:** Panel de control principal
- **Parcela:** Subdivisión de zona para cultivo
- **Zona:** Área grande monitoreada

### B. URLs y Accesos

- **Sistema:** https://[DOMINIO]
- **Soporte:** soporte@cesal.org
- **Manual:** [link a PDF]
- **Videos:** [link a YouTube]

### C. Contactos de Emergencia

- **Soporte técnico:** +51 XX XXXXXXXX
- **Emergencia agrícola:** +51 XX XXXXXXXX
- **Admin del sistema:** admin@cesal.org

---

**Fin de Materiales de Capacitación - Versión 3.0**  
**Fecha:** Diciembre 2024  
**Próxima actualización:** Junio 2025

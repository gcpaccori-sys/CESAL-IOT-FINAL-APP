# Sistema de Alertas - Guía de Configuración

## Descripción General

El sistema de alertas IOT permite monitorear automáticamente los datos de sensores y generar notificaciones cuando se detectan condiciones anormales. El sistema evalúa las condiciones cada 10 minutos y envía emails automáticos cuando se activan las alertas.

## Características Principales

- ✅ Evaluación automática cada 10 minutos
- ✅ 12 alertas predefinidas (heladas, temperatura alta, humedad, etc.)
- ✅ Configuración flexible de umbrales y condiciones
- ✅ Notificaciones por email con plantillas HTML profesionales
- ✅ Debounce para evitar alertas duplicadas
- ✅ Historial completo de evaluaciones
- ✅ Estadísticas detalladas por categoría y severidad
- ✅ Interfaz web para gestión CRUD de alertas

## Instalación

### 1. Ejecutar Script de Base de Datos

\`\`\`bash
# Desde el directorio raíz del proyecto
mysql -u usuario -p nombre_base_datos < scripts/create_alert_system.sql
\`\`\`

Este script creará:
- Tabla `alertas_configuradas` (reglas de alerta)
- Tabla `alertas_evaluaciones` (historial de evaluaciones)
- Tabla `alertas_emails_log` (log de emails enviados)
- 12 alertas predefinidas
- Vistas para consultas optimizadas

### 2. Configurar Variables de Entorno (Opcional)

Para personalizar el remitente de emails, agregar al archivo `.env`:

\`\`\`env
SMTP_FROM_EMAIL=alertas@tudominio.com
SMTP_FROM_NAME=Sistema de Alertas IOT
\`\`\`

### 3. Configurar Cron Job

El sistema requiere un cron job que ejecute la evaluación cada 10 minutos:

\`\`\`bash
# Editar crontab
crontab -e

# Agregar esta línea (ajustar la ruta según tu instalación)
*/10 * * * * /usr/bin/php /var/www/html/api-v3/cron/evaluate-alerts.php >> /var/log/alert-evaluation.log 2>&1
\`\`\`

**Verificar que el cron está funcionando:**

\`\`\`bash
# Ver logs del cron
tail -f /var/log/alert-evaluation.log

# Ejecutar manualmente para probar
php /var/www/html/api-v3/cron/evaluate-alerts.php
\`\`\`

## Configuración de Emails

### Opción 1: PHP mail() (Por defecto)

El sistema usa la función `mail()` de PHP por defecto. Asegúrate de que tu servidor tenga configurado un MTA (Mail Transfer Agent) como Postfix o Sendmail.

**Verificar configuración:**

\`\`\`bash
# Verificar que mail() funciona
php -r "mail('test@example.com', 'Test', 'Test message');"

# Ver logs de mail
tail -f /var/log/mail.log
\`\`\`

### Opción 2: SMTP Externo (Recomendado para producción)

Para usar un servicio SMTP externo (Gmail, SendGrid, etc.), modificar `EmailService.php`:

\`\`\`php
// Instalar PHPMailer
composer require phpmailer/phpmailer

// Modificar EmailService.php para usar SMTP
\`\`\`

## Uso del Sistema

### Acceder a la Interfaz Web

1. Navegar a la sección "Alertas" en el dashboard
2. Ver las pestañas:
   - **Alertas Configuradas**: Gestionar reglas de alerta (CRUD)
   - **Alertas Generadas**: Ver historial de alertas activadas
   - **Estadísticas**: Métricas del sistema

### Crear una Nueva Alerta

1. Click en "Nueva Alerta"
2. Completar el formulario:
   - **Nombre**: Identificador de la alerta
   - **Categoría**: CLIMATICA, SUELO, NUTRIENTE, ENFERMEDAD, SISTEMA
   - **Campo del Sensor**: temp_ambiente, humedad_suelo, ph, etc.
   - **Operador**: >, <, >=, <=, =, !=, BETWEEN
   - **Valor Umbral**: Valor que dispara la alerta
   - **Severidad**: INFO, LOW, MEDIUM, HIGH, CRITICAL
   - **Duración Mínima**: Tiempo que debe persistir la condición
   - **Debounce**: Tiempo mínimo entre alertas similares
   - **Email**: Activar/desactivar notificaciones
   - **Emails Destino**: Lista de correos para notificar

3. Click en "Guardar"

### Evaluar Alertas Manualmente

Además del cron automático, puedes evaluar alertas manualmente:

1. En la interfaz web, click en "Evaluar Ahora"
2. O ejecutar desde línea de comandos:

\`\`\`bash
php /var/www/html/api-v3/cron/evaluate-alerts.php
\`\`\`

### Resolver Alertas

1. En la pestaña "Alertas Generadas"
2. Click en "Resolver" en la alerta deseada
3. Agregar notas de resolución (opcional)

## Alertas Predefinidas

El sistema incluye 12 alertas predefinidas:

| Nombre | Categoría | Condición | Severidad |
|--------|-----------|-----------|-----------|
| Helada Severa | CLIMATICA | temp_ambiente <= 4°C | CRITICAL |
| Temperatura Alta Extrema | CLIMATICA | temp_ambiente >= 33°C | HIGH |
| Humedad Ambiente Baja | CLIMATICA | humedad_ambiente < 30% | MEDIUM |
| Humedad Ambiente Alta | CLIMATICA | humedad_ambiente > 90% | MEDIUM |
| Humedad Suelo Baja Crítica | SUELO | humedad_suelo < 20% | HIGH |
| Humedad Suelo Excesiva | SUELO | humedad_suelo > 60% | HIGH |
| pH Suelo Ácido | SUELO | ph < 5.5 | MEDIUM |
| pH Suelo Alcalino | SUELO | ph > 7.5 | MEDIUM |
| Conductividad Alta | SUELO | conductividad > 1500 | HIGH |
| Nitrógeno Bajo | NUTRIENTE | nitrogeno < 20 | MEDIUM |
| Batería Baja | SISTEMA | nivel_bateria < 20% | LOW |
| Señal Débil | SISTEMA | intensidad_senal < 30% | LOW |

## API Endpoints

### Alertas Configuradas

\`\`\`bash
# Listar alertas configuradas
GET /api/v3/alerts/configured

# Obtener alerta específica
GET /api/v3/alerts/configured/{id}

# Crear alerta
POST /api/v3/alerts/configured/create

# Actualizar alerta
PUT /api/v3/alerts/configured/{id}

# Eliminar alerta
DELETE /api/v3/alerts/configured/{id}
\`\`\`

### Alertas Generadas

\`\`\`bash
# Listar alertas generadas
GET /api/v3/alerts/list?status=active

# Alertas activas
GET /api/v3/alerts/active

# Resolver alerta
PUT /api/v3/alerts/{id}/resolve

# Reconocer alerta
PUT /api/v3/alerts/{id}/acknowledge
\`\`\`

### Evaluación y Estadísticas

\`\`\`bash
# Evaluar alertas manualmente
POST /api/v3/alerts/evaluate

# Obtener estadísticas
GET /api/v3/alerts/statistics
\`\`\`

## Troubleshooting

### Los emails no se envían

1. Verificar configuración de PHP mail():
\`\`\`bash
php -i | grep sendmail_path
\`\`\`

2. Revisar logs de email:
\`\`\`bash
tail -f /var/log/mail.log
\`\`\`

3. Verificar tabla `alertas_emails_log`:
\`\`\`sql
SELECT * FROM alertas_emails_log ORDER BY fecha_envio DESC LIMIT 10;
\`\`\`

### El cron no se ejecuta

1. Verificar que el cron está configurado:
\`\`\`bash
crontab -l
\`\`\`

2. Verificar permisos del script:
\`\`\`bash
chmod +x /var/www/html/api-v3/cron/evaluate-alerts.php
\`\`\`

3. Revisar logs del sistema:
\`\`\`bash
grep CRON /var/log/syslog
\`\`\`

### Las alertas no se generan

1. Verificar que hay alertas activas:
\`\`\`sql
SELECT * FROM alertas_configuradas WHERE activo = 1;
\`\`\`

2. Verificar que hay datos de sensores:
\`\`\`sql
SELECT COUNT(*) FROM datos_sensores WHERE fecha_envio >= DATE_SUB(NOW(), INTERVAL 7 DAY);
\`\`\`

3. Ejecutar evaluación manual y revisar logs:
\`\`\`bash
php /var/www/html/api-v3/cron/evaluate-alerts.php
\`\`\`

## Mantenimiento

### Limpiar Historial Antiguo

\`\`\`sql
-- Eliminar evaluaciones de más de 30 días
DELETE FROM alertas_evaluaciones WHERE fecha_evaluacion < DATE_SUB(NOW(), INTERVAL 30 DAY);

-- Eliminar logs de email de más de 90 días
DELETE FROM alertas_emails_log WHERE fecha_envio < DATE_SUB(NOW(), INTERVAL 90 DAY);
\`\`\`

### Monitorear Rendimiento

\`\`\`sql
-- Ver alertas más activas
SELECT 
    ac.nombre,
    COUNT(ae.id) as total_evaluaciones,
    SUM(ae.condicion_cumplida) as condiciones_cumplidas
FROM alertas_configuradas ac
LEFT JOIN alertas_evaluaciones ae ON ac.id = ae.alerta_configurada_id
WHERE ae.fecha_evaluacion >= DATE_SUB(NOW(), INTERVAL 7 DAY)
GROUP BY ac.id
ORDER BY total_evaluaciones DESC;
\`\`\`

## Soporte

Para problemas o preguntas sobre el sistema de alertas, revisar:
- Logs del cron: `/var/log/alert-evaluation.log`
- Logs de PHP: `/var/log/php-errors.log`
- Tabla de errores: `alertas_emails_log`

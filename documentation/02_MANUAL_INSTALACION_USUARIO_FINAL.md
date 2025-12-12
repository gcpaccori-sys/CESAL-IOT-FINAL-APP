# MANUAL DE INSTALACIÓN Y USUARIO FINAL

**Sistema:** ÑAWPARIY AVANZA - Monitoreo Agroclimático IoT  
**Versión:** 3.0  
**Fecha:** Diciembre 2024  
**Público Objetivo:** Administradores del Sistema y Usuarios Finales

---

## TABLA DE CONTENIDOS

1. [Requisitos Previos](#requisitos-previos)
2. [Instalación del Sistema](#instalación-del-sistema)
3. [Configuración Inicial](#configuración-inicial)
4. [Manual de Usuario Final](#manual-de-usuario-final)
5. [Solución de Problemas](#solución-de-problemas)
6. [Contacto y Soporte](#contacto-y-soporte)

---

## REQUISITOS PREVIOS

### Hardware Requerido

**Para el Servidor Backend:**
- Procesador: Intel i5 / AMD Ryzen 5 o superior
- RAM: Mínimo 4GB (recomendado 8GB)
- Almacenamiento: 100GB SSD mínimo
- Red: Conexión a Internet de mínimo 10Mbps estable
- Sistema Operativo: Linux (CentOS/Ubuntu) o Windows Server

**Para Estaciones de Monitoreo:**
- Microcontrolador: Arduino/ESP32
- Sensores múltiples (temperatura, humedad, radiación, etc.)
- Módulo de comunicación GSM/4G
- Batería recargable + panel solar (recomendado)
- Caja IP67 para protección exterior

**Para Usuarios Finales:**
- Computadora o laptop con navegador moderno
- Tablet/Smartphone con navegador moderno
- Conexión a Internet (mínimo 2Mbps)

### Software Requerido

**Backend:**
- PHP 7.4+ (recomendado 8.0+)
- MySQL 5.7+ o MariaDB 10.3+
- Composer (gestor de dependencias PHP)
- cURL habilitado
- OpenSSL

**Frontend:**
- Node.js 16+
- npm o pnpm
- Navegadores soportados:
  - Chrome 90+
  - Firefox 88+
  - Safari 14+
  - Edge 90+

**Infraestructura:**
- Git para control de versiones
- Servidor web (Apache/Nginx)
- SSL/TLS certificado
- Acceso SSH al servidor

---

## INSTALACIÓN DEL SISTEMA

### Paso 1: Preparación del Servidor

\`\`\`bash
# Conectarse al servidor (SSH)
ssh usuario@[IP_SERVIDOR]

# Actualizar el sistema
sudo apt update && sudo apt upgrade -y

# Instalar dependencias básicas
sudo apt install -y curl wget git curl zip unzip
\`\`\`

### Paso 2: Instalación de PHP y MySQL

\`\`\`bash
# Instalar PHP 8.0 con extensiones necesarias
sudo apt install -y php8.0 php8.0-mysql php8.0-curl php8.0-json php8.0-xml php8.0-mbstring

# Instalar MySQL Server
sudo apt install -y mysql-server

# Iniciar servicios
sudo systemctl start mysql
sudo systemctl enable mysql

# Verificar versiones instaladas
php -v
mysql --version
\`\`\`

### Paso 3: Configuración de Base de Datos

\`\`\`bash
# Acceder a MySQL
mysql -u root -p

# En la consola MySQL, ejecutar:
CREATE DATABASE cesal_api_v3 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'cesal_user'@'localhost' IDENTIFIED BY 'CONTRASEÑA_SEGURA';
GRANT ALL PRIVILEGES ON cesal_api_v3.* TO 'cesal_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
\`\`\`

### Paso 4: Despliegue del Backend API

\`\`\`bash
# Clonar repositorio del backend
cd /var/www
git clone https://github.com/CESAL/cesal-api-v3.git
cd cesal-api-v3

# Instalar dependencias PHP
composer install

# Copiar archivo de configuración
cp .env.example .env

# Generar clave de aplicación
php artisan key:generate

# Ejecutar migraciones de base de datos
mysql -u cesal_user -p cesal_api_v3 < database/cesal_api_v3_complete.sql
\`\`\`

**Contenido del archivo .env:**
\`\`\`
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=cesal_api_v3
DB_USERNAME=cesal_user
DB_PASSWORD=CONTRASEÑA_SEGURA

API_URL=http://[IP_SERVIDOR]/api/v3
CORS_ORIGINS=http://localhost:3000,https://[DOMINIO_APP]

JWT_SECRET=SECRETO_JWT_ALEATORIO
JWT_EXPIRE=86400

MAIL_DRIVER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=correo@cesal.org
MAIL_PASSWORD=CONTRASEÑA_APLICACION
MAIL_FROM=alertas@cesal.org
\`\`\`

### Paso 5: Configuración de Servidor Web (Nginx)

\`\`\`bash
# Instalar Nginx
sudo apt install -y nginx

# Crear configuración para la API
sudo nano /etc/nginx/sites-available/cesal-api

# Contenido:
server {
    listen 80;
    server_name [IP_SERVIDOR];
    
    root /var/www/cesal-api-v3/public;
    index index.php;
    
    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }
    
    location ~ \.php$ {
        fastcgi_pass unix:/run/php/php8.0-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }
}

# Habilitar sitio
sudo ln -s /etc/nginx/sites-available/cesal-api /etc/nginx/sites-enabled/
sudo systemctl restart nginx
\`\`\`

### Paso 6: Despliegue del Frontend (React/Next.js)

\`\`\`bash
# Clonar repositorio del frontend
cd /var/www
git clone https://github.com/CESAL/cesal-dashboard-v3.git
cd cesal-dashboard-v3

# Instalar dependencias Node
npm install
# O usar pnpm:
pnpm install

# Crear archivo .env.local
cat > .env.local << EOF
NEXT_PUBLIC_API_URL=http://[IP_SERVIDOR]/api/v3
NEXT_PUBLIC_APP_NAME=ÑAWPARIY AVANZA
NEXT_PUBLIC_VERSION=3.0
EOF

# Compilar la aplicación
npm run build
# O:
pnpm build

# Iniciar servidor
npm start
# O en producción con PM2:
npm install -g pm2
pm2 start "npm start" --name "cesal-dashboard"
pm2 save
\`\`\`

### Paso 7: Configuración de SSL/TLS (Certificado)

\`\`\`bash
# Instalar Certbot para Let's Encrypt
sudo apt install -y certbot python3-certbot-nginx

# Obtener certificado
sudo certbot certonly --nginx -d [DOMINIO]

# Auto-renovación
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
\`\`\`

---

## CONFIGURACIÓN INICIAL

### 1. Acceso al Sistema por Primera Vez

**URL de Acceso:**
\`\`\`
http://[IP_SERVIDOR]:3000
O
https://[DOMINIO_PERSONALIZADO]
\`\`\`

**Credenciales por Defecto (Admin):**
\`\`\`
Email: admin@cesal.org
Contraseña: CESAL2024Admin!
\`\`\`

⚠️ **IMPORTANTE:** Cambiar contraseña del admin inmediatamente después del primer acceso.

### 2. Creación de Usuarios Iniciales

**Procedimiento:**
1. Ingresar con usuario Admin
2. Ir a "Administración" → "Equipo"
3. Click en "+ Nuevo Usuario"
4. Completar formulario:
   - Nombre completo
   - Email único
   - Nivel de acceso (Admin, Operador, Visualizador)
5. Sistema envía email de bienvenida con contraseña temporal
6. Usuario cambia contraseña en primer login

**Recomendado crear usuarios por rol:**
- 1-2 Administradores (gestión completa)
- 3-5 Operadores (gestión técnica)
- 10-15 Visualizadores (consulta datos)

### 3. Configuración de Zonas Iniciales

**Procedimiento:**
1. Admin accede a "Gestión de Datos" → "Zonas"
2. Click "+ Nueva Zona"
3. Ingresar datos:
   - **Nombre:** "Parcela Ñawpariy - Apurímac"
   - **Cultivo:** Palta/Maíz/Quinua (según corresponda)
   - **Área:** En hectáreas
   - **Altitud:** Metros sobre el nivel del mar
   - **Ubicación:** Descripción geográfica
4. Marcar en mapa: mínimo 3 puntos para crear polígono
5. Guardar zona

### 4. Registro de Estaciones de Monitoreo

**Procedimiento:**
1. Ir a "Gestión de Datos" → "Estaciones"
2. Click "+ Nueva Estación"
3. Formulario:
   - **Nombre:** "Estación-01-Zona-A"
   - **Código:** Código técnico del hardware
   - **Parcela:** Seleccionar parcela
   - **GPS:** Clickear en mapa para ubicación exacta
   - **Tipo de Sensores:** Seleccionar sensores disponibles
4. Guardar
5. Sistema valida conectividad automáticamente

### 5. Configuración de Alertas

**Procedimiento:**
1. Admin accede a "Alertas" → "Alertas Configuradas"
2. Click "+ Nueva Alerta"
3. Configurar alerta de ejemplo:
   - **Nombre:** "Temperatura Alta - Zona A"
   - **Sensor:** temperatura_ambiente
   - **Operador:** >
   - **Umbral:** 35°C
   - **Severidad:** HIGH
   - **Aplicar a:** Todas las parcelas
   - **Notificación email:** Activado
   - **Destinatarios:** admin@cesal.org
4. Guardar alerta
5. Sistema comienza a evaluar automáticamente

---

## MANUAL DE USUARIO FINAL

### Acceso y Login

**Paso 1: Abrir navegador**
- Ingresar URL: `https://[DOMINIO_O_IP]`
- Esperar carga del sistema

**Paso 2: Ingresar credenciales**
\`\`\`
Email: [tu_email@cesal.org]
Contraseña: [contraseña_asignada]
\`\`\`

**Paso 3: Dashboard principal**
- Sistema muestra panel con todas las estaciones activas
- Información en tiempo real de sensores
- Alertas activas (si las hay)

### Navegación Básica

**Sidebar izquierdo:**
- **PRINCIPAL:** Dashboard, Mapa, Alertas
- **GESTIÓN DE DATOS:** Zonas, Parcelas, Estaciones (si tiene permisos)
- **ANÁLISIS:** Gráficos, Comparación de sensores
- **ADMINISTRACIÓN:** (solo Admins) Usuarios, Permisos, Auditoría

**Menú superior derecha:**
- Reloj en vivo con última actualización
- Nombre de usuario logeado
- Opción de cambiar contraseña
- Salir (logout)

### Tareas Comunes

#### Tarea 1: Ver Datos en Tiempo Real

1. Desde Dashboard, ver tarjetas de estaciones
2. Cada tarjeta muestra:
   - Nombre de estación
   - Número de sensores
   - Estado (Online/Offline/Warning)
   - Batería
   - Última lectura
3. Click en tarjeta → Ver sensores específicos
4. Usar botón "Actualizar" para refrescar datos

#### Tarea 2: Visualizar Datos en Mapa

1. Click en "Mapa Interactivo"
2. Mapa muestra:
   - Zonas como polígonos coloreados
   - Estaciones como marcadores azules/rojos
3. Zoom: scroll ratón o botones +/-
4. Hover en marcador: muestra información
5. Click en marcador: detalles completos

#### Tarea 3: Ver Alertas Activas

1. Click en "Alertas"
2. Pestaña "Alertas Activas" lista todas las actuales
3. Información por alerta:
   - Regla que disparó
   - Severidad (color)
   - Mensaje descriptivo
   - Ubicación (zona/parcela/estación)
   - Hora de disparo
4. Click "Resolver" para marcar como resuelta
5. Se registra en auditoría

#### Tarea 4: Análisis de Gráficos

1. Click en "Gráficos de Sensores"
2. Sistema carga histórico de 24 horas
3. Gráfico interactivo:
   - Hover en línea → muestra valor exacto
   - Zoom: clickear + arrastra área
   - Descargar: botón derecha menú
4. Filtros:
   - Cambiar período (24h, 7d, 30d, personalizado)
   - Seleccionar otro sensor
   - Cambiar escala

#### Tarea 5: Comparar Múltiples Sensores

1. Click en "Comparar Sensores"
2. Seleccionar primera zona/parcela
3. Elegir sensores a comparar (checkbox múltiple)
4. Gráfico muestra líneas sobrepuestas
5. Útil para: detectar correlaciones, validar sensores

#### Tarea 6: Generar Reportes

1. En cualquier vista, buscar botón "Exportar" o "Descargar"
2. Opciones:
   - PDF: reporte formateado
   - Excel: datos tabulares
   - CSV: formato texto
3. Datos incluyen período, filtros aplicados, conclusiones

### Interpretación de Indicadores

**Estados de Estación:**
- 🟢 **Online:** Conectada, enviando datos regularmente
- 🔴 **Offline:** Sin comunicación > 30 minutos
- 🟡 **Warning:** Batería baja o señal débil

**Severidad de Alertas:**
- 🔵 **Info:** Notificación informativa
- 🟢 **Baja:** Condición anómala, requiere revisión
- 🟡 **Media:** Problema moderado, actuar pronto
- 🔴 **Alta:** Problema serio, actuar inmediatamente
- ⚫ **Crítica:** Emergencia agrícola, intervención urgente

**Colores de Datos:**
- Verde: Valores normales/óptimos
- Amarillo: Valores en advertencia
- Rojo: Valores críticos/fuera de rango

---

## SOLUCIÓN DE PROBLEMAS

### Problema 1: No puede conectar a la aplicación

**Síntomas:** Error "Conexión rehusada" o timeout

**Soluciones:**
1. Verificar URL correcta (https, no http si SSL está activado)
2. Verificar conexión a Internet
3. Verificar firewall del navegador (extensiones)
4. Limpiar caché: Ctrl+Shift+Supr (Chrome)
5. Intentar con navegador diferente
6. Si es red empresarial: contactar IT

### Problema 2: Error de login - Credenciales inválidas

**Síntomas:** "Email o contraseña incorrectos"

**Soluciones:**
1. Verificar CAPS LOCK esté desactivado
2. Verificar espacio al inicio/fin de email
3. Verificar que sea el email correcto asignado
4. Click "Olvide contraseña" → restablecer
5. Contactar administrador si correo no registrado

### Problema 3: Datos no se actualizan

**Síntomas:** Sensores muestran datos antiguos, botón "Actualizar" no funciona

**Soluciones:**
1. Esperar: datos se actualizan automáticamente cada 5 minutos
2. Click botón "Actualizar" manual
3. Recargar página (F5)
4. Verificar conexión estación:
   - Entrar a "Estaciones"
   - Estado debe ser "Online"
   - Si es "Offline": revisar batería y cobertura GSM
5. Contactar técnico: puede haber problema en hardware

### Problema 4: No ve módulo o opción

**Síntomas:** Falta una pestaña en menú o no puede hacer algo

**Soluciones:**
1. Verificar nivel de acceso:
   - Admin: acceso total
   - Operador: puede CRUD zonas/parcelas/estaciones
   - Visualizador: solo lectura
2. Contactar administrador: puede necesitar permisos adicionales
3. Si Admin: revisar "Control de Acceso" → verificar permisos

### Problema 5: Alerta no se dispara pese a cumplir condiciones

**Síntomas:** Sensor superó umbral pero no hay alerta

**Soluciones:**
1. Verificar que alerta esté habilitada:
   - Ir a "Alertas Configuradas"
   - Buscar alerta
   - Checkbox "Activo" debe estar marcado
2. Verificar duración mínima:
   - Algunos umbrales requieren X minutos sostenidos
   - Revisión de histórico puede mostrar picos cortos
3. Verificar ventana de evaluación:
   - Alerta solo evalúa datos últimas 24h (configurable)
4. Revisar auditoría: si se disparó/resolvió antes
5. Contactar técnico: problema potencial en evaluación

### Problema 6: Email de alerta no llega

**Síntomas:** Alerta se dispara pero no recibe email

**Soluciones:**
1. Verificar email correcto configurado:
   - Ir a "Alertas Configuradas"
   - Click en alerta
   - Verificar campo "Emails destinatarios"
   - Revisar si email está en spam
2. Enviar prueba:
   - Usar botón "Enviar email de prueba"
   - Confirmar recepción
3. Verificar SMTP:
   - Contactar administrador: puede haber problema servidor email
4. Cambiar email si es necesario:
   - Editar alerta
   - Guardar nuevamente

---

## CONTACTO Y SOPORTE

**Información General:**
- **Organización:** CESAL
- **Proyecto:** ÑAWPARIY AVANZA
- **Financiamiento:** AECID
- **Ubicación:** Corredor Abancay-Aymaraes, Apurímac, Perú

**Contacto Técnico:**
- **Email:** soporte@cesal.org
- **Teléfono:** +51 (XX) XXXXXXXX
- **Horario:** Lunes-Viernes 8am-5pm (Hora Perú)

**Información en Línea:**
- **Wiki:** [link a documentación en línea]
- **Video tutoriales:** [link a YouTube]
- **FAQ:** [link a preguntas frecuentes]

**Reporte de Bugs:**
- Crear ticket en sistema de soporte
- Incluir: descripción, pasos para reproducir, capturas, navegador/dispositivo
- Respuesta en máximo 24 horas hábiles

**Entrenamiento:**
- Sesiones virtuales disponibles
- Materiales en línea y descargables
- Certificado de usuario básico/avanzado

---

**Versión 3.0 - Diciembre 2024**
**Última actualización: 17/12/2024**
\`\`\`

---

-- =============================================
-- SISTEMA DE PERMISOS
-- Crear tablas para gestión de permisos de usuarios
-- =============================================

-- Tabla de permisos del sistema
CREATE TABLE IF NOT EXISTS permisos_sistema (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE COMMENT 'Nombre único del permiso (ej: manage_users)',
    descripcion TEXT COMMENT 'Descripción del permiso',
    modulo VARCHAR(50) NOT NULL COMMENT 'Módulo al que pertenece (Visualización, Gestión de Zonas, etc)',
    accion VARCHAR(50) NOT NULL COMMENT 'Acción específica (view, create, edit, delete)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_modulo (modulo),
    INDEX idx_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabla de permisos de usuario
CREATE TABLE IF NOT EXISTS usuario_permisos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL COMMENT 'ID del usuario',
    permiso_nombre VARCHAR(100) NOT NULL COMMENT 'Nombre del permiso',
    otorgado_por INT NOT NULL COMMENT 'ID del usuario que otorgó el permiso',
    fecha_otorgado TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (otorgado_por) REFERENCES usuarios(id) ON DELETE RESTRICT,
    UNIQUE KEY unique_user_permission (usuario_id, permiso_nombre),
    INDEX idx_usuario (usuario_id),
    INDEX idx_permiso (permiso_nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insertar permisos del sistema
INSERT INTO permisos_sistema (nombre, descripcion, modulo, accion) VALUES
-- Visualización
('view_dashboard', 'Ver dashboard principal', 'Visualización', 'view'),
('view_map', 'Ver mapa interactivo', 'Visualización', 'view'),
('view_alerts', 'Ver alertas del sistema', 'Visualización', 'view'),
('view_charts', 'Ver gráficos de sensores', 'Visualización', 'view'),
('view_sensors', 'Ver información de sensores', 'Visualización', 'view'),
('view_zones', 'Ver zonas', 'Visualización', 'view'),
('view_parcels', 'Ver parcelas', 'Visualización', 'view'),
('view_stations', 'Ver estaciones', 'Visualización', 'view'),
('view_sensor_data', 'Ver datos de sensores', 'Visualización', 'view'),
('view_historical_data', 'Ver datos históricos', 'Visualización', 'view'),

-- Gestión de Zonas
('manage_zones', 'Gestionar zonas', 'Gestión de Zonas', 'manage'),
('manage_parcels', 'Gestionar parcelas', 'Gestión de Zonas', 'manage'),
('manage_stations', 'Gestionar estaciones', 'Gestión de Zonas', 'manage'),

-- Configuración de Sensores
('view_sensor_logs', 'Ver logs de sensores', 'Configuración de Sensores', 'view'),
('manage_sensors', 'Gestionar sensores', 'Configuración de Sensores', 'manage'),
('edit_sensors', 'Editar configuración de sensores', 'Configuración de Sensores', 'edit'),
('manage_sensor_mapping', 'Configurar mapeo de datos', 'Configuración de Sensores', 'manage'),
('sensor_data_mapping', 'Asignación de datos de sensores', 'Configuración de Sensores', 'manage'),

-- Análisis y Reportes
('view_sensor_comparison', 'Comparar sensores', 'Análisis y Reportes', 'view'),
('export_data', 'Exportar datos', 'Análisis y Reportes', 'export'),
('generate_reports', 'Generar informes', 'Análisis y Reportes', 'create'),

-- Alertas
('manage_alerts', 'Gestionar alertas', 'Alertas', 'manage'),

-- Administración
('manage_users', 'Gestionar usuarios', 'Administración', 'manage'),
('manage_permissions', 'Gestionar permisos', 'Administración', 'manage'),
('system_settings', 'Configuración del sistema', 'Administración', 'manage'),
('view_audit', 'Ver logs de auditoría', 'Administración', 'view'),
('manage_drone_images', 'Gestionar imágenes de drones', 'Administración', 'manage')
ON DUPLICATE KEY UPDATE descripcion = VALUES(descripcion);

-- Agregar columna telefono a usuarios si no existe
ALTER TABLE usuarios 
ADD COLUMN IF NOT EXISTS telefono VARCHAR(20) NULL COMMENT 'Teléfono del usuario' AFTER email;

-- Agregar columna avatar si no existe
ALTER TABLE usuarios 
ADD COLUMN IF NOT EXISTS avatar VARCHAR(10) NULL COMMENT 'Iniciales del usuario' AFTER departamento;

-- Agregar columna ultimo_acceso si no existe
ALTER TABLE usuarios 
ADD COLUMN IF NOT EXISTS ultimo_acceso TIMESTAMP NULL COMMENT 'Última vez que el usuario accedió' AFTER avatar;

-- Actualizar avatares para usuarios existentes
UPDATE usuarios SET avatar = UPPER(SUBSTRING(nombre, 1, 2)) WHERE avatar IS NULL;

SELECT 'Sistema de permisos creado exitosamente' as mensaje;
SELECT COUNT(*) as total_permisos FROM permisos_sistema;

-- Script to populate system permissions
-- This script adds all the base permissions to the permisos_sistema table

-- Clear existing permissions (optional, comment out if you want to keep existing data)
-- DELETE FROM usuario_permisos;
-- DELETE FROM permisos_sistema;

-- Insert system permissions
INSERT INTO permisos_sistema (nombre, descripcion, modulo, accion) VALUES
-- Dashboard permissions
('view_dashboard', 'Ver panel de control principal', 'dashboard', 'view'),
('view_maps', 'Ver mapas y ubicaciones', 'dashboard', 'view'),

-- Sensor permissions
('view_sensors', 'Ver sensores', 'sensors', 'view'),
('edit_sensors', 'Editar configuración de sensores', 'sensors', 'edit'),
('manage_sensors', 'Gestión completa de sensores', 'sensors', 'manage'),
('view_sensor_data', 'Ver datos de sensores', 'sensors', 'view'),
('view_historical_data', 'Ver datos históricos', 'sensors', 'view'),
('sensor_data_mapping', 'Mapeo de datos de sensores', 'sensors', 'configure'),

-- Zone management
('view_zones', 'Ver zonas', 'zones', 'view'),
('manage_zones', 'Gestionar zonas', 'zones', 'manage'),
('view_parcels', 'Ver parcelas', 'parcels', 'view'),
('manage_parcels', 'Gestionar parcelas', 'parcels', 'manage'),
('view_stations', 'Ver estaciones', 'stations', 'view'),
('manage_stations', 'Gestionar estaciones', 'stations', 'manage'),

-- Alerts
('view_alerts', 'Ver alertas', 'alerts', 'view'),
('manage_alerts', 'Gestionar alertas', 'alerts', 'manage'),
('configure_alerts', 'Configurar reglas de alertas', 'alerts', 'configure'),

-- Analysis & Reports
('view_comparisons', 'Ver comparaciones', 'analysis', 'view'),
('export_data', 'Exportar datos', 'reports', 'export'),
('generate_reports', 'Generar reportes', 'reports', 'generate'),

-- Administration
('manage_users', 'Gestionar usuarios', 'admin', 'manage'),
('manage_permissions', 'Gestionar permisos', 'admin', 'manage'),
('view_audit', 'Ver logs de auditoría', 'admin', 'view'),
('system_settings', 'Configuración del sistema', 'admin', 'configure'),

-- Drone images
('view_drone_images', 'Ver imágenes de drones', 'drone', 'view'),
('manage_drone_images', 'Gestionar imágenes de drones', 'drone', 'manage')

ON DUPLICATE KEY UPDATE 
    descripcion = VALUES(descripcion),
    modulo = VALUES(modulo),
    accion = VALUES(accion);

-- Verify insertion
SELECT COUNT(*) as total_permissions FROM permisos_sistema;
SELECT * FROM permisos_sistema ORDER BY modulo, accion;

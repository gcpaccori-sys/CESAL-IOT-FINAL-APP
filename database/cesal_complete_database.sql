-- =====================================================
-- BASE DE DATOS COMPLETA PARA SISTEMA CESAL NAWPARIY
-- Análisis completo del frontend para backend funcional
-- =====================================================

-- Eliminar base de datos si existe y crear nueva
DROP DATABASE IF EXISTS cesal_nawpariy;
CREATE DATABASE cesal_nawpariy CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cesal_nawpariy;

-- =====================================================
-- 1. USUARIOS Y AUTENTICACIÓN
-- =====================================================

CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nivel ENUM('admin', 'operador', 'visualizador') DEFAULT 'visualizador',
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    avatar VARCHAR(10) NULL,
    telefono VARCHAR(20) NULL,
    departamento VARCHAR(100) NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultimo_acceso TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_nivel (nivel),
    INDEX idx_estado (estado)
);

CREATE TABLE sesiones_usuario (
    id VARCHAR(128) PRIMARY KEY,
    usuario_id INT NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT NULL,
    datos_sesion JSON NULL,
    activa BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario (usuario_id),
    INDEX idx_expires (expires_at),
    INDEX idx_activa (activa)
);

-- =====================================================
-- 2. ESTRUCTURA GEOGRÁFICA Y ORGANIZACIONAL
-- =====================================================

CREATE TABLE regiones (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    codigo VARCHAR(10) UNIQUE NOT NULL,
    tipo ENUM('region', 'provincia', 'distrito') NOT NULL,
    padre_id INT NULL,
    poblacion INT NULL,
    area_km2 DECIMAL(10,2) NULL,
    capital VARCHAR(100) NULL,
    latitud DECIMAL(10,8) NOT NULL DEFAULT 0,
    longitud DECIMAL(11,8) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (padre_id) REFERENCES regiones(id) ON DELETE SET NULL,
    INDEX idx_codigo (codigo),
    INDEX idx_tipo (tipo),
    INDEX idx_coordenadas (latitud, longitud)
);

CREATE TABLE zonas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT NULL,
    distrito VARCHAR(100) NOT NULL,
    region VARCHAR(100) NOT NULL DEFAULT 'Apurímac',
    pais VARCHAR(100) NOT NULL DEFAULT 'Perú',
    cultivo VARCHAR(50) NOT NULL,
    area_hectareas DECIMAL(10,2) NOT NULL,
    altitud INT NOT NULL,
    ubicacion VARCHAR(200) NOT NULL,
    region_id INT NULL,
    estado ENUM('activa', 'mantenimiento', 'inactiva') DEFAULT 'activa',
    color VARCHAR(7) DEFAULT '#10B981',
    usuario_creador INT NOT NULL,
    fecha_siembra DATE NULL,
    fecha_cosecha_estimada DATE NULL,
    intervalo_galeria INT DEFAULT 60 COMMENT 'Minutos entre capturas automáticas',
    notas TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (region_id) REFERENCES regiones(id) ON DELETE SET NULL,
    FOREIGN KEY (usuario_creador) REFERENCES usuarios(id) ON DELETE RESTRICT,
    INDEX idx_estado (estado),
    INDEX idx_cultivo (cultivo),
    INDEX idx_usuario_creador (usuario_creador)
);

CREATE TABLE zona_fotos (
    id VARCHAR(50) PRIMARY KEY,
    zona_id INT NOT NULL,
    url VARCHAR(500) NOT NULL,
    caption VARCHAR(255) NOT NULL,
    timestamp TIMESTAMP NOT NULL,
    tipo ENUM('descriptive', 'temporal') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (zona_id) REFERENCES zonas(id) ON DELETE CASCADE,
    INDEX idx_zona_tipo (zona_id, tipo),
    INDEX idx_timestamp (timestamp)
);

CREATE TABLE parcelas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    zona_id INT NOT NULL,
    tipo_cultivo VARCHAR(50) NOT NULL,
    area_hectareas DECIMAL(10,2) NOT NULL,
    area_metros2 INT GENERATED ALWAYS AS (area_hectareas * 10000) STORED,
    ubicacion VARCHAR(200) NOT NULL,
    altitud INT NOT NULL,
    coordenadas_gps JSON NULL COMMENT 'Array de puntos GPS que delimitan la parcela',
    estado ENUM('activa', 'mantenimiento', 'inactiva') DEFAULT 'activa',
    fecha_siembra DATE NULL,
    fecha_cosecha_estimada DATE NULL,
    notas TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (zona_id) REFERENCES zonas(id) ON DELETE CASCADE,
    INDEX idx_zona (zona_id),
    INDEX idx_estado (estado),
    INDEX idx_cultivo (tipo_cultivo)
);

-- =====================================================
-- 3. INFRAESTRUCTURA IoT
-- =====================================================

CREATE TABLE estaciones (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    parcela_id INT NOT NULL,
    latitud DECIMAL(10,8) NULL,
    longitud DECIMAL(11,8) NULL,
    altitud INT NOT NULL,
    estado ENUM('online', 'warning', 'offline', 'maintenance') DEFAULT 'offline',
    nivel_bateria INT DEFAULT 100,
    intensidad_senal INT DEFAULT 0,
    version_firmware VARCHAR(20) NULL,
    fecha_instalacion DATE NOT NULL,
    fecha_ultimo_mantenimiento DATE NULL,
    proximo_mantenimiento DATE NULL,
    intervalo_esperado INT DEFAULT 15 COMMENT 'Minutos entre envíos esperados',
    configuracion JSON NULL,
    notas TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE CASCADE,
    INDEX idx_codigo (codigo),
    INDEX idx_parcela (parcela_id),
    INDEX idx_estado (estado),
    INDEX idx_coordenadas (latitud, longitud)
);

CREATE TABLE tipos_sensores (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(50) NOT NULL,
    tipo ENUM('temperatura', 'humedad', 'viento', 'radiacion', 'lluvia', 'suelo', 'nutrientes', 'imagen', 'audio', 'otro') NOT NULL,
    unidad VARCHAR(20) NOT NULL,
    descripcion TEXT NULL,
    rango_min DECIMAL(10,4) NULL,
    rango_max DECIMAL(10,4) NULL,
    precision_decimal INT DEFAULT 2,
    categoria ENUM('ambiental', 'suelo', 'planta', 'meteorologico', 'multimedia') NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_tipo (tipo),
    INDEX idx_categoria (categoria),
    INDEX idx_activo (activo)
);

CREATE TABLE sensores_configurados (
    id VARCHAR(50) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    serie VARCHAR(50) NULL,
    diseño VARCHAR(100) NULL,
    modelo VARCHAR(50) NULL,
    procedencia VARCHAR(100) NULL,
    instalador VARCHAR(100) NULL,
    fecha_instalacion DATE NULL,
    tipo_sensor_id INT NOT NULL,
    estacion_id INT NOT NULL,
    parcela_id INT NOT NULL,
    zona_id INT NOT NULL,
    estado ENUM('activo', 'inactivo', 'mantenimiento', 'error') DEFAULT 'activo',
    configuracion JSON NULL COMMENT 'Configuración específica del sensor',
    ubicacion_especifica JSON NULL COMMENT 'Coordenadas exactas del sensor',
    -- Configuración de visualización
    variante_visualizacion ENUM('default', 'gauge', 'minimal', 'animated', 'gradient') DEFAULT 'default',
    mostrar_en_dashboard BOOLEAN DEFAULT TRUE,
    -- Configuración de alertas
    alertas_habilitadas BOOLEAN DEFAULT FALSE,
    umbral_min DECIMAL(10,4) NULL,
    umbral_max DECIMAL(10,4) NULL,
    notificaciones BOOLEAN DEFAULT FALSE,
    notas TEXT NULL,
    creado_desde_asignacion BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (tipo_sensor_id) REFERENCES tipos_sensores(id) ON DELETE RESTRICT,
    FOREIGN KEY (estacion_id) REFERENCES estaciones(id) ON DELETE CASCADE,
    FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE CASCADE,
    FOREIGN KEY (zona_id) REFERENCES zonas(id) ON DELETE CASCADE,
    INDEX idx_estacion (estacion_id),
    INDEX idx_parcela (parcela_id),
    INDEX idx_zona (zona_id),
    INDEX idx_tipo (tipo_sensor_id),
    INDEX idx_estado (estado),
    INDEX idx_dashboard (mostrar_en_dashboard)
);

-- =====================================================
-- 4. DATOS DE SENSORES Y MEDICIONES (SIN PARTICIONAMIENTO)
-- =====================================================

CREATE TABLE datos_sensores (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    estacion_id INT NOT NULL,
    parcela_id INT NOT NULL,
    fecha_envio TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_local TIMESTAMP NOT NULL,
    -- Datos ambientales
    temp_ambiente DECIMAL(5,2) NULL,
    humedad_ambiente DECIMAL(5,2) NULL,
    radiacion DECIMAL(8,2) NULL,
    viento_vel DECIMAL(5,2) NULL,
    viento_dir INT NULL,
    lluvia DECIMAL(6,2) NULL,
    presion_atmosferica DECIMAL(7,2) NULL,
    -- Datos de suelo
    humedad_suelo DECIMAL(5,2) NULL,
    temp_suelo DECIMAL(5,2) NULL,
    conductividad DECIMAL(8,2) NULL,
    ph DECIMAL(4,2) NULL,
    -- Nutrientes
    nitrogeno INT NULL,
    fosforo INT NULL,
    potasio INT NULL,
    -- Estado de la estación
    nivel_bateria INT NULL,
    intensidad_senal INT NULL,
    -- Metadatos
    datos_raw JSON NULL COMMENT 'Datos originales recibidos',
    calidad_datos ENUM('excelente', 'buena', 'regular', 'mala') DEFAULT 'buena',
    procesado BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (estacion_id) REFERENCES estaciones(id) ON DELETE CASCADE,
    FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE CASCADE,
    INDEX idx_estacion_fecha (estacion_id, fecha_envio),
    INDEX idx_parcela_fecha (parcela_id, fecha_envio),
    INDEX idx_fecha_envio (fecha_envio),
    INDEX idx_procesado (procesado)
);

CREATE TABLE estadisticas_diarias (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    parcela_id INT NOT NULL,
    estacion_id INT NOT NULL,
    tipo_sensor_id INT NOT NULL,
    fecha DATE NOT NULL,
    valor_min DECIMAL(10,4) NOT NULL,
    valor_max DECIMAL(10,4) NOT NULL,
    valor_promedio DECIMAL(10,4) NOT NULL,
    valor_mediana DECIMAL(10,4) NULL,
    desviacion_estandar DECIMAL(10,4) NULL,
    numero_lecturas INT NOT NULL,
    calidad_promedio DECIMAL(3,2) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE CASCADE,
    FOREIGN KEY (estacion_id) REFERENCES estaciones(id) ON DELETE CASCADE,
    FOREIGN KEY (tipo_sensor_id) REFERENCES tipos_sensores(id) ON DELETE CASCADE,
    UNIQUE KEY unique_estadistica (parcela_id, estacion_id, tipo_sensor_id, fecha),
    INDEX idx_fecha (fecha),
    INDEX idx_parcela_fecha (parcela_id, fecha)
);

-- =====================================================
-- 5. SISTEMA DE ALERTAS
-- =====================================================

CREATE TABLE alertas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tipo ENUM('critical', 'warning', 'info') NOT NULL,
    titulo VARCHAR(200) NOT NULL,
    mensaje TEXT NOT NULL,
    parcela_id INT NULL,
    estacion_id INT NULL,
    zona_id INT NULL,
    sensor_id VARCHAR(50) NULL,
    sensor_tipo VARCHAR(50) NULL,
    valor_actual DECIMAL(10,4) NULL,
    valor_umbral DECIMAL(10,4) NULL,
    unidad VARCHAR(20) NULL,
    reconocida BOOLEAN DEFAULT FALSE,
    resuelta BOOLEAN DEFAULT FALSE,
    usuario_reconocio INT NULL,
    fecha_reconocimiento TIMESTAMP NULL,
    usuario_resolvio INT NULL,
    fecha_resolucion TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE CASCADE,
    FOREIGN KEY (estacion_id) REFERENCES estaciones(id) ON DELETE CASCADE,
    FOREIGN KEY (zona_id) REFERENCES zonas(id) ON DELETE CASCADE,
    FOREIGN KEY (sensor_id) REFERENCES sensores_configurados(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_reconocio) REFERENCES usuarios(id) ON DELETE SET NULL,
    FOREIGN KEY (usuario_resolvio) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_tipo_estado (tipo, resuelta),
    INDEX idx_fecha (created_at),
    INDEX idx_parcela (parcela_id),
    INDEX idx_estacion (estacion_id)
);

CREATE TABLE umbrales_alertas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    parcela_id INT NOT NULL,
    sensor_id VARCHAR(50) NULL,
    tipo_sensor_id INT NOT NULL,
    valor_min_critico DECIMAL(10,4) NULL,
    valor_min_warning DECIMAL(10,4) NULL,
    valor_max_warning DECIMAL(10,4) NULL,
    valor_max_critico DECIMAL(10,4) NULL,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE CASCADE,
    FOREIGN KEY (sensor_id) REFERENCES sensores_configurados(id) ON DELETE CASCADE,
    FOREIGN KEY (tipo_sensor_id) REFERENCES tipos_sensores(id) ON DELETE CASCADE,
    INDEX idx_parcela (parcela_id),
    INDEX idx_sensor (sensor_id),
    INDEX idx_activo (activo)
);

-- =====================================================
-- 6. MONITOREO Y LOGS
-- =====================================================

CREATE TABLE log_senales (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    estacion_id INT NOT NULL,
    parcela_id INT NOT NULL,
    datos_recibidos JSON NOT NULL,
    ip_origen VARCHAR(45) NULL,
    user_agent TEXT NULL,
    api_key_usado VARCHAR(100) NULL,
    procesado_exitoso BOOLEAN DEFAULT FALSE,
    error_mensaje TEXT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (estacion_id) REFERENCES estaciones(id) ON DELETE CASCADE,
    FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE CASCADE,
    INDEX idx_estacion_timestamp (estacion_id, timestamp),
    INDEX idx_parcela_timestamp (parcela_id, timestamp),
    INDEX idx_procesado (procesado_exitoso),
    INDEX idx_timestamp (timestamp)
);

CREATE TABLE audit_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NULL,
    user_name VARCHAR(100) NULL,
    user_role VARCHAR(50) NULL,
    action VARCHAR(100) NOT NULL,
    module VARCHAR(50) NOT NULL,
    details TEXT NOT NULL,
    tabla_afectada VARCHAR(50) NULL,
    registro_id VARCHAR(50) NULL,
    datos_anteriores JSON NULL,
    datos_nuevos JSON NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    severity ENUM('info', 'warning', 'critical') DEFAULT 'info',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_user_date (user_id, created_at),
    INDEX idx_action (action),
    INDEX idx_module (module),
    INDEX idx_severity (severity),
    INDEX idx_date (created_at)
);

-- =====================================================
-- 7. IMÁGENES DE DRONES Y MULTIMEDIA
-- =====================================================

CREATE TABLE drone_images (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT NULL,
    archivo_original VARCHAR(255) NOT NULL,
    ruta_archivo VARCHAR(500) NOT NULL,
    tamaño_archivo BIGINT NOT NULL,
    fecha_captura DATETIME NOT NULL,
    fecha_subida TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    latitud DECIMAL(10,8) NULL,
    longitud DECIMAL(11,8) NULL,
    altitud_vuelo INT NULL,
    condiciones_climaticas VARCHAR(255) NULL,
    equipo_usado VARCHAR(255) NULL,
    resolucion_original VARCHAR(50) NULL,
    procesado BOOLEAN DEFAULT FALSE,
    tiles_generados BOOLEAN DEFAULT FALSE,
    bounds_norte DECIMAL(10,8) NULL,
    bounds_sur DECIMAL(10,8) NULL,
    bounds_este DECIMAL(11,8) NULL,
    bounds_oeste DECIMAL(11,8) NULL,
    zoom_min INT DEFAULT 8,
    zoom_max INT DEFAULT 18,
    usuario_id INT NULL,
    zona_id INT NULL,
    parcela_id INT NULL,
    estado ENUM('procesando', 'completado', 'error') DEFAULT 'procesando',
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    FOREIGN KEY (zona_id) REFERENCES zonas(id) ON DELETE SET NULL,
    FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE SET NULL,
    INDEX idx_fecha_captura (fecha_captura),
    INDEX idx_ubicacion (latitud, longitud),
    INDEX idx_estado (estado),
    INDEX idx_zona (zona_id),
    INDEX idx_parcela (parcela_id)
);

CREATE TABLE drone_image_tiles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    imagen_id INT NOT NULL,
    zoom_level INT NOT NULL,
    tile_x INT NOT NULL,
    tile_y INT NOT NULL,
    ruta_tile VARCHAR(500) NOT NULL,
    tamaño_tile INT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (imagen_id) REFERENCES drone_images(id) ON DELETE CASCADE,
    UNIQUE KEY unique_tile (imagen_id, zoom_level, tile_x, tile_y),
    INDEX idx_imagen_zoom (imagen_id, zoom_level)
);

-- =====================================================
-- 8. CONFIGURACIÓN Y METADATOS
-- =====================================================

CREATE TABLE configuracion_sistema (
    id INT PRIMARY KEY AUTO_INCREMENT,
    clave VARCHAR(100) UNIQUE NOT NULL,
    valor TEXT NOT NULL,
    tipo ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
    descripcion TEXT NULL,
    categoria VARCHAR(50) DEFAULT 'general',
    modificable BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_categoria (categoria),
    INDEX idx_clave (clave)
);

CREATE TABLE api_keys (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    api_key VARCHAR(128) UNIQUE NOT NULL,
    estacion_id INT NULL,
    usuario_id INT NOT NULL,
    activa BOOLEAN DEFAULT TRUE,
    permisos JSON NULL COMMENT 'Permisos específicos de la API key',
    ultimo_uso TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (estacion_id) REFERENCES estaciones(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_api_key (api_key),
    INDEX idx_activa (activa),
    INDEX idx_estacion (estacion_id)
);

-- =====================================================
-- INSERTAR DATOS INICIALES
-- =====================================================

-- Regiones de Apurímac
INSERT INTO regiones (nombre, codigo, tipo, poblacion, area_km2, capital, latitud, longitud) VALUES
('Apurímac', 'APU', 'region', 405759, 20895.79, 'Abancay', -13.6333, -72.8814),
('Abancay', 'ABA', 'provincia', 96064, 3447.13, 'Abancay', -13.6333, -72.8814),
('Andahuaylas', 'AND', 'provincia', 143846, 3987.00, 'Andahuaylas', -13.6556, -73.3872),
('Antabamba', 'ANT', 'provincia', 12780, 3219.01, 'Antabamba', -14.3667, -72.8814),
('Aymaraes', 'AYM', 'provincia', 17316, 4213.07, 'Chalhuanca', -14.3500, -73.1667),
('Cotabambas', 'COT', 'provincia', 45662, 2612.52, 'Tambobamba', -14.1167, -72.1667),
('Chincheros', 'CHI', 'provincia', 51696, 1242.33, 'Chincheros', -13.5167, -73.6167),
('Grau', 'GRA', 'provincia', 26772, 1131.85, 'Chuquibambilla', -14.2167, -72.8500);

-- Usuarios del sistema (password: admin123, operador123, viewer123)
INSERT INTO usuarios (nombre, email, password_hash, nivel, estado, telefono, departamento, avatar) VALUES
('Dr. Carlos Mendoza', 'admin@cesal.org', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'activo', '+51 987 654 321', 'Dirección General', 'CM'),
('Ing. María Torres', 'operador@cesal.org', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'operador', 'activo', '+51 987 654 322', 'Operaciones', 'MT'),
('Juan Pérez', 'viewer@cesal.org', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'visualizador', 'activo', '+51 987 654 323', 'Monitoreo', 'JP'),
('Ana Rodríguez', 'ana.rodriguez@cesal.org', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'operador', 'activo', '+51 987 654 324', 'Técnico', 'AR');

-- Tipos de sensores
INSERT INTO tipos_sensores (codigo, nombre, tipo, unidad, descripcion, rango_min, rango_max, categoria) VALUES
('TEMP_AMB', 'Temperatura Ambiente', 'temperatura', '°C', 'Temperatura del aire ambiente', -20, 60, 'ambiental'),
('HUM_AMB', 'Humedad Ambiente', 'humedad', '%', 'Humedad relativa del aire', 0, 100, 'ambiental'),
('RAD_SOL', 'Radiación Solar', 'radiacion', 'W/m²', 'Radiación solar global', 0, 1500, 'meteorologico'),
('VEL_VIENTO', 'Velocidad del Viento', 'viento', 'm/s', 'Velocidad del viento', 0, 50, 'meteorologico'),
('DIR_VIENTO', 'Dirección del Viento', 'viento', '°', 'Dirección del viento en grados', 0, 360, 'meteorologico'),
('LLUVIA', 'Precipitación', 'lluvia', 'mm', 'Precipitación acumulada', 0, 200, 'meteorologico'),
('HUM_SUELO', 'Humedad del Suelo', 'suelo', '%', 'Humedad volumétrica del suelo', 0, 100, 'suelo'),
('TEMP_SUELO', 'Temperatura del Suelo', 'suelo', '°C', 'Temperatura del suelo a 10cm', -10, 50, 'suelo'),
('CONDUCTIVIDAD', 'Conductividad', 'suelo', 'µS/cm', 'Conductividad eléctrica del suelo', 0, 5000, 'suelo'),
('PH_SUELO', 'pH del Suelo', 'suelo', 'pH', 'Acidez/alcalinidad del suelo', 3, 11, 'suelo'),
('NITROGENO', 'Nitrógeno', 'nutrientes', 'mg/kg', 'Contenido de nitrógeno en el suelo', 0, 500, 'suelo'),
('FOSFORO', 'Fósforo', 'nutrientes', 'mg/kg', 'Contenido de fósforo en el suelo', 0, 200, 'suelo'),
('POTASIO', 'Potasio', 'nutrientes', 'mg/kg', 'Contenido de potasio en el suelo', 0, 1000, 'suelo');

-- Zonas de cultivo CESAL
INSERT INTO zonas (nombre, descripcion, distrito, region, cultivo, area_hectareas, altitud, ubicacion, region_id, usuario_creador, fecha_siembra) VALUES
('Zona Norte - Cultivos Andinos', 'Zona principal para cultivos andinos tradicionales con sistema de riego tecnificado', 'Abancay', 'Apurímac', 'Maíz', 15.5, 3200, 'Sector A, Comunidad Ñawpariy, Apurímac', 2, 1, '2024-03-15'),
('Zona Sur - Quinua Orgánica', 'Zona especializada en cultivo orgánico de quinua certificada', 'Andahuaylas', 'Apurímac', 'Quinua', 12.3, 3400, 'Sector B, Comunidad Ñawpariy, Apurímac', 3, 1, '2024-04-01'),
('Zona Este - Papa Nativa', 'Cultivo de papa nativa con técnicas ancestrales mejoradas', 'Chincheros', 'Apurímac', 'Papa', 18.7, 3600, 'Sector C, Comunidad Ñawpariy, Apurímac', 7, 1, '2024-02-20'),
('Zona Oeste - Habas', 'Leguminosas y habas para rotación de cultivos', 'Grau', 'Apurímac', 'Habas', 10.2, 3100, 'Sector D, Comunidad Ñawpariy, Apurímac', 8, 1, '2024-03-10');

-- Parcelas
INSERT INTO parcelas (nombre, zona_id, tipo_cultivo, area_hectareas, ubicacion, altitud, coordenadas_gps, fecha_siembra) VALUES
('Parcela Norte - Maíz A', 1, 'Maíz', 7.5, 'Sector A1, Comunidad Ñawpariy', 3200, '[{"lat":-13.634,"lng":-72.8814},{"lat":-13.635,"lng":-72.88},{"lat":-13.636,"lng":-72.8795},{"lat":-13.637,"lng":-72.881}]', '2024-03-15'),
('Parcela Norte - Maíz B', 1, 'Maíz', 8.0, 'Sector A2, Comunidad Ñawpariy', 3180, '[{"lat":-13.638,"lng":-72.8814},{"lat":-13.639,"lng":-72.88},{"lat":-13.64,"lng":-72.8795},{"lat":-13.641,"lng":-72.881}]', '2024-03-20'),
('Parcela Sur - Quinua A', 2, 'Quinua', 6.3, 'Sector B1, Comunidad Ñawpariy', 3400, '[{"lat":-13.644,"lng":-72.8714},{"lat":-13.643,"lng":-72.87},{"lat":-13.645,"lng":-72.8695},{"lat":-13.646,"lng":-72.871}]', '2024-04-01'),
('Parcela Sur - Quinua B', 2, 'Quinua', 6.0, 'Sector B2, Comunidad Ñawpariy', 3350, '[{"lat":-13.647,"lng":-72.8714},{"lat":-13.648,"lng":-72.87},{"lat":-13.649,"lng":-72.8695},{"lat":-13.65,"lng":-72.871}]', '2024-04-05'),
('Parcela Este - Papa A', 3, 'Papa', 9.7, 'Sector C1, Comunidad Ñawpariy', 3600, '[{"lat":-13.63,"lng":-72.88},{"lat":-13.631,"lng":-72.879},{"lat":-13.632,"lng":-72.878},{"lat":-13.633,"lng":-72.879}]', '2024-02-20'),
('Parcela Este - Papa B', 3, 'Papa', 9.0, 'Sector C2, Comunidad Ñawpariy', 3580, '[{"lat":-13.634,"lng":-72.88},{"lat":-13.635,"lng":-72.879},{"lat":-13.636,"lng":-72.878},{"lat":-13.637,"lng":-72.879}]', '2024-02-25'),
('Parcela Oeste - Habas A', 4, 'Habas', 5.2, 'Sector D1, Comunidad Ñawpariy', 3100, '[{"lat":-13.635,"lng":-72.895},{"lat":-13.636,"lng":-72.894},{"lat":-13.637,"lng":-72.893},{"lat":-13.638,"lng":-72.894}]', '2024-03-10'),
('Parcela Oeste - Habas B', 4, 'Habas', 5.0, 'Sector D2, Comunidad Ñawpariy', 3120, '[{"lat":-13.639,"lng":-72.895},{"lat":-13.64,"lng":-72.894},{"lat":-13.641,"lng":-72.893},{"lat":-13.642,"lng":-72.894}]', '2024-03-15');

-- Estaciones IoT
INSERT INTO estaciones (nombre, codigo, parcela_id, latitud, longitud, altitud, estado, fecha_instalacion, nivel_bateria, intensidad_senal, version_firmware) VALUES
('Estación Norte-A-01', 'EST-NA-001', 1, -13.635, -72.8807, 3200, 'online', '2024-01-15', 85, 92, 'v2.1.3'),
('Estación Norte-B-01', 'EST-NB-001', 2, -13.639, -72.8802, 3180, 'warning', '2024-02-01', 25, 68, 'v2.0.8'),
('Estación Sur-A-01', 'EST-SA-001', 3, -13.644, -72.8702, 3400, 'online', '2024-01-20', 78, 85, 'v2.1.3'),
('Estación Sur-B-01', 'EST-SB-001', 4, -13.648, -72.8705, 3350, 'offline', '2024-02-10', 5, 0, 'v1.9.2'),
('Estación Este-A-01', 'EST-EA-001', 5, -13.631, -72.879, 3600, 'online', '2024-01-25', 92, 88, 'v2.1.3'),
('Estación Este-B-01', 'EST-EB-001', 6, -13.635, -72.879, 3580, 'maintenance', '2024-02-15', 45, 72, 'v2.0.8'),
('Estación Oeste-A-01', 'EST-OA-001', 7, -13.636, -72.894, 3100, 'online', '2024-01-30', 88, 90, 'v2.1.3'),
('Estación Oeste-B-01', 'EST-OB-001', 8, -13.64, -72.894, 3120, 'warning', '2024-02-20', 35, 65, 'v2.0.8');

-- Sensores configurados (basados en el análisis del frontend)
INSERT INTO sensores_configurados (id, nombre, serie, diseño, modelo, procedencia, instalador, fecha_instalacion, tipo_sensor_id, estacion_id, parcela_id, zona_id, estado, variante_visualizacion, mostrar_en_dashboard, creado_desde_asignacion) VALUES
('sensor_001', 'Termómetro Principal Norte', 'TMP-2024-001', 'Resistivo PT100', 'DS18B20-WP', 'Dallas Semiconductor', 'Juan Pérez', '2024-01-15', 1, 1, 1, 1, 'activo', 'gauge', TRUE, TRUE),
('sensor_002', 'Higrómetro Capacitivo A1', 'HUM-2024-002', 'Capacitivo', 'SHT30-DIS', 'Sensirion', 'María García', '2024-01-16', 2, 1, 1, 1, 'activo', 'animated', TRUE, TRUE),
('sensor_003', 'Sensor de Radiación Solar', 'RAD-2024-003', 'Fotodiodo', 'SP-110-SS', 'Apogee Instruments', 'Carlos López', '2024-01-17', 3, 1, 1, 1, 'activo', 'gradient', TRUE, TRUE),
('sensor_004', 'Anemómetro Digital', 'WIN-2024-004', 'Ultrasonico', 'WS-UMB', 'Lufft', 'Ana Rodríguez', '2024-01-18', 4, 1, 1, 1, 'activo', 'minimal', TRUE, TRUE),
('sensor_005', 'Pluviómetro Automático', 'PLU-2024-005', 'Basculante', 'RG-15', 'Hydreon', 'Juan Pérez', '2024-01-19', 6, 1, 1, 1, 'activo', 'default', TRUE, TRUE),
('sensor_006', 'Sensor Humedad Suelo', 'HSU-2024-006', 'Capacitivo', 'EC-5', 'Meter Group', 'María García', '2024-01-20', 7, 1, 1, 1, 'activo', 'gauge', TRUE, TRUE),
('sensor_007', 'Termómetro Sur', 'TMP-2024-007', 'Resistivo PT100', 'DS18B20-WP', 'Dallas Semiconductor', 'Carlos López', '2024-01-21', 1, 3, 3, 2, 'activo', 'animated', TRUE, TRUE),
('sensor_008', 'Higrómetro Sur', 'HUM-2024-008', 'Capacitivo', 'SHT30-DIS', 'Sensirion', 'Ana Rodríguez', '2024-01-22', 2, 3, 3, 2, 'activo', 'gradient', TRUE, TRUE);

-- Datos de sensores de ejemplo (últimos días)
INSERT INTO datos_sensores (estacion_id, parcela_id, fecha_envio, fecha_local, temp_ambiente, humedad_ambiente, radiacion, viento_vel, viento_dir, lluvia, humedad_suelo, temp_suelo, conductividad, ph, nitrogeno, fosforo, potasio, nivel_bateria, intensidad_senal) VALUES
-- Datos para estación 1 (últimas horas)
(1, 1, DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_SUB(NOW(), INTERVAL 1 HOUR), 22.5, 65.2, 850.3, 3.2, 135, 2.1, 45.8, 18.7, 1250, 6.8, 85, 42, 180, 85, 92),
(1, 1, DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_SUB(NOW(), INTERVAL 2 HOUR), 23.1, 63.8, 920.1, 2.8, 142, 0.0, 44.2, 19.1, 1280, 6.9, 87, 41, 175, 84, 91),
(1, 1, DATE_SUB(NOW(), INTERVAL 3 HOUR), DATE_SUB(NOW(), INTERVAL 3 HOUR), 21.8, 67.5, 780.5, 4.1, 128, 1.5, 47.3, 18.3, 1220, 6.7, 83, 43, 185, 85, 93),
(1, 1, DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY), 20.3, 72.1, 650.2, 2.5, 156, 5.2, 52.1, 17.8, 1180, 6.6, 81, 45, 190, 86, 90),
(1, 1, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), 24.7, 58.9, 1050.8, 5.3, 98, 0.0, 38.7, 20.2, 1350, 7.1, 92, 38, 165, 83, 89),
-- Datos para estación 3
(3, 3, DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_SUB(NOW(), INTERVAL 1 HOUR), 18.9, 71.4, 720.6, 4.7, 203, 3.8, 55.2, 16.4, 980, 6.4, 76, 48, 210, 78, 85),
(3, 3, DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_SUB(NOW(), INTERVAL 2 HOUR), 19.5, 69.8, 780.2, 3.9, 198, 2.1, 53.7, 16.8, 1020, 6.5, 78, 47, 205, 79, 84),
(3, 3, DATE_SUB(NOW(), INTERVAL 3 HOUR), DATE_SUB(NOW(), INTERVAL 3 HOUR), 18.2, 74.2, 680.9, 5.2, 215, 4.5, 58.1, 15.9, 950, 6.3, 74, 49, 215, 77, 86),
-- Datos para estación 5
(5, 5, DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_SUB(NOW(), INTERVAL 1 HOUR), 16.8, 78.3, 580.4, 6.1, 267, 7.2, 62.5, 14.7, 850, 6.1, 68, 52, 240, 92, 88),
(5, 5, DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_SUB(NOW(), INTERVAL 2 HOUR), 17.4, 76.9, 620.7, 5.8, 251, 5.9, 60.8, 15.1, 880, 6.2, 70, 51, 235, 91, 87);

-- Alertas de ejemplo
INSERT INTO alertas (tipo, titulo, mensaje, parcela_id, estacion_id, sensor_id, sensor_tipo, valor_actual, valor_umbral, unidad) VALUES
('warning', 'Temperatura Alta', 'La temperatura ambiente está por encima del promedio normal', 1, 1, 'sensor_001', 'temperatura', 24.7, 24.0, '°C'),
('critical', 'Humedad del Suelo Baja', 'La humedad del suelo requiere atención inmediata', 1, 1, 'sensor_006', 'humedad_suelo', 38.7, 40.0, '%'),
('info', 'Precipitación Detectada', 'Se ha registrado precipitación en la zona', 3, 3, 'sensor_005', 'lluvia', 7.2, 5.0, 'mm'),
('warning', 'Viento Fuerte', 'Velocidad del viento por encima de lo normal', 5, 5, 'sensor_004', 'viento', 6.1, 5.5, 'm/s'),
('critical', 'Batería Crítica', 'La batería de la estación está por debajo del 10%', 4, 4, NULL, 'battery', 5, 10, '%');

-- Configuración del sistema
INSERT INTO configuracion_sistema (clave, valor, tipo, descripcion, categoria) VALUES
('sistema_nombre', 'CESAL Nawpariy - Sistema de Monitoreo Agroclimático', 'string', 'Nombre del sistema', 'general'),
('version', '1.0.0', 'string', 'Versión del sistema', 'general'),
('timezone', 'America/Lima', 'string', 'Zona horaria del sistema', 'general'),
('intervalo_datos_minutos', '15', 'number', 'Intervalo esperado entre datos de sensores', 'sensores'),
('alertas_automaticas', 'true', 'boolean', 'Generar alertas automáticamente', 'alertas'),
('max_dias_datos', '365', 'number', 'Días máximos de retención de datos', 'datos'),
('email_notificaciones', 'admin@cesal.org', 'string', 'Email para notificaciones del sistema', 'notificaciones');

-- API Keys para estaciones
INSERT INTO api_keys (nombre, api_key, estacion_id, usuario_id, permisos) VALUES
('Estación Norte A', 'cesal_na001_2024_key_secure_token_12345', 1, 1, '{"enviar_datos": true, "recibir_comandos": true}'),
('Estación Sur A', 'cesal_sa001_2024_key_secure_token_67890', 3, 1, '{"enviar_datos": true, "recibir_comandos": true}'),
('Estación Este A', 'cesal_ea001_2024_key_secure_token_abcde', 5, 1, '{"enviar_datos": true, "recibir_comandos": true}'),
('API Master CESAL', 'cesal_master_2024_full_access_token_xyz', NULL, 1, '{"full_access": true, "admin": true}');

-- Imágenes de drones de ejemplo
INSERT INTO drone_images (nombre, descripcion, archivo_original, ruta_archivo, tamaño_archivo, fecha_captura, latitud, longitud, altitud_vuelo, condiciones_climaticas, equipo_usado, resolucion_original, procesado, tiles_generados, bounds_norte, bounds_sur, bounds_este, bounds_oeste, usuario_id, zona_id, estado) VALUES
('Zona Agrícola Norte Abancay', 'Imagen aérea de la zona agrícola norte de Abancay, mostrando cultivos en desarrollo durante la temporada seca.', 'abancay_norte_2024_01.jpg', '/uploads/drone_images/abancay_norte_2024_01.jpg', 387654321, '2024-01-15 10:30:00', -13.6333, -72.8833, 120, 'Soleado, viento ligero 5 km/h', 'DJI Mavic 3 Enterprise', '5472x3648', TRUE, TRUE, -13.6300, -13.6366, -72.8800, -72.8866, 1, 1, 'completado'),
('Corredor Económico Aymaraes', 'Vista panorámica del corredor económico Abancay-Aymaraes, enfocada en las parcelas de cultivo.', 'corredor_aymaraes_2024_02.jpg', '/uploads/drone_images/corredor_aymaraes_2024_02.jpg', 412789456, '2024-02-20 14:15:00', -13.6500, -72.9000, 150, 'Parcialmente nublado, sin viento', 'DJI Phantom 4 RTK', '4864x3648', TRUE, TRUE, -13.6450, -13.6550, -72.8950, -72.9050, 1, 2, 'completado'),
('Zona Experimental CESAL', 'Área experimental del proyecto CESAL mostrando diferentes técnicas de cultivo implementadas.', 'zona_experimental_2024_03.jpg', '/uploads/drone_images/zona_experimental_2024_03.jpg', 445123789, '2024-03-10 09:45:00', -13.6200, -72.8700, 100, 'Despejado, temperatura 22°C', 'DJI Air 2S', '5472x3078', FALSE, FALSE, -13.6150, -13.6250, -72.8650, -72.8750, 1, 3, 'procesando');

-- =====================================================
-- VISTAS ÚTILES PARA EL FRONTEND
-- =====================================================

-- Vista de parcelas con información completa
CREATE VIEW vista_parcelas_completa AS
SELECT 
    p.id,
    p.nombre,
    p.tipo_cultivo,
    p.area_hectareas,
    p.area_metros2,
    p.ubicacion,
    p.altitud,
    p.coordenadas_gps,
    p.estado,
    p.fecha_siembra,
    p.fecha_cosecha_estimada,
    p.notas,
    z.nombre as zona_nombre,
    z.cultivo as zona_cultivo,
    z.color as zona_color,
    z.distrito,
    z.region,
    COUNT(DISTINCT e.id) as total_estaciones,
    COUNT(DISTINCT sc.id) as total_sensores,
    COUNT(DISTINCT CASE WHEN sc.mostrar_en_dashboard = 1 THEN sc.id END) as sensores_dashboard,
    COUNT(DISTINCT CASE WHEN a.resuelta = 0 THEN a.id END) as alertas_activas,
    MAX(ds.fecha_envio) as ultima_lectura,
    p.created_at
FROM parcelas p
LEFT JOIN zonas z ON p.zona_id = z.id
LEFT JOIN estaciones e ON p.id = e.parcela_id
LEFT JOIN sensores_configurados sc ON p.id = sc.parcela_id AND sc.estado = 'activo'
LEFT JOIN alertas a ON p.id = a.parcela_id
LEFT JOIN datos_sensores ds ON p.id = ds.parcela_id
WHERE p.estado = 'activa'
GROUP BY p.id
ORDER BY p.nombre;

-- Vista de sensores con datos recientes
CREATE VIEW vista_sensores_dashboard AS
SELECT 
    sc.id,
    sc.nombre,
    sc.serie,
    sc.modelo,
    sc.estado,
    sc.variante_visualizacion,
    sc.mostrar_en_dashboard,
    ts.tipo,
    ts.unidad,
    ts.nombre as tipo_nombre,
    p.id as parcela_id,
    p.nombre as parcela_nombre,
    z.nombre as zona_nombre,
    e.nombre as estacion_nombre,
    e.codigo as estacion_codigo,
    e.estado as estacion_estado,
    -- Último valor según el tipo de sensor
    CASE ts.tipo
        WHEN 'temperatura' THEN (SELECT ds.temp_ambiente FROM datos_sensores ds WHERE ds.parcela_id = sc.parcela_id ORDER BY ds.fecha_envio DESC LIMIT 1)
        WHEN 'humedad' THEN (SELECT ds.humedad_ambiente FROM datos_sensores ds WHERE ds.parcela_id = sc.parcela_id ORDER BY ds.fecha_envio DESC LIMIT 1)
        WHEN 'radiacion' THEN (SELECT ds.radiacion FROM datos_sensores ds WHERE ds.parcela_id = sc.parcela_id ORDER BY ds.fecha_envio DESC LIMIT 1)
        WHEN 'viento' THEN (SELECT ds.viento_vel FROM datos_sensores ds WHERE ds.parcela_id = sc.parcela_id ORDER BY ds.fecha_envio DESC LIMIT 1)
        WHEN 'lluvia' THEN (SELECT ds.lluvia FROM datos_sensores ds WHERE ds.parcela_id = sc.parcela_id ORDER BY ds.fecha_envio DESC LIMIT 1)
        WHEN 'suelo' THEN (SELECT ds.humedad_suelo FROM datos_sensores ds WHERE ds.parcela_id = sc.parcela_id ORDER BY ds.fecha_envio DESC LIMIT 1)
    END as ultimo_valor,
    (SELECT ds.fecha_envio FROM datos_sensores ds WHERE ds.parcela_id = sc.parcela_id ORDER BY ds.fecha_envio DESC LIMIT 1) as ultima_lectura,
    sc.alertas_habilitadas,
    sc.umbral_min,
    sc.umbral_max,
    sc.created_at,
    sc.updated_at
FROM sensores_configurados sc
JOIN tipos_sensores ts ON sc.tipo_sensor_id = ts.id
JOIN parcelas p ON sc.parcela_id = p.id
JOIN zonas z ON p.zona_id = z.id
JOIN estaciones e ON sc.estacion_id = e.id
WHERE sc.estado = 'activo'
ORDER BY sc.nombre;

-- Vista de alertas activas con información completa
CREATE VIEW vista_alertas_activas AS
SELECT 
    a.id,
    a.tipo,
    a.titulo,
    a.mensaje,
    a.valor_actual,
    a.valor_umbral,
    a.unidad,
    a.reconocida,
    a.resuelta,
    a.fecha_reconocimiento,
    a.fecha_resolucion,
    a.created_at,
    p.nombre as parcela_nombre,
    z.nombre as zona_nombre,
    e.nombre as estacion_nombre,
    e.codigo as estacion_codigo,
    sc.nombre as sensor_nombre,
    ur.nombre as usuario_reconocio_nombre,
    ures.nombre as usuario_resolvio_nombre
FROM alertas a
LEFT JOIN parcelas p ON a.parcela_id = p.id
LEFT JOIN zonas z ON p.zona_id = z.id
LEFT JOIN estaciones e ON a.estacion_id = e.id
LEFT JOIN sensores_configurados sc ON a.sensor_id = sc.id
LEFT JOIN usuarios ur ON a.usuario_reconocio = ur.id
LEFT JOIN usuarios ures ON a.usuario_resolvio = ures.id
WHERE a.resuelta = FALSE
ORDER BY a.tipo DESC, a.created_at DESC;

-- Vista de estadísticas de estaciones
CREATE VIEW vista_estadisticas_estaciones AS
SELECT 
    e.id,
    e.nombre,
    e.codigo,
    e.estado,
    e.nivel_bateria,
    e.intensidad_senal,
    e.version_firmware,
    e.fecha_instalacion,
    e.proximo_mantenimiento,
    p.nombre as parcela_nombre,
    z.nombre as zona_nombre,
    COUNT(DISTINCT sc.id) as total_sensores,
    COUNT(DISTINCT ls.id) as total_senales_24h,
    COUNT(DISTINCT CASE WHEN ls.procesado_exitoso = 1 THEN ls.id END) as senales_exitosas_24h,
    COUNT(DISTINCT CASE WHEN ls.procesado_exitoso = 0 THEN ls.id END) as senales_error_24h,
    CASE 
        WHEN COUNT(DISTINCT ls.id) > 0 THEN 
            ROUND((COUNT(DISTINCT CASE WHEN ls.procesado_exitoso = 1 THEN ls.id END) / COUNT(DISTINCT ls.id)) * 100, 2)
        ELSE 0 
    END as tasa_exito_24h,
    MAX(ls.timestamp) as ultima_senal,
    MAX(ds.fecha_envio) as ultimo_dato,
    CASE 
        WHEN MAX(ds.fecha_envio) >= DATE_SUB(NOW(), INTERVAL e.intervalo_esperado MINUTE) THEN TRUE
        ELSE FALSE
    END as datos_frescos
FROM estaciones e
LEFT JOIN parcelas p ON e.parcela_id = p.id
LEFT JOIN zonas z ON p.zona_id = z.id
LEFT JOIN sensores_configurados sc ON e.id = sc.estacion_id AND sc.estado = 'activo'
LEFT JOIN log_senales ls ON e.id = ls.estacion_id AND ls.timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
LEFT JOIN datos_sensores ds ON e.parcela_id = ds.parcela_id
GROUP BY e.id
ORDER BY e.nombre;

-- =====================================================
-- ÍNDICES ADICIONALES PARA OPTIMIZACIÓN
-- =====================================================

CREATE INDEX idx_datos_sensores_parcela_fecha ON datos_sensores(parcela_id, fecha_envio);
CREATE INDEX idx_datos_sensores_estacion_fecha ON datos_sensores(estacion_id, fecha_envio);
CREATE INDEX idx_alertas_tipo_fecha ON alertas(tipo, created_at);
CREATE INDEX idx_audit_logs_user_date ON audit_logs(user_id, created_at);
CREATE INDEX idx_log_senales_estacion_timestamp ON log_senales(estacion_id, timestamp);
CREATE INDEX idx_sensores_parcela_dashboard ON sensores_configurados(parcela_id, mostrar_en_dashboard);

-- =====================================================
-- FINALIZADO - BASE DE DATOS COMPLETA
-- =====================================================

SELECT 'Base de datos CESAL Nawpariy creada exitosamente' as mensaje;
SELECT COUNT(*) as total_tablas FROM information_schema.tables WHERE table_schema = 'cesal_nawpariy';
SELECT 'Datos de prueba insertados correctamente' as estado;

-- Base de datos para Sistema IoT Agroclimático CESAL
-- Versión simplificada para demo

CREATE DATABASE IF NOT EXISTS cesal_iot CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cesal_iot;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    nivel ENUM('admin', 'operador', 'visualizador') DEFAULT 'visualizador',
    estado ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo',
    departamento VARCHAR(100),
    avatar VARCHAR(10),
    ultimo_acceso TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de zonas
CREATE TABLE IF NOT EXISTS zonas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    distrito VARCHAR(100),
    region VARCHAR(100) DEFAULT 'Apurímac',
    pais VARCHAR(100) DEFAULT 'Perú',
    cultivo VARCHAR(100),
    area_hectareas DECIMAL(10,2),
    altitud INT,
    ubicacion VARCHAR(255),
    estado ENUM('activa', 'inactiva') DEFAULT 'activa',
    color VARCHAR(7) DEFAULT '#10B981',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de parcelas
CREATE TABLE IF NOT EXISTS parcelas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    zona_id INT,
    area_hectareas DECIMAL(10,2),
    tipo_cultivo VARCHAR(100),
    ubicacion VARCHAR(255),
    estado ENUM('activa', 'inactiva') DEFAULT 'activa',
    fecha_siembra DATE,
    fecha_cosecha_estimada DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (zona_id) REFERENCES zonas(id) ON DELETE SET NULL
);

-- Tabla de estaciones meteorológicas
CREATE TABLE IF NOT EXISTS estaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT,
    parcela_id INT,
    latitud DECIMAL(10, 8),
    longitud DECIMAL(11, 8),
    altitud INT,
    estado ENUM('online', 'offline', 'warning') DEFAULT 'offline',
    tipo_conexion VARCHAR(50) DEFAULT 'wifi',
    frecuencia_envio INT DEFAULT 300,
    nivel_bateria INT DEFAULT 100,
    intensidad_senal INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE CASCADE
);

-- Tabla de tipos de sensores
CREATE TABLE IF NOT EXISTS tipos_sensores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo VARCHAR(50) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    unidad VARCHAR(20),
    categoria VARCHAR(50),
    rango_min DECIMAL(10,2),
    rango_max DECIMAL(10,2),
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de sensores configurados
CREATE TABLE IF NOT EXISTS sensores_configurados (
    id VARCHAR(50) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    serie VARCHAR(100),
    modelo VARCHAR(100),
    tipo_sensor_id INT,
    estacion_id INT,
    parcela_id INT,
    zona_id INT,
    estado ENUM('activo', 'inactivo', 'mantenimiento') DEFAULT 'activo',
    mostrar_en_dashboard BOOLEAN DEFAULT FALSE,
    alertas_habilitadas BOOLEAN DEFAULT FALSE,
    umbral_min DECIMAL(10,2),
    umbral_max DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (tipo_sensor_id) REFERENCES tipos_sensores(id),
    FOREIGN KEY (estacion_id) REFERENCES estaciones(id) ON DELETE CASCADE,
    FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE CASCADE,
    FOREIGN KEY (zona_id) REFERENCES zonas(id) ON DELETE CASCADE
);

-- Tabla de datos de sensores
CREATE TABLE IF NOT EXISTS datos_sensores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    estacion_id INT,
    parcela_id INT,
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_local TIMESTAMP,
    temp_ambiente DECIMAL(5,2),
    humedad_ambiente DECIMAL(5,2),
    radiacion DECIMAL(8,2),
    viento_vel DECIMAL(5,2),
    viento_dir INT,
    lluvia DECIMAL(6,2),
    humedad_suelo DECIMAL(5,2),
    temp_suelo DECIMAL(5,2),
    ph DECIMAL(4,2),
    conductividad DECIMAL(8,2),
    nitrogeno DECIMAL(6,2),
    fosforo DECIMAL(6,2),
    potasio DECIMAL(6,2),
    nivel_bateria INT,
    intensidad_senal INT,
    datos_raw JSON,
    calidad_datos ENUM('excelente', 'buena', 'regular', 'mala') DEFAULT 'buena',
    procesado BOOLEAN DEFAULT TRUE,
    INDEX idx_fecha_envio (fecha_envio),
    INDEX idx_parcela_fecha (parcela_id, fecha_envio),
    INDEX idx_estacion_fecha (estacion_id, fecha_envio),
    FOREIGN KEY (estacion_id) REFERENCES estaciones(id) ON DELETE CASCADE,
    FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE CASCADE
);

-- Tabla de alertas
CREATE TABLE IF NOT EXISTS alertas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    mensaje TEXT NOT NULL,
    tipo ENUM('info', 'warning', 'critical') DEFAULT 'info',
    parcela_id INT,
    estacion_id INT,
    sensor_id VARCHAR(50),
    valor_actual DECIMAL(10,2),
    valor_umbral DECIMAL(10,2),
    resuelta BOOLEAN DEFAULT FALSE,
    reconocida BOOLEAN DEFAULT FALSE,
    fecha_reconocimiento TIMESTAMP NULL,
    fecha_resolucion TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE CASCADE,
    FOREIGN KEY (estacion_id) REFERENCES estaciones(id) ON DELETE SET NULL,
    FOREIGN KEY (sensor_id) REFERENCES sensores_configurados(id) ON DELETE SET NULL
);

-- Insertar datos demo
INSERT INTO usuarios (nombre, email, nivel, avatar, departamento) VALUES
('Usuario Demo', 'demo@cesal.org', 'admin', 'UD', 'Desarrollo'),
('Operador Campo', 'operador@cesal.org', 'operador', 'OC', 'Campo'),
('Visualizador', 'viewer@cesal.org', 'visualizador', 'VI', 'Monitoreo');

INSERT INTO zonas (nombre, descripcion, distrito, cultivo, area_hectareas, altitud, ubicacion) VALUES
('Zona Experimental', 'Zona de pruebas y experimentación', 'Andahuaylas', 'Papa', 5.0, 3200, 'Sector Norte'),
('Zona Productiva', 'Zona de producción principal', 'Chincheros', 'Quinua', 8.5, 3400, 'Sector Sur');

INSERT INTO parcelas (nombre, descripcion, zona_id, area_hectareas, tipo_cultivo, ubicacion) VALUES
('Parcela Norte', 'Parcela experimental norte', 1, 2.5, 'Papa', 'Coordenadas: -13.6333, -72.8833'),
('Parcela Sur', 'Parcela productiva sur', 2, 3.2, 'Quinua', 'Coordenadas: -13.6400, -72.8900');

INSERT INTO estaciones (nombre, codigo, descripcion, parcela_id, latitud, longitud, altitud, estado) VALUES
('Estación Norte', 'EST001', 'Estación meteorológica zona norte', 1, -13.6333, -72.8833, 3200, 'online'),
('Estación Sur', 'EST002', 'Estación meteorológica zona sur', 2, -13.6400, -72.8900, 3400, 'online');

INSERT INTO tipos_sensores (tipo, nombre, unidad, categoria, rango_min, rango_max) VALUES
('temperatura', 'Sensor de Temperatura Ambiente', '°C', 'Meteorológico', -10, 50),
('humedad', 'Sensor de Humedad Ambiente', '%', 'Meteorológico', 0, 100),
('radiacion', 'Sensor de Radiación Solar', 'W/m²', 'Meteorológico', 0, 1500),
('viento', 'Sensor de Velocidad del Viento', 'm/s', 'Meteorológico', 0, 50),
('lluvia', 'Pluviómetro', 'mm', 'Meteorológico', 0, 200),
('suelo', 'Sensor de Humedad del Suelo', '%', 'Edáfico', 0, 100);

-- Insertar algunos datos de sensores demo
INSERT INTO datos_sensores (estacion_id, parcela_id, temp_ambiente, humedad_ambiente, humedad_suelo, nivel_bateria, intensidad_senal) VALUES
(1, 1, 18.5, 65.2, 45.8, 85, 75),
(1, 1, 19.2, 63.8, 46.2, 85, 75),
(2, 2, 17.8, 68.5, 42.3, 90, 80),
(2, 2, 18.1, 67.2, 43.1, 90, 80);

COMMIT;

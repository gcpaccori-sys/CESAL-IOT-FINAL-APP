-- =============================================
-- CREAR SISTEMA DE ALERTAS COMPLETO
-- =============================================

-- 1. Crear tabla alertas_configuradas
CREATE TABLE IF NOT EXISTS alertas_configuradas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    categoria ENUM('CLIMATICA', 'SUELO', 'NUTRIENTE', 'ENFERMEDAD', 'SISTEMA') NOT NULL,
    campo_sensor VARCHAR(50) NOT NULL COMMENT 'Campo de datos_sensores a evaluar',
    operador ENUM('>', '<', '>=', '<=', '=', '!=', 'BETWEEN') NOT NULL,
    valor_umbral DECIMAL(10,2) NOT NULL,
    valor_umbral_max DECIMAL(10,2) NULL COMMENT 'Para operador BETWEEN',
    duracion_minima_minutos INT NOT NULL DEFAULT 30,
    ventana_evaluacion_horas INT NOT NULL DEFAULT 24,
    nivel_severidad ENUM('INFO', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL DEFAULT 'MEDIUM',
    debounce_minutos INT NOT NULL DEFAULT 30,
    aplica_a_todas_parcelas BOOLEAN DEFAULT FALSE,
    parcela_id INT NULL,
    zona_id INT NULL,
    estacion_id INT NULL,
    enviar_email BOOLEAN DEFAULT TRUE,
    emails_destino TEXT COMMENT 'JSON array de emails',
    mensaje_personalizado TEXT,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT NULL,
    INDEX idx_campo_sensor (campo_sensor),
    INDEX idx_categoria (categoria),
    INDEX idx_activo (activo),
    INDEX idx_parcela (parcela_id),
    INDEX idx_zona (zona_id),
    INDEX idx_estacion (estacion_id)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- 2. Crear tabla alertas principal
CREATE TABLE IF NOT EXISTS alertas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('info', 'warning', 'critical') NOT NULL DEFAULT 'info',
    mensaje TEXT NOT NULL,
    parcela_id INT NULL,
    estacion_id INT NULL,
    sensor_id VARCHAR(50) NULL,
    resuelta BOOLEAN DEFAULT FALSE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_resolucion TIMESTAMP NULL,
    resuelto_por INT NULL,
    notas_resolucion TEXT NULL,
    alerta_configurada_id INT NULL,
    email_enviado BOOLEAN DEFAULT FALSE,
    fecha_email TIMESTAMP NULL,
    INDEX idx_tipo (tipo),
    INDEX idx_resuelta (resuelta),
    INDEX idx_parcela (parcela_id),
    INDEX idx_estacion (estacion_id),
    INDEX idx_fecha (fecha_creacion),
    INDEX idx_alerta_configurada (alerta_configurada_id),
    INDEX idx_sensor (sensor_id)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- 3. Crear tablas auxiliares del sistema de alertas
CREATE TABLE IF NOT EXISTS alertas_evaluaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alerta_configurada_id INT NOT NULL,
    fecha_evaluacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    condicion_cumplida BOOLEAN NOT NULL,
    valor_actual DECIMAL(10,2),
    valor_umbral DECIMAL(10,2),
    parcela_id INT,
    estacion_id INT,
    datos_sensor_id BIGINT COMMENT 'ID del registro en datos_sensores que disparó la evaluación',
    alerta_generada_id INT NULL,
    INDEX idx_alerta_config (alerta_configurada_id),
    INDEX idx_fecha (fecha_evaluacion),
    INDEX idx_parcela (parcela_id),
    INDEX idx_estacion (estacion_id)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

CREATE TABLE IF NOT EXISTS alertas_emails_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alerta_id INT NOT NULL,
    email_destino VARCHAR(255) NOT NULL,
    asunto VARCHAR(500),
    cuerpo TEXT,
    enviado_exitoso BOOLEAN DEFAULT FALSE,
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    error_mensaje TEXT NULL,
    INDEX idx_alerta (alerta_id),
    INDEX idx_fecha (fecha_envio),
    INDEX idx_enviado (enviado_exitoso)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- =============================================
-- AGREGAR FOREIGN KEYS
-- =============================================

-- Foreign keys para alertas_configuradas
ALTER TABLE alertas_configuradas 
    ADD CONSTRAINT fk_alertas_config_parcela 
        FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_alertas_config_zona 
        FOREIGN KEY (zona_id) REFERENCES zonas(id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_alertas_config_estacion 
        FOREIGN KEY (estacion_id) REFERENCES estaciones(id) ON DELETE SET NULL;

-- Foreign keys para alertas
ALTER TABLE alertas 
    ADD CONSTRAINT fk_alertas_parcela 
        FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_alertas_estacion 
        FOREIGN KEY (estacion_id) REFERENCES estaciones(id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_alertas_sensor 
        FOREIGN KEY (sensor_id) REFERENCES sensores_configurados(id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_alertas_configurada 
        FOREIGN KEY (alerta_configurada_id) REFERENCES alertas_configuradas(id) ON DELETE SET NULL;

-- Foreign keys para alertas_evaluaciones
ALTER TABLE alertas_evaluaciones 
    ADD CONSTRAINT fk_alertas_eval_config 
        FOREIGN KEY (alerta_configurada_id) REFERENCES alertas_configuradas(id) ON DELETE CASCADE,
    ADD CONSTRAINT fk_alertas_eval_alerta 
        FOREIGN KEY (alerta_generada_id) REFERENCES alertas(id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_alertas_eval_parcela 
        FOREIGN KEY (parcela_id) REFERENCES parcelas(id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_alertas_eval_estacion 
        FOREIGN KEY (estacion_id) REFERENCES estaciones(id) ON DELETE SET NULL;

-- Foreign keys para alertas_emails_log
ALTER TABLE alertas_emails_log 
    ADD CONSTRAINT fk_alertas_email_alerta 
        FOREIGN KEY (alerta_id) REFERENCES alertas(id) ON DELETE CASCADE;

-- =============================================
-- INSERTAR DATOS DE EJEMPLO
-- =============================================

INSERT IGNORE INTO alertas_configuradas 
(nombre, descripcion, categoria, campo_sensor, operador, valor_umbral, duracion_minima_minutos, nivel_severidad, enviar_email, emails_destino, mensaje_personalizado, activo) 
VALUES
('Helada Severa', 'Temperatura crítica de 4°C o menos que requiere acción inmediata', 'CLIMATICA', 'temp_ambiente', '<=', 4.0, 30, 'CRITICAL', TRUE, '["admin@example.com"]', 'ALERTA CRÍTICA: Helada detectada. Active riego anti-helada y cubra plantas inmediatamente.', TRUE),
('Temperatura Alta Extrema', 'Temperatura superior a 33°C con riesgo de estrés térmico', 'CLIMATICA', 'temp_ambiente', '>=', 33.0, 60, 'HIGH', TRUE, '["admin@example.com"]', 'ALERTA: Temperatura extrema detectada. Active nebulización y proteja cultivos.', TRUE),
('Humedad Ambiente Baja', 'Humedad ambiente inferior al 30% con riesgo de estrés hídrico', 'CLIMATICA', 'humedad_ambiente', '<', 30.0, 120, 'MEDIUM', TRUE, '["admin@example.com"]', 'Alerta: Humedad ambiente baja. Considere riego suplementario.', TRUE),
('Humedad Suelo Baja Crítica', 'Humedad del suelo inferior al 20% requiere riego urgente', 'SUELO', 'humedad_suelo', '<', 20.0, 60, 'HIGH', TRUE, '["admin@example.com"]', 'ALERTA: Humedad del suelo crítica. Riego urgente requerido.', TRUE),
('Batería Baja', 'Nivel de batería inferior al 20%', 'SISTEMA', 'nivel_bateria', '<', 20.0, 60, 'LOW', TRUE, '["admin@example.com"]', 'Alerta: Batería baja en estación de monitoreo. Reemplazo o recarga necesaria.', TRUE);

-- =============================================
-- CREAR VISTAS
-- =============================================

DROP VIEW IF EXISTS vista_alertas_activas;
CREATE VIEW vista_alertas_activas AS
SELECT 
    a.*,
    ac.nombre as regla_nombre,
    ac.categoria as regla_categoria,
    p.nombre as parcela_nombre,
    z.nombre as zona_nombre,
    e.nombre as estacion_nombre,
    sc.nombre as sensor_nombre,
    ts.nombre as tipo_sensor_nombre,
    ts.unidad
FROM alertas a
LEFT JOIN alertas_configuradas ac ON a.alerta_configurada_id = ac.id
LEFT JOIN parcelas p ON a.parcela_id = p.id
LEFT JOIN zonas z ON p.zona_id = z.id
LEFT JOIN estaciones e ON a.estacion_id = e.id
LEFT JOIN sensores_configurados sc ON a.sensor_id = sc.id
LEFT JOIN tipos_sensores ts ON sc.tipo_sensor_id = ts.id
WHERE a.resuelta = 0
ORDER BY 
    CASE a.tipo 
        WHEN 'critical' THEN 1
        WHEN 'warning' THEN 2
        WHEN 'info' THEN 3
        ELSE 4
    END,
    a.fecha_creacion DESC;

DROP VIEW IF EXISTS vista_estadisticas_alertas;
CREATE VIEW vista_estadisticas_alertas AS
SELECT 
    ac.id,
    ac.nombre,
    ac.categoria,
    ac.nivel_severidad,
    COUNT(ae.id) as total_evaluaciones,
    SUM(CASE WHEN ae.condicion_cumplida = 1 THEN 1 ELSE 0 END) as evaluaciones_positivas,
    COUNT(DISTINCT a.id) as alertas_generadas,
    MAX(ae.fecha_evaluacion) as ultima_evaluacion,
    ac.activo
FROM alertas_configuradas ac
LEFT JOIN alertas_evaluaciones ae ON ac.id = ae.alerta_configurada_id
LEFT JOIN alertas a ON ae.alerta_generada_id = a.id
GROUP BY ac.id, ac.nombre, ac.categoria, ac.nivel_severidad, ac.activo;

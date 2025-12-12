-- =============================================
-- TABLA PARA RELACIONAR ALERTAS CON SENSORES
-- =============================================

CREATE TABLE IF NOT EXISTS alertas_sensores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alerta_configurada_id INT NOT NULL,
    estacion_id INT NOT NULL,
    campo_sensor VARCHAR(50) NOT NULL COMMENT 'Campo específico del sensor a monitorear',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_alerta (alerta_configurada_id),
    INDEX idx_estacion (estacion_id),
    INDEX idx_campo (campo_sensor),
    CONSTRAINT fk_alertas_sensores_alerta 
        FOREIGN KEY (alerta_configurada_id) 
        REFERENCES alertas_configuradas(id) 
        ON DELETE CASCADE,
    CONSTRAINT fk_alertas_sensores_estacion 
        FOREIGN KEY (estacion_id) 
        REFERENCES estaciones(id) 
        ON DELETE CASCADE,
    UNIQUE KEY unique_alerta_estacion_campo (alerta_configurada_id, estacion_id, campo_sensor)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- =============================================
-- INSERTAR RELACIONES DE EJEMPLO PARA ALERTAS EXISTENTES
-- =============================================

-- Obtener IDs de alertas configuradas y estaciones para crear relaciones
-- Estas relaciones conectan las alertas con estaciones específicas y sus sensores

-- Helada Severa - aplicar a todas las estaciones con sensor de temperatura
INSERT IGNORE INTO alertas_sensores (alerta_configurada_id, estacion_id, campo_sensor)
SELECT 
    ac.id,
    e.id,
    'temp_ambiente'
FROM alertas_configuradas ac
CROSS JOIN estaciones e
WHERE ac.nombre = 'Helada Severa'
AND ac.activo = 1;

-- Temperatura Alta Extrema - aplicar a todas las estaciones con sensor de temperatura
INSERT IGNORE INTO alertas_sensores (alerta_configurada_id, estacion_id, campo_sensor)
SELECT 
    ac.id,
    e.id,
    'temp_ambiente'
FROM alertas_configuradas ac
CROSS JOIN estaciones e
WHERE ac.nombre = 'Temperatura Alta Extrema'
AND ac.activo = 1;

-- Humedad Ambiente Baja - aplicar a todas las estaciones con sensor de humedad ambiente
INSERT IGNORE INTO alertas_sensores (alerta_configurada_id, estacion_id, campo_sensor)
SELECT 
    ac.id,
    e.id,
    'humedad_ambiente'
FROM alertas_configuradas ac
CROSS JOIN estaciones e
WHERE ac.nombre = 'Humedad Ambiente Baja'
AND ac.activo = 1;

-- Humedad Suelo Baja Crítica - aplicar a todas las estaciones con sensor de humedad de suelo
INSERT IGNORE INTO alertas_sensores (alerta_configurada_id, estacion_id, campo_sensor)
SELECT 
    ac.id,
    e.id,
    'humedad_suelo'
FROM alertas_configuradas ac
CROSS JOIN estaciones e
WHERE ac.nombre = 'Humedad Suelo Baja Crítica'
AND ac.activo = 1;

-- Batería Baja - aplicar a todas las estaciones
INSERT IGNORE INTO alertas_sensores (alerta_configurada_id, estacion_id, campo_sensor)
SELECT 
    ac.id,
    e.id,
    'nivel_bateria'
FROM alertas_configuradas ac
CROSS JOIN estaciones e
WHERE ac.nombre = 'Batería Baja'
AND ac.activo = 1;

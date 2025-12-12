-- =============================================
-- ACTUALIZAR TABLA alertas_sensores CON UMBRALES Y PERÍODOS INDIVIDUALES
-- =============================================

-- Agregar columnas para umbral y período de evaluación por sensor
ALTER TABLE alertas_sensores
ADD COLUMN IF NOT EXISTS operador VARCHAR(10) DEFAULT '>=' COMMENT 'Operador de comparación: >, <, >=, <=, =, !=, BETWEEN',
ADD COLUMN IF NOT EXISTS valor_umbral DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT 'Valor umbral para este sensor específico',
ADD COLUMN IF NOT EXISTS valor_umbral_max DECIMAL(10,2) NULL COMMENT 'Valor máximo para operador BETWEEN',
ADD COLUMN IF NOT EXISTS periodo_evaluacion ENUM('hora', 'dia', 'semana') DEFAULT 'dia' COMMENT 'Período de tiempo para evaluar los datos',
ADD COLUMN IF NOT EXISTS activo BOOLEAN DEFAULT TRUE COMMENT 'Si este sensor está activo en la alerta';

-- Actualizar sensores existentes con valores por defecto basados en la alerta configurada
UPDATE alertas_sensores asens
INNER JOIN alertas_configuradas ac ON asens.alerta_configurada_id = ac.id
SET 
    asens.operador = ac.operador,
    asens.valor_umbral = ac.valor_umbral,
    asens.valor_umbral_max = ac.valor_umbral_max,
    asens.periodo_evaluacion = CASE 
        WHEN ac.ventana_evaluacion_horas <= 1 THEN 'hora'
        WHEN ac.ventana_evaluacion_horas <= 24 THEN 'dia'
        ELSE 'semana'
    END,
    asens.activo = TRUE
WHERE asens.operador IS NULL OR asens.operador = '';

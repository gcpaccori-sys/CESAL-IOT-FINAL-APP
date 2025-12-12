-- =============================================
-- ACTUALIZAR TABLA alertas_sensores
-- Agregar campos faltantes para activación/desactivación
-- =============================================

-- Agregar columnas faltantes a alertas_sensores
ALTER TABLE alertas_sensores 
ADD COLUMN IF NOT EXISTS operador VARCHAR(10) DEFAULT '>' COMMENT 'Operador de comparación: >, <, >=, <=, =, !=, BETWEEN',
ADD COLUMN IF NOT EXISTS valor_umbral DECIMAL(10,2) NULL COMMENT 'Valor umbral específico para este sensor',
ADD COLUMN IF NOT EXISTS valor_umbral_max DECIMAL(10,2) NULL COMMENT 'Valor umbral máximo para operador BETWEEN',
ADD COLUMN IF NOT EXISTS periodo_evaluacion VARCHAR(20) DEFAULT 'hora' COMMENT 'Periodo de evaluación: dia, hora, 5min',
ADD COLUMN IF NOT EXISTS activo BOOLEAN DEFAULT TRUE COMMENT 'Sensor activo en esta alerta',
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Crear índice para búsquedas por estado activo
CREATE INDEX IF NOT EXISTS idx_alertas_sensores_activo ON alertas_sensores(activo);

-- Actualizar registros existentes para que estén activos por defecto
UPDATE alertas_sensores SET activo = TRUE WHERE activo IS NULL;

-- Mostrar estructura actualizada
DESCRIBE alertas_sensores;

SELECT 'Tabla alertas_sensores actualizada exitosamente' as mensaje;

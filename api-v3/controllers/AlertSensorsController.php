<?php
/**
 * Controlador para gestionar sensores en alertas configuradas
 * Permite activar/desactivar sensores específicos en cada alerta
 */

class AlertSensorsController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    /**
     * Obtener todos los sensores asociados a una alerta configurada
     */
    public function getAlertSensors($alertaConfigId) {
        try {
            $sensors = $this->db->fetchAll("
                SELECT 
                    als.*,
                    e.nombre as estacion_nombre,
                    e.ubicacion as estacion_ubicacion,
                    ts.nombre as tipo_sensor_nombre,
                    ts.unidad as sensor_unidad
                FROM alertas_sensores als
                INNER JOIN estaciones e ON als.estacion_id = e.id
                LEFT JOIN tipos_sensores ts ON ts.campo_bd = als.campo_sensor
                WHERE als.alerta_configurada_id = ?
                ORDER BY e.nombre, als.campo_sensor
            ", [$alertaConfigId]);
            
            return Response::success($sensors, 'Sensores de alerta obtenidos exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener sensores: ' . $e->getMessage(), 500);
        }
    }
    
    /**
     * Agregar un sensor a una alerta configurada
     */
    public function addSensorToAlert() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            Validator::required($input, ['alerta_configurada_id', 'estacion_id', 'campo_sensor']);
            
            // Verificar que no exista ya
            $existing = $this->db->fetchOne("
                SELECT id FROM alertas_sensores 
                WHERE alerta_configurada_id = ? 
                AND estacion_id = ? 
                AND campo_sensor = ?
            ", [$input['alerta_configurada_id'], $input['estacion_id'], $input['campo_sensor']]);
            
            if ($existing) {
                return Response::error('Este sensor ya está asociado a la alerta', 400);
            }
            
            $data = [
                'alerta_configurada_id' => $input['alerta_configurada_id'],
                'estacion_id' => $input['estacion_id'],
                'campo_sensor' => Validator::sanitize($input['campo_sensor']),
                'operador' => $input['operador'] ?? '>',
                'valor_umbral' => $input['valor_umbral'] ?? null,
                'valor_umbral_max' => $input['valor_umbral_max'] ?? null,
                'periodo_evaluacion' => $input['periodo_evaluacion'] ?? 'hora',
                'activo' => $input['activo'] ?? true
            ];
            
            $id = $this->db->insert('alertas_sensores', $data);
            
            return Response::success(['id' => $id], 'Sensor agregado a la alerta exitosamente', 201);
        } catch (Exception $e) {
            return Response::error('Error al agregar sensor: ' . $e->getMessage(), 500);
        }
    }
    
    /**
     * Actualizar configuración de un sensor en una alerta
     */
    public function updateAlertSensor($id) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            $updateFields = ['operador', 'valor_umbral', 'valor_umbral_max', 'periodo_evaluacion', 'activo'];
            
            $data = [];
            foreach ($updateFields as $field) {
                if (isset($input[$field])) {
                    $data[$field] = $input[$field];
                }
            }
            
            if (empty($data)) {
                return Response::error('No hay datos para actualizar', 400);
            }
            
            $affected = $this->db->update('alertas_sensores', $data, 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Sensor de alerta no encontrado', 404);
            }
            
            return Response::success(null, 'Sensor de alerta actualizado exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al actualizar sensor: ' . $e->getMessage(), 500);
        }
    }
    
    /**
     * Activar/Desactivar un sensor en una alerta
     */
    public function toggleSensorStatus($id) {
        try {
            $sensor = $this->db->fetchOne("SELECT activo FROM alertas_sensores WHERE id = ?", [$id]);
            
            if (!$sensor) {
                return Response::error('Sensor de alerta no encontrado', 404);
            }
            
            $newStatus = !$sensor['activo'];
            
            $this->db->update('alertas_sensores', [
                'activo' => $newStatus
            ], 'id = ?', [$id]);
            
            return Response::success([
                'activo' => $newStatus
            ], 'Estado del sensor actualizado exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al cambiar estado: ' . $e->getMessage(), 500);
        }
    }
    
    /**
     * Eliminar un sensor de una alerta
     */
    public function removeSensorFromAlert($id) {
        try {
            $affected = $this->db->delete('alertas_sensores', 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Sensor de alerta no encontrado', 404);
            }
            
            return Response::success(null, 'Sensor eliminado de la alerta exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al eliminar sensor: ' . $e->getMessage(), 500);
        }
    }
    
    /**
     * Agregar múltiples sensores a una alerta (bulk)
     */
    public function bulkAddSensors() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input || !isset($input['alerta_configurada_id']) || !isset($input['sensores'])) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            $alertaId = $input['alerta_configurada_id'];
            $sensores = $input['sensores'];
            
            if (!is_array($sensores) || empty($sensores)) {
                return Response::error('Debe proporcionar al menos un sensor', 400);
            }
            
            $this->db->beginTransaction();
            
            try {
                $added = 0;
                $skipped = 0;
                
                foreach ($sensores as $sensor) {
                    // Verificar que no exista
                    $existing = $this->db->fetchOne("
                        SELECT id FROM alertas_sensores 
                        WHERE alerta_configurada_id = ? 
                        AND estacion_id = ? 
                        AND campo_sensor = ?
                    ", [$alertaId, $sensor['estacion_id'], $sensor['campo_sensor']]);
                    
                    if ($existing) {
                        $skipped++;
                        continue;
                    }
                    
                    $this->db->insert('alertas_sensores', [
                        'alerta_configurada_id' => $alertaId,
                        'estacion_id' => $sensor['estacion_id'],
                        'campo_sensor' => $sensor['campo_sensor'],
                        'operador' => $sensor['operador'] ?? '>',
                        'valor_umbral' => $sensor['valor_umbral'] ?? null,
                        'valor_umbral_max' => $sensor['valor_umbral_max'] ?? null,
                        'periodo_evaluacion' => $sensor['periodo_evaluacion'] ?? 'hora',
                        'activo' => $sensor['activo'] ?? true
                    ]);
                    
                    $added++;
                }
                
                $this->db->commit();
                
                return Response::success([
                    'added' => $added,
                    'skipped' => $skipped
                ], "Sensores agregados: $added, omitidos: $skipped");
            } catch (Exception $e) {
                $this->db->rollback();
                throw $e;
            }
        } catch (Exception $e) {
            return Response::error('Error al agregar sensores: ' . $e->getMessage(), 500);
        }
    }
}

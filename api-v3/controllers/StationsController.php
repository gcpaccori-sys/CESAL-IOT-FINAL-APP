<?php
/**
 * Controlador de estaciones meteorológicas
 */

class StationsController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function getStations() {
        try {
            $parcela_id = $_GET['parcela_id'] ?? null;
            
            $whereClause = "";
            $params = [];
            
            if ($parcela_id) {
                $whereClause = "WHERE e.parcela_id = ?";
                $params[] = $parcela_id;
            }
            
            $stations = $this->db->fetchAll("
                SELECT 
                    e.*,
                    p.nombre as parcela_nombre,
                    z.nombre as zona_nombre,
                    COUNT(DISTINCT sc.id) as total_sensores,
                    COUNT(DISTINCT CASE WHEN sc.mostrar_en_dashboard = 1 THEN sc.id END) as sensores_dashboard,
                    MAX(ds.fecha_envio) as ultima_lectura
                FROM estaciones e
                LEFT JOIN parcelas p ON e.parcela_id = p.id
                LEFT JOIN zonas z ON p.zona_id = z.id
                LEFT JOIN sensores_configurados sc ON e.id = sc.estacion_id AND sc.estado = 'activo'
                LEFT JOIN datos_sensores ds ON e.id = ds.estacion_id
                {$whereClause}
                GROUP BY e.id
                ORDER BY e.nombre
            ", $params);
            
            return Response::success($stations, 'Estaciones obtenidas exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener estaciones: ' . $e->getMessage(), 500);
        }
    }
    
    public function getStation($id) {
        try {
            $station = $this->db->fetchOne("
                SELECT 
                    e.*,
                    p.nombre as parcela_nombre,
                    z.nombre as zona_nombre
                FROM estaciones e
                LEFT JOIN parcelas p ON e.parcela_id = p.id
                LEFT JOIN zonas z ON p.zona_id = z.id
                WHERE e.id = ?
            ", [$id]);
            
            if (!$station) {
                return Response::error('Estación no encontrada', 404);
            }
            
            // Obtener sensores de la estación
            $sensors = $this->db->fetchAll("
                SELECT 
                    sc.*,
                    ts.nombre as tipo_nombre,
                    ts.unidad
                FROM sensores_configurados sc
                JOIN tipos_sensores ts ON sc.tipo_sensor_id = ts.id
                WHERE sc.estacion_id = ? AND sc.estado = 'activo'
                ORDER BY sc.nombre
            ", [$id]);
            
            $station['sensores'] = $sensors;
            
            return Response::success($station, 'Estación obtenida exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener estación: ' . $e->getMessage(), 500);
        }
    }
    
    public function createStation() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            Validator::required($input, ['nombre', 'codigo', 'parcela_id']);
            
            $data = [
                'nombre' => Validator::sanitize($input['nombre']),
                'codigo' => Validator::sanitize($input['codigo']),
                'descripcion' => Validator::sanitize($input['descripcion'] ?? ''),
                'parcela_id' => $input['parcela_id'],
                'latitud' => $input['latitud'] ?? null,
                'longitud' => $input['longitud'] ?? null,
                'altitud' => $input['altitud'] ?? null,
                'estado' => 'offline',
                'tipo_conexion' => Validator::sanitize($input['tipo_conexion'] ?? 'wifi'),
                'frecuencia_envio' => $input['frecuencia_envio'] ?? 300,
                'nivel_bateria' => 100,
                'intensidad_senal' => 0
            ];
            
            $stationId = $this->db->insert('estaciones', $data);
            
            $this->logAudit('CREATE', 'stations', "Estación creada: {$data['nombre']}", $stationId);
            
            return Response::success(['id' => $stationId], 'Estación creada exitosamente', 201);
        } catch (Exception $e) {
            return Response::error('Error al crear estación: ' . $e->getMessage(), 500);
        }
    }
    
    public function updateStation($id) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            $updateFields = [
                'nombre', 'descripcion', 'latitud', 'longitud', 'altitud',
                'tipo_conexion', 'frecuencia_envio'
            ];
            
            $data = [];
            foreach ($updateFields as $field) {
                if (isset($input[$field])) {
                    if (in_array($field, ['nombre', 'descripcion', 'tipo_conexion'])) {
                        $data[$field] = Validator::sanitize($input[$field]);
                    } else {
                        $data[$field] = $input[$field];
                    }
                }
            }
            
            if (empty($data)) {
                return Response::error('No hay datos para actualizar', 400);
            }
            
            $data['updated_at'] = date('Y-m-d H:i:s');
            
            $affected = $this->db->update('estaciones', $data, 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Estación no encontrada', 404);
            }
            
            $this->logAudit('UPDATE', 'stations', "Estación actualizada: ID {$id}", $id);
            
            return Response::success(null, 'Estación actualizada exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al actualizar estación: ' . $e->getMessage(), 500);
        }
    }
    
    public function deleteStation($id) {
        try {
            $station = $this->db->fetchOne("SELECT nombre FROM estaciones WHERE id = ?", [$id]);
            
            if (!$station) {
                return Response::error('Estación no encontrada', 404);
            }
            
            // Eliminar estación (hard delete ya que puede ser necesario)
            $affected = $this->db->delete('estaciones', 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Error al eliminar estación', 500);
            }
            
            $this->logAudit('DELETE', 'stations', "Estación eliminada: {$station['nombre']}", $id);
            
            return Response::success(null, 'Estación eliminada exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al eliminar estación: ' . $e->getMessage(), 500);
        }
    }
    
    private function logAudit($action, $module, $details, $targetId = null) {
        try {
            $this->db->insert('audit_logs', [
                'user_id' => 1,
                'user_name' => 'Sistema',
                'user_role' => 'admin',
                'action' => $action,
                'module' => $module,
                'details' => $details,
                'ip_address' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
                'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown',
                'severity' => 'info'
            ]);
        } catch (Exception $e) {
            error_log("Audit log error: " . $e->getMessage());
        }
    }
}

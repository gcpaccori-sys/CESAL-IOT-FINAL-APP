<?php
/**
 * Controlador de parcelas
 */

class ParcelsController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function getParcels() {
        try {
            $zona_id = $_GET['zona_id'] ?? null;
            
            $whereClause = "WHERE p.estado = 'activa'";
            $params = [];
            
            if ($zona_id) {
                $whereClause .= " AND p.zona_id = ?";
                $params[] = $zona_id;
            }
            
            $parcels = $this->db->fetchAll("
                SELECT 
                    p.*,
                    z.nombre as zona_nombre,
                    z.cultivo as zona_cultivo,
                    COUNT(DISTINCT e.id) as total_estaciones,
                    COUNT(DISTINCT sc.id) as total_sensores,
                    (SELECT MAX(ds.fecha_envio) 
                     FROM datos_sensores ds 
                     WHERE ds.parcela_id = p.id) as ultima_lectura
                FROM parcelas p
                LEFT JOIN zonas z ON p.zona_id = z.id
                LEFT JOIN estaciones e ON p.id = e.parcela_id
                LEFT JOIN sensores_configurados sc ON e.id = sc.estacion_id AND sc.estado = 'activo'
                {$whereClause}
                GROUP BY p.id
                ORDER BY p.nombre
            ", $params);
            
            return Response::success($parcels, 'Parcelas obtenidas exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener parcelas: ' . $e->getMessage(), 500);
        }
    }
    
    public function getParcel($id) {
        try {
            $parcel = $this->db->fetchOne("
                SELECT 
                    p.*,
                    z.nombre as zona_nombre,
                    z.cultivo as zona_cultivo,
                    z.descripcion as zona_descripcion
                FROM parcelas p
                LEFT JOIN zonas z ON p.zona_id = z.id
                WHERE p.id = ?
            ", [$id]);
            
            if (!$parcel) {
                return Response::error('Parcela no encontrada', 404);
            }
            
            // Obtener estaciones de la parcela
            $stations = $this->db->fetchAll("
                SELECT * FROM estaciones
                WHERE parcela_id = ?
                ORDER BY nombre
            ", [$id]);
            
            $parcel['estaciones'] = $stations;
            
            return Response::success($parcel, 'Parcela obtenida exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener parcela: ' . $e->getMessage(), 500);
        }
    }
    
    public function createParcel() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            Validator::required($input, ['nombre', 'zona_id', 'area_hectareas']);
            
            $data = [
                'nombre' => Validator::sanitize($input['nombre']),
                'descripcion' => Validator::sanitize($input['descripcion'] ?? ''),
                'zona_id' => $input['zona_id'],
                'area_hectareas' => $input['area_hectareas'],
                'tipo_cultivo' => Validator::sanitize($input['tipo_cultivo'] ?? ''),
                'ubicacion' => Validator::sanitize($input['ubicacion'] ?? ''),
                'coordenadas_gps' => isset($input['coordenadas_gps']) ? (is_string($input['coordenadas_gps']) ? $input['coordenadas_gps'] : json_encode($input['coordenadas_gps'])) : null,
                'estado' => 'activa',
                'fecha_siembra' => $input['fecha_siembra'] ?? null,
                'fecha_cosecha_estimada' => $input['fecha_cosecha_estimada'] ?? null
            ];
            
            $parcelId = $this->db->insert('parcelas', $data);
            
            $this->logAudit('CREATE', 'parcels', "Parcela creada: {$data['nombre']}", $parcelId);
            
            return Response::success(['id' => $parcelId], 'Parcela creada exitosamente', 201);
        } catch (Exception $e) {
            return Response::error('Error al crear parcela: ' . $e->getMessage(), 500);
        }
    }
    
    public function updateParcel($id) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            $updateFields = ['nombre', 'descripcion', 'area_hectareas', 'tipo_cultivo', 'ubicacion', 'fecha_siembra', 'fecha_cosecha_estimada', 'coordenadas_gps'];
            
            $data = [];
            foreach ($updateFields as $field) {
                if (isset($input[$field])) {
                    if (in_array($field, ['nombre', 'descripcion', 'tipo_cultivo', 'ubicacion'])) {
                        $data[$field] = Validator::sanitize($input[$field]);
                    } elseif ($field === 'coordenadas_gps') {
                        $data[$field] = is_string($input[$field]) ? $input[$field] : json_encode($input[$field]);
                    } else {
                        $data[$field] = $input[$field];
                    }
                }
            }
            
            if (empty($data)) {
                return Response::error('No hay datos para actualizar', 400);
            }
            
            $data['updated_at'] = date('Y-m-d H:i:s');
            
            $affected = $this->db->update('parcelas', $data, 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Parcela no encontrada', 404);
            }
            
            $this->logAudit('UPDATE', 'parcels', "Parcela actualizada: ID {$id}", $id);
            
            return Response::success(null, 'Parcela actualizada exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al actualizar parcela: ' . $e->getMessage(), 500);
        }
    }
    
    public function deleteParcel($id) {
        try {
            $parcel = $this->db->fetchOne("SELECT nombre FROM parcelas WHERE id = ?", [$id]);
            
            if (!$parcel) {
                return Response::error('Parcela no encontrada', 404);
            }
            
            // Soft delete
            $affected = $this->db->update('parcelas', [
                'estado' => 'inactiva',
                'updated_at' => date('Y-m-d H:i:s')
            ], 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Error al eliminar parcela', 500);
            }
            
            $this->logAudit('DELETE', 'parcels', "Parcela eliminada: {$parcel['nombre']}", $id);
            
            return Response::success(null, 'Parcela eliminada exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al eliminar parcela: ' . $e->getMessage(), 500);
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

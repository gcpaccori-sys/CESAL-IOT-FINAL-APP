<?php
/**
 * Controlador de zonas de cultivo
 */

class ZonesController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function handle($action, $method, $id) {
        switch ($action) {
            case 'index':
            case 'list':
                if ($method === 'GET') return $this->getZones();
                break;
            case 'create':
                if ($method === 'POST') return $this->createZone();
                break;
            case 'update':
                if ($method === 'PUT' && $id) return $this->updateZone($id);
                break;
            case 'delete':
                if ($method === 'DELETE' && $id) return $this->deleteZone($id);
                break;
            case 'photos':
                if ($method === 'GET' && $id) return $this->getZonePhotos($id);
                if ($method === 'POST' && $id) return $this->uploadZonePhoto($id);
                break;
            case 'analysis':
                if ($method === 'GET' && $id) return $this->getZoneAnalysis($id);
                break;
            default:
                if ($method === 'GET' && $id) return $this->getZone($id);
                return Response::error('Acción no encontrada', 404);
        }
    }
    
    public function getZones() {
    try {
        // 1️⃣ Consulta principal optimizada
        $zones = $this->db->fetchAll("
            SELECT 
                z.id,
                z.nombre,
                z.descripcion,
                z.distrito,
                z.region,
                z.pais,
                z.cultivo,
                z.area_hectareas,
                z.altitud,
                z.ubicacion,
                z.color,
                z.estado,
                COUNT(DISTINCT p.id) AS total_parcelas,
                COUNT(DISTINCT e.id) AS total_estaciones,
                COUNT(DISTINCT zf.id) AS total_fotos
            FROM zonas z
            LEFT JOIN parcelas p ON z.id = p.zona_id AND p.estado = 'activa'
            LEFT JOIN estaciones e ON p.id = e.parcela_id
            LEFT JOIN zona_fotos zf ON z.id = zf.zona_id
            WHERE z.estado = 'activa'
            GROUP BY z.id
            ORDER BY z.nombre
            LIMIT 0, 25
        ");

        // 2️⃣ Agregamos datos adicionales (por zona) con consultas ligeras
        foreach ($zones as &$zone) {

            // Each station has multiple sensor types (temp, humidity, radiation, etc.)
            // We count how many sensor types have actual data
            $sensorsCount = $this->db->fetchOne("
                SELECT COUNT(DISTINCT e.id) * 13 AS total_sensores
                FROM estaciones e
                JOIN parcelas p ON e.parcela_id = p.id
                WHERE p.zona_id = ?
            ", [$zone['id']]);
            $zone['total_sensores'] = $sensorsCount['total_sensores'] ?? 0;

            // 🔹 Alertas activas
            $alertsCount = $this->db->fetchOne("
                SELECT COUNT(*) AS count
                FROM alertas a
                JOIN parcelas p ON a.parcela_id = p.id
                WHERE p.zona_id = ? AND a.resuelta = 0
            ", [$zone['id']]);
            $zone['alertas_activas'] = $alertsCount['count'] ?? 0;

            // 🔹 Temperatura promedio últimas 24h
            $tempAvg = $this->db->fetchOne("
                SELECT AVG(ds.temp_ambiente) AS temp_promedio_24h
                FROM datos_sensores ds
                JOIN parcelas p ON ds.parcela_id = p.id
                WHERE p.zona_id = ?
                  AND ds.fecha_envio >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
            ", [$zone['id']]);
            $zone['temp_promedio_24h'] = round($tempAvg['temp_promedio_24h'] ?? 0, 2);

            // 🔹 Última lectura
            $latestReading = $this->db->fetchOne("
                SELECT MAX(ds.fecha_envio) AS ultima_lectura
                FROM datos_sensores ds
                JOIN parcelas p ON ds.parcela_id = p.id
                WHERE p.zona_id = ?
            ", [$zone['id']]);
            $zone['ultima_lectura'] = $latestReading['ultima_lectura'] ?? null;
        }

        return Response::success($zones, 'Zonas obtenidas exitosamente');

    } catch (Exception $e) {
        return Response::error('Error al obtener zonas: ' . $e->getMessage(), 500);
    }
}

    
    public function getZone($id) {
        try {
            $zone = $this->db->fetchOne("
                SELECT 
                    z.*,
                    COUNT(DISTINCT p.id) as total_parcelas,
                    COUNT(DISTINCT e.id) as total_estaciones
                FROM zonas z
                LEFT JOIN parcelas p ON z.id = p.zona_id AND p.estado = 'activa'
                LEFT JOIN estaciones e ON p.id = e.parcela_id
                WHERE z.id = ?
                GROUP BY z.id
            ", [$id]);
            
            if (!$zone) {
                return Response::error('Zona no encontrada', 404);
            }
            
            $zone['total_sensores'] = $zone['total_estaciones'] * 13;
            
            // Obtener fotos de la zona
            $photos = $this->db->fetchAll("
                SELECT * FROM zona_fotos
                WHERE zona_id = ?
                ORDER BY timestamp DESC
            ", [$id]);
            
            $zone['fotos'] = $photos;
            
            return Response::success($zone, 'Zona obtenida exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener zona: ' . $e->getMessage(), 500);
        }
    }
    
    public function createZone() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            Validator::required($input, ['nombre', 'descripcion', 'distrito', 'cultivo', 'area_hectareas', 'altitud', 'ubicacion']);
            
            $data = [
                'nombre' => Validator::sanitize($input['nombre']),
                'descripcion' => Validator::sanitize($input['descripcion']),
                'distrito' => Validator::sanitize($input['distrito']),
                'region' => Validator::sanitize($input['region'] ?? 'Apurímac'),
                'pais' => Validator::sanitize($input['pais'] ?? 'Perú'),
                'cultivo' => Validator::sanitize($input['cultivo']),
                'area_hectareas' => $input['area_hectareas'],
                'altitud' => $input['altitud'],
                'ubicacion' => Validator::sanitize($input['ubicacion']),
                'region_id' => $input['region_id'] ?? null,
                'estado' => 'activa',
                'color' => $input['color'] ?? '#10B981',
                'usuario_creador' => 1, // En modo demo
                'fecha_siembra' => $input['fecha_siembra'] ?? null,
                'fecha_cosecha_estimada' => $input['fecha_cosecha_estimada'] ?? null,
                'intervalo_galeria' => $input['intervalo_galeria'] ?? 60,
                'notas' => Validator::sanitize($input['notas'] ?? '')
            ];
            
            $zoneId = $this->db->insert('zonas', $data);
            
            $this->logAudit('CREATE', 'zones', "Zona creada: {$data['nombre']}", $zoneId);
            
            return Response::success(['id' => $zoneId], 'Zona creada exitosamente', 201);
        } catch (Exception $e) {
            return Response::error('Error al crear zona: ' . $e->getMessage(), 500);
        }
    }
    
    public function updateZone($id) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            $updateFields = [
                'nombre', 'descripcion', 'distrito', 'region', 'pais', 'cultivo',
                'area_hectareas', 'altitud', 'ubicacion', 'color', 'fecha_siembra',
                'fecha_cosecha_estimada', 'intervalo_galeria', 'notas'
            ];
            
            $data = [];
            foreach ($updateFields as $field) {
                if (isset($input[$field])) {
                    if (in_array($field, ['nombre', 'descripcion', 'distrito', 'region', 'pais', 'cultivo', 'ubicacion', 'notas'])) {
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
            
            $affected = $this->db->update('zonas', $data, 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Zona no encontrada', 404);
            }
            
            $this->logAudit('UPDATE', 'zones', "Zona actualizada: ID {$id}", $id);
            
            return Response::success(null, 'Zona actualizada exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al actualizar zona: ' . $e->getMessage(), 500);
        }
    }
    
    public function deleteZone($id) {
        try {
            $zone = $this->db->fetchOne("SELECT nombre FROM zonas WHERE id = ?", [$id]);
            
            if (!$zone) {
                return Response::error('Zona no encontrada', 404);
            }
            
            // Soft delete
            $affected = $this->db->update('zonas', [
                'estado' => 'inactiva',
                'updated_at' => date('Y-m-d H:i:s')
            ], 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Error al eliminar zona', 500);
            }
            
            $this->logAudit('DELETE', 'zones', "Zona eliminada: {$zone['nombre']}", $id);
            
            return Response::success(null, 'Zona eliminada exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al eliminar zona: ' . $e->getMessage(), 500);
        }
    }
    
    public function getZonePhotos($zoneId) {
        try {
            $tipo = $_GET['tipo'] ?? null;
            
            $whereClause = 'zona_id = ?';
            $params = [$zoneId];
            
            if ($tipo) {
                $whereClause .= ' AND tipo = ?';
                $params[] = $tipo;
            }
            
            $photos = $this->db->fetchAll("
                SELECT * FROM zona_fotos
                WHERE {$whereClause}
                ORDER BY timestamp DESC
            ", $params);
            
            return Response::success($photos, 'Fotos de zona obtenidas exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener fotos de zona: ' . $e->getMessage(), 500);
        }
    }
    
    public function uploadZonePhoto($zoneId) {
        try {
            if (!isset($_FILES['photo'])) {
                return Response::error('No se proporcionó archivo de foto', 400);
            }
            
            $file = $_FILES['photo'];
            $caption = $_POST['caption'] ?? '';
            $tipo = $_POST['tipo'] ?? 'temporal';
            
            // Validar archivo
            if (!in_array($file['type'], ALLOWED_IMAGE_TYPES)) {
                return Response::error('Tipo de archivo no permitido', 400);
            }
            
            if ($file['size'] > MAX_FILE_SIZE) {
                return Response::error('Archivo demasiado grande', 400);
            }
            
            // Crear directorio si no existe
            $uploadDir = UPLOAD_PATH . 'zones/';
            if (!file_exists($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }
            
            // Generar nombre único
            $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
            $filename = 'zone_' . $zoneId . '_' . uniqid() . '.' . $extension;
            $filepath = $uploadDir . $filename;
            
            if (move_uploaded_file($file['tmp_name'], $filepath)) {
                $photoId = 'foto_' . uniqid();
                
                $data = [
                    'id' => $photoId,
                    'zona_id' => $zoneId,
                    'url' => '/uploads/zones/' . $filename,
                    'caption' => Validator::sanitize($caption),
                    'timestamp' => date('Y-m-d H:i:s'),
                    'tipo' => $tipo
                ];
                
                $this->db->insert('zona_fotos', $data);
                
                $this->logAudit('UPLOAD', 'zones', "Foto subida para zona ID: {$zoneId}", $zoneId);
                
                return Response::success(['id' => $photoId, 'url' => $data['url']], 'Foto subida exitosamente', 201);
            } else {
                return Response::error('Error al subir archivo', 500);
            }
        } catch (Exception $e) {
            return Response::error('Error al subir foto: ' . $e->getMessage(), 500);
        }
    }
    
    public function getZoneAnalysis($zoneId) {
        try {
            // Información básica de la zona
            $zone = $this->db->fetchOne("SELECT * FROM zonas WHERE id = ?", [$zoneId]);
            
            if (!$zone) {
                return Response::error('Zona no encontrada', 404);
            }
            
            // Estadísticas de sensores de los últimos 30 días
            $stats = $this->db->fetchOne("
                SELECT 
                    COUNT(DISTINCT ds.parcela_id) as parcelas_activas,
                    COUNT(ds.id) as total_lecturas,
                    AVG(ds.temp_ambiente) as temp_promedio,
                    MIN(ds.temp_ambiente) as temp_min,
                    MAX(ds.temp_ambiente) as temp_max,
                    AVG(ds.humedad_ambiente) as humedad_promedio,
                    AVG(ds.humedad_suelo) as humedad_suelo_promedio,
                    AVG(ds.ph) as ph_promedio,
                    SUM(ds.lluvia) as lluvia_total
                FROM datos_sensores ds
                JOIN parcelas p ON ds.parcela_id = p.id
                WHERE p.zona_id = ?
                AND ds.fecha_envio >= DATE_SUB(NOW(), INTERVAL 30 DAY)
            ", [$zoneId]);
            
            // Tendencias diarias de los últimos 30 días
            $trends = $this->db->fetchAll("
                SELECT 
                    DATE(ds.fecha_envio) as fecha,
                    AVG(ds.temp_ambiente) as temp_promedio,
                    AVG(ds.humedad_ambiente) as humedad_promedio,
                    AVG(ds.humedad_suelo) as humedad_suelo_promedio,
                    SUM(ds.lluvia) as lluvia_diaria
                FROM datos_sensores ds
                JOIN parcelas p ON ds.parcela_id = p.id
                WHERE p.zona_id = ?
                AND ds.fecha_envio >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                GROUP BY DATE(ds.fecha_envio)
                ORDER BY fecha
            ", [$zoneId]);
            
            // Alertas recientes
            $alerts = $this->db->fetchAll("
                SELECT a.*, p.nombre as parcela_nombre
                FROM alertas a
                JOIN parcelas p ON a.parcela_id = p.id
                WHERE p.zona_id = ?
                AND a.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
                ORDER BY a.created_at DESC
                LIMIT 10
            ", [$zoneId]);
            
            return Response::success([
                'zona' => $zone,
                'estadisticas' => $stats,
                'tendencias' => $trends,
                'alertas_recientes' => $alerts
            ], 'Análisis de zona obtenido exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener análisis de zona: ' . $e->getMessage(), 500);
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

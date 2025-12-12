<?php
/**
 * Controlador de sensores - CRÍTICO para el frontend
 */

class SensorsController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function handle($action, $method, $id) {
        switch ($action) {
            case 'index':
            case 'list':
                if ($method === 'GET') return $this->getSensors();
                break;
            case 'dashboard':
                if ($method === 'GET') return $this->getDashboardSensors();
                break;
            case 'create':
                if ($method === 'POST') return $this->createSensor();
                break;
            case 'update':
                if ($method === 'PUT' && $id) return $this->updateSensor($id);
                break;
            case 'delete':
                if ($method === 'DELETE' && $id) return $this->deleteSensor($id);
                break;
            case 'types':
                if ($method === 'GET') return $this->getSensorTypes();
                break;
            case 'mapping':
                if ($method === 'GET') return $this->getSensorMapping();
                if ($method === 'POST') return $this->createFromMapping();
                break;
            case 'toggle-dashboard':
                if ($method === 'PUT' && $id) return $this->toggleDashboard($id);
                break;
            case 'configure-alerts':
                if ($method === 'PUT' && $id) return $this->configureAlerts($id);
                break;
            default:
                if ($method === 'GET' && $id) return $this->getSensor($id);
                return Response::error('Acción no encontrada', 404);
        }
    }
    
    public function getSensors() {
        try {
            $filters = [
                'zona_id' => $_GET['zona_id'] ?? null,
                'parcela_id' => $_GET['parcela_id'] ?? null,
                'estacion_id' => $_GET['estacion_id'] ?? null,
                'tipo' => $_GET['tipo'] ?? null,
                'estado' => $_GET['estado'] ?? 'activo',
                'mostrar_dashboard' => $_GET['dashboard'] ?? null
            ];
            
            $stationQuery = "
                SELECT 
                    e.id as estacion_id,
                    e.parcela_id as parcela_id,
                    e.nombre as estacion_nombre,
                    p.nombre as parcela_nombre
                FROM estaciones e
                JOIN parcelas p ON e.parcela_id = p.id
                WHERE 1=1
            ";
            
            $params = [];
            
            if ($filters['parcela_id']) {
                $stationQuery .= " AND p.id = :parcela_id";
                $params['parcela_id'] = $filters['parcela_id'];
            }
            
            if ($filters['estacion_id']) {
                $stationQuery .= " AND e.id = :estacion_id";
                $params['estacion_id'] = $filters['estacion_id'];
            }
            
            if ($filters['zona_id']) {
                $stationQuery .= " AND p.zona_id = :zona_id";
                $params['zona_id'] = $filters['zona_id'];
            }
            
            $stationQuery .= " ORDER BY e.id";
            
            $stations = $this->db->fetchAll($stationQuery, $params);
            
            $allSensors = [];
            
            foreach ($stations as $station) {
                $estacionId = $station['estacion_id'];
                $parcelaId = $station['parcela_id'];
                
                // Get latest sensor data for this station
                $latestData = $this->db->fetchOne("
                    SELECT 
                        fecha_envio,
                        temp_ambiente,
                        humedad_ambiente,
                        radiacion,
                        viento_vel,
                        viento_dir,
                        lluvia,
                        humedad_suelo,
                        temp_suelo,
                        conductividad,
                        ph,
                        nitrogeno,
                        fosforo,
                        potasio
                    FROM datos_sensores
                    WHERE estacion_id = ?
                    ORDER BY fecha_envio DESC
                    LIMIT 1
                ", [$estacionId]);
                
                $ultimaLectura = $latestData['fecha_envio'] ?? '1970-01-01 00:00:00';
                
                // Temperature sensor
                $allSensors[] = [
                    'id' => 'temp_' . $estacionId,
                    'nombre' => 'Temperatura Ambiente',
                    'tipo' => 'temperatura',
                    'ultimo_valor' => $latestData['temp_ambiente'] ?? null,
                    'unidad' => '°C',
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'ultima_lectura' => $ultimaLectura,
                    'estado' => ($latestData['temp_ambiente'] ?? null) !== null ? 'activo' : 'sin_datos'
                ];
                
                // Humidity sensor
                $allSensors[] = [
                    'id' => 'hum_amb_' . $estacionId,
                    'nombre' => 'Humedad Ambiente',
                    'tipo' => 'humedad',
                    'ultimo_valor' => $latestData['humedad_ambiente'] ?? null,
                    'unidad' => '%',
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'ultima_lectura' => $ultimaLectura,
                    'estado' => ($latestData['humedad_ambiente'] ?? null) !== null ? 'activo' : 'sin_datos'
                ];
                
                // Solar radiation sensor
                $allSensors[] = [
                    'id' => 'radiacion_' . $estacionId,
                    'nombre' => 'Radiación Solar',
                    'tipo' => 'radiacion',
                    'ultimo_valor' => $latestData['radiacion'] ?? null,
                    'unidad' => 'W/m²',
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'ultima_lectura' => $ultimaLectura,
                    'estado' => ($latestData['radiacion'] ?? null) !== null ? 'activo' : 'sin_datos'
                ];
                
                // Wind speed sensor
                $allSensors[] = [
                    'id' => 'viento_' . $estacionId,
                    'nombre' => 'Velocidad del Viento',
                    'tipo' => 'viento',
                    'ultimo_valor' => $latestData['viento_vel'] ?? null,
                    'unidad' => 'm/s',
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'ultima_lectura' => $ultimaLectura,
                    'estado' => ($latestData['viento_vel'] ?? null) !== null ? 'activo' : 'sin_datos'
                ];
                
                // Wind direction sensor
                $allSensors[] = [
                    'id' => 'viento_dir_' . $estacionId,
                    'nombre' => 'Dirección del Viento',
                    'tipo' => 'direccion_viento',
                    'ultimo_valor' => (($latestData['viento_dir'] ?? null) !== null && $latestData['viento_dir'] != 65535) ? $latestData['viento_dir'] : null,
                    'unidad' => '°',
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'ultima_lectura' => $ultimaLectura,
                    'estado' => (($latestData['viento_dir'] ?? null) !== null && $latestData['viento_dir'] != 65535) ? 'activo' : 'sin_datos'
                ];
                
                // Rain sensor
                $allSensors[] = [
                    'id' => 'lluvia_' . $estacionId,
                    'nombre' => 'Precipitación',
                    'tipo' => 'lluvia',
                    'ultimo_valor' => $latestData['lluvia'] ?? null,
                    'unidad' => 'mm',
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'ultima_lectura' => $ultimaLectura,
                    'estado' => ($latestData['lluvia'] ?? null) !== null ? 'activo' : 'sin_datos'
                ];
                
                // Soil humidity sensor
                $allSensors[] = [
                    'id' => 'hum_suelo_' . $estacionId,
                    'nombre' => 'Humedad del Suelo',
                    'tipo' => 'suelo',
                    'ultimo_valor' => $latestData['humedad_suelo'] ?? null,
                    'unidad' => '%',
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'ultima_lectura' => $ultimaLectura,
                    'estado' => ($latestData['humedad_suelo'] ?? null) !== null ? 'activo' : 'sin_datos'
                ];
                
                // Soil temperature sensor
                $allSensors[] = [
                    'id' => 'temp_suelo_' . $estacionId,
                    'nombre' => 'Temperatura del Suelo',
                    'tipo' => 'temperatura_suelo',
                    'ultimo_valor' => $latestData['temp_suelo'] ?? null,
                    'unidad' => '°C',
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'ultima_lectura' => $ultimaLectura,
                    'estado' => ($latestData['temp_suelo'] ?? null) !== null ? 'activo' : 'sin_datos'
                ];
                
                // Conductivity sensor
                $allSensors[] = [
                    'id' => 'conductividad_' . $estacionId,
                    'nombre' => 'Conductividad',
                    'tipo' => 'conductividad',
                    'ultimo_valor' => $latestData['conductividad'] ?? null,
                    'unidad' => 'µS/cm',
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'ultima_lectura' => $ultimaLectura,
                    'estado' => ($latestData['conductividad'] ?? null) !== null ? 'activo' : 'sin_datos'
                ];
                
                // pH sensor
                $allSensors[] = [
                    'id' => 'ph_suelo_' . $estacionId,
                    'nombre' => 'pH del Suelo',
                    'tipo' => 'ph',
                    'ultimo_valor' => $latestData['ph'] ?? null,
                    'unidad' => 'pH',
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'ultima_lectura' => $ultimaLectura,
                    'estado' => ($latestData['ph'] ?? null) !== null ? 'activo' : 'sin_datos'
                ];
                
                // Nitrogen sensor
                $allSensors[] = [
                    'id' => 'nitrogeno_' . $estacionId,
                    'nombre' => 'Nitrógeno',
                    'tipo' => 'nutriente',
                    'ultimo_valor' => $latestData['nitrogeno'] ?? null,
                    'unidad' => 'mg/kg',
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'ultima_lectura' => $ultimaLectura,
                    'estado' => ($latestData['nitrogeno'] ?? null) !== null ? 'activo' : 'sin_datos'
                ];
                
                // Phosphorus sensor
                $allSensors[] = [
                    'id' => 'fosforo_' . $estacionId,
                    'nombre' => 'Fósforo',
                    'tipo' => 'nutriente',
                    'ultimo_valor' => $latestData['fosforo'] ?? null,
                    'unidad' => 'mg/kg',
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'ultima_lectura' => $ultimaLectura,
                    'estado' => ($latestData['fosforo'] ?? null) !== null ? 'activo' : 'sin_datos'
                ];
                
                // Potassium sensor
                $allSensors[] = [
                    'id' => 'potasio_' . $estacionId,
                    'nombre' => 'Potasio',
                    'tipo' => 'nutriente',
                    'ultimo_valor' => $latestData['potasio'] ?? null,
                    'unidad' => 'mg/kg',
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'ultima_lectura' => $ultimaLectura,
                    'estado' => ($latestData['potasio'] ?? null) !== null ? 'activo' : 'sin_datos'
                ];
            }
            
            return Response::success($allSensors, 'Sensores obtenidos exitosamente');
        } catch (Exception $e) {
            error_log("Error in getSensors(): " . $e->getMessage());
            return Response::error('Error al obtener sensores: ' . $e->getMessage(), 500);
        }
    }
    
    public function getDashboardSensors() {
        try {
            $sensors = $this->db->fetchAll("
                SELECT * FROM vista_sensores_dashboard
                WHERE mostrar_en_dashboard = 1
                ORDER BY zona_nombre, parcela_nombre, nombre
            ");
            
            return Response::success($sensors, 'Sensores del dashboard obtenidos exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener sensores del dashboard: ' . $e->getMessage(), 500);
        }
    }
    
    public function getSensor($id) {
        try {
            $sensor = $this->db->fetchOne("
                SELECT 
                    sc.*,
                    ts.tipo as sensor_tipo,
                    ts.nombre as tipo_nombre,
                    ts.unidad,
                    ts.categoria,
                    ts.rango_min,
                    ts.rango_max,
                    p.nombre as parcela_nombre,
                    z.nombre as zona_nombre,
                    e.nombre as estacion_nombre,
                    e.codigo as estacion_codigo
                FROM sensores_configurados sc
                JOIN tipos_sensores ts ON sc.tipo_sensor_id = ts.id
                JOIN parcelas p ON sc.parcela_id = p.id
                JOIN zonas z ON p.zona_id = z.id
                JOIN estaciones e ON sc.estacion_id = e.id
                WHERE sc.id = ?
            ", [$id]);
            
            if (!$sensor) {
                return Response::error('Sensor no encontrado', 404);
            }
            
            // Obtener datos recientes del sensor
            $recentData = $this->db->fetchAll("
                SELECT fecha_envio, 
                    CASE ?
                        WHEN 'temperatura' THEN temp_ambiente
                        WHEN 'humedad' THEN humedad_ambiente
                        WHEN 'radiacion' THEN radiacion
                        WHEN 'viento' THEN viento_vel
                        WHEN 'lluvia' THEN lluvia
                        WHEN 'suelo' THEN humedad_suelo
                    END as valor
                FROM datos_sensores
                WHERE parcela_id = ?
                AND fecha_envio >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
                ORDER BY fecha_envio DESC
                LIMIT 50
            ", [$sensor['sensor_tipo'], $sensor['parcela_id']]);
            
            $sensor['datos_recientes'] = $recentData;
            
            return Response::success($sensor, 'Sensor obtenido exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener sensor: ' . $e->getMessage(), 500);
        }
    }
    
    public function createSensor() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            Validator::required($input, ['nombre', 'tipo_sensor_id', 'estacion_id', 'parcela_id', 'zona_id']);
            
            // Generar ID único
            $sensorId = 'sensor_' . uniqid();
            
            $data = [
                'id' => $sensorId,
                'nombre' => Validator::sanitize($input['nombre']),
                'serie' => Validator::sanitize($input['serie'] ?? ''),
                'diseño' => Validator::sanitize($input['diseño'] ?? ''),
                'modelo' => Validator::sanitize($input['modelo'] ?? ''),
                'procedencia' => Validator::sanitize($input['procedencia'] ?? ''),
                'instalador' => Validator::sanitize($input['instalador'] ?? ''),
                'fecha_instalacion' => $input['fecha_instalacion'] ?? date('Y-m-d'),
                'tipo_sensor_id' => $input['tipo_sensor_id'],
                'estacion_id' => $input['estacion_id'],
                'parcela_id' => $input['parcela_id'],
                'zona_id' => $input['zona_id'],
                'estado' => $input['estado'] ?? 'activo',
                'variante_visualizacion' => $input['variante_visualizacion'] ?? 'default',
                'mostrar_en_dashboard' => $input['mostrar_en_dashboard'] ?? false,
                'alertas_habilitadas' => $input['alertas_habilitadas'] ?? false,
                'umbral_min' => $input['umbral_min'] ?? null,
                'umbral_max' => $input['umbral_max'] ?? null,
                'notificaciones' => $input['notificaciones'] ?? false,
                'notas' => Validator::sanitize($input['notas'] ?? ''),
                'creado_desde_asignacion' => false
            ];
            
            $this->db->insert('sensores_configurados', $data);
            
            // Log de auditoría
            $this->logAudit('CREATE', 'sensors', "Sensor creado: {$data['nombre']}", $sensorId);
            
            return Response::success(['id' => $sensorId], 'Sensor creado exitosamente', 201);
        } catch (Exception $e) {
            return Response::error('Error al crear sensor: ' . $e->getMessage(), 500);
        }
    }
    
    public function updateSensor($id) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            // Campos actualizables
            $updateFields = [
                'nombre', 'serie', 'diseño', 'modelo', 'procedencia', 'instalador',
                'fecha_instalacion', 'estado', 'variante_visualizacion', 
                'mostrar_en_dashboard', 'alertas_habilitadas', 'umbral_min', 
                'umbral_max', 'notificaciones', 'notas'
            ];
            
            $data = [];
            foreach ($updateFields as $field) {
                if (isset($input[$field])) {
                    if (in_array($field, ['nombre', 'serie', 'diseño', 'modelo', 'procedencia', 'instalador', 'notas'])) {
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
            
            $affected = $this->db->update('sensores_configurados', $data, 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Sensor no encontrado', 404);
            }
            
            // Log de auditoría
            $this->logAudit('UPDATE', 'sensors', "Sensor actualizado: {$id}", $id);
            
            return Response::success(null, 'Sensor actualizado exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al actualizar sensor: ' . $e->getMessage(), 500);
        }
    }
    
    public function deleteSensor($id) {
        try {
            $sensor = $this->db->fetchOne("SELECT nombre FROM sensores_configurados WHERE id = ?", [$id]);
            
            if (!$sensor) {
                return Response::error('Sensor no encontrado', 404);
            }
            
            // Soft delete
            $affected = $this->db->update('sensores_configurados', [
                'estado' => 'inactivo',
                'updated_at' => date('Y-m-d H:i:s')
            ], 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Error al eliminar sensor', 500);
            }
            
            // Log de auditoría
            $this->logAudit('DELETE', 'sensors', "Sensor eliminado: {$sensor['nombre']}", $id);
            
            return Response::success(null, 'Sensor eliminado exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al eliminar sensor: ' . $e->getMessage(), 500);
        }
    }
    
    public function getSensorTypes() {
        try {
            $types = $this->db->fetchAll("
                SELECT * FROM tipos_sensores 
                WHERE activo = 1 
                ORDER BY categoria, nombre
            ");
            
            return Response::success($types, 'Tipos de sensores obtenidos exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener tipos de sensores: ' . $e->getMessage(), 500);
        }
    }
    
    public function getSensorMapping() {
        try {
            // Obtener estaciones con datos recientes para mapeo
            $stations = $this->db->fetchAll("
                SELECT * FROM vista_estaciones_mapeo
                ORDER BY codigo
            ");
            
            // Obtener datos recientes sin mapear
            $unmappedData = $this->db->fetchAll("
                SELECT 
                    ls.estacion_id,
                    ls.datos_recibidos,
                    ls.timestamp,
                    e.nombre as estacion_nombre,
                    e.codigo as estacion_codigo,
                    p.nombre as parcela_nombre
                FROM log_senales ls
                JOIN estaciones e ON ls.estacion_id = e.id
                JOIN parcelas p ON ls.parcela_id = p.id
                WHERE ls.procesado_exitoso = 1
                AND ls.timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
                ORDER BY ls.timestamp DESC
                LIMIT 50
            ");
            
            return Response::success([
                'estaciones' => $stations,
                'datos_sin_mapear' => $unmappedData
            ], 'Datos de mapeo obtenidos exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener datos de mapeo: ' . $e->getMessage(), 500);
        }
    }
    
    public function createFromMapping() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            Validator::required($input, ['estacion_id', 'campo_datos', 'tipo_sensor_id']);
            
            // Obtener información de la estación
            $station = $this->db->fetchOne("
                SELECT e.*, p.id as parcela_id, p.zona_id 
                FROM estaciones e 
                JOIN parcelas p ON e.parcela_id = p.id 
                WHERE e.id = ?
            ", [$input['estacion_id']]);
            
            if (!$station) {
                return Response::error('Estación no encontrada', 404);
            }
            
            // Obtener tipo de sensor
            $sensorType = $this->db->fetchOne("SELECT * FROM tipos_sensores WHERE id = ?", [$input['tipo_sensor_id']]);
            
            if (!$sensorType) {
                return Response::error('Tipo de sensor no encontrado', 404);
            }
            
            // Crear sensor automático
            $sensorId = 'sensor_auto_' . uniqid();
            
            $data = [
                'id' => $sensorId,
                'nombre' => "Sensor Automático - {$sensorType['nombre']} ({$station['codigo']})",
                'tipo_sensor_id' => $input['tipo_sensor_id'],
                'estacion_id' => $input['estacion_id'],
                'parcela_id' => $station['parcela_id'],
                'zona_id' => $station['zona_id'],
                'estado' => 'activo',
                'variante_visualizacion' => 'default',
                'mostrar_en_dashboard' => false,
                'alertas_habilitadas' => false,
                'creado_desde_asignacion' => true,
                'configuracion' => json_encode(['campo_datos' => $input['campo_datos']])
            ];
            
            $this->db->insert('sensores_configurados', $data);
            
            // Log de auditoría
            $this->logAudit('SENSOR_MAPPING', 'sensor-mapping', "Sensor creado desde mapeo: {$data['nombre']}", $sensorId);
            
            return Response::success(['id' => $sensorId], 'Sensor creado desde mapeo exitosamente', 201);
        } catch (Exception $e) {
            return Response::error('Error al crear sensor desde mapeo: ' . $e->getMessage(), 500);
        }
    }
    
    public function toggleDashboard($id) {
        try {
            $sensor = $this->db->fetchOne("SELECT mostrar_en_dashboard FROM sensores_configurados WHERE id = ?", [$id]);
            
            if (!$sensor) {
                return Response::error('Sensor no encontrado', 404);
            }
            
            $newValue = !$sensor['mostrar_en_dashboard'];
            
            $this->db->update('sensores_configurados', [
                'mostrar_en_dashboard' => $newValue,
                'updated_at' => date('Y-m-d H:i:s')
            ], 'id = ?', [$id]);
            
            $action = $newValue ? 'agregado al' : 'removido del';
            $this->logAudit('TOGGLE_DASHBOARD', 'sensors', "Sensor {$action} dashboard: {$id}", $id);
            
            return Response::success(['mostrar_en_dashboard' => $newValue], "Sensor {$action} dashboard exitosamente");
        } catch (Exception $e) {
            return Response::error('Error al cambiar estado del dashboard: ' . $e->getMessage(), 500);
        }
    }
    
    public function configureAlerts($id) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            $data = [
                'alertas_habilitadas' => $input['alertas_habilitadas'] ?? false,
                'umbral_min' => $input['umbral_min'] ?? null,
                'umbral_max' => $input['umbral_max'] ?? null,
                'notificaciones' => $input['notificaciones'] ?? false,
                'updated_at' => date('Y-m-d H:i:s')
            ];
            
            $affected = $this->db->update('sensores_configurados', $data, 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Sensor no encontrado', 404);
            }
            
            // Si las alertas están habilitadas, crear/actualizar umbrales
            if ($data['alertas_habilitadas'] && ($data['umbral_min'] || $data['umbral_max'])) {
                $sensor = $this->db->fetchOne("SELECT parcela_id, tipo_sensor_id FROM sensores_configurados WHERE id = ?", [$id]);
                
                // Verificar si ya existe un umbral
                $existingThreshold = $this->db->fetchOne("
                    SELECT id FROM umbrales_alertas 
                    WHERE parcela_id = ? AND sensor_id = ?
                ", [$sensor['parcela_id'], $id]);
                
                $thresholdData = [
                    'parcela_id' => $sensor['parcela_id'],
                    'sensor_id' => $id,
                    'tipo_sensor_id' => $sensor['tipo_sensor_id'],
                    'valor_min_warning' => $data['umbral_min'],
                    'valor_max_warning' => $data['umbral_max'],
                    'activo' => true
                ];
                
                if ($existingThreshold) {
                    $this->db->update('umbrales_alertas', $thresholdData, 'id = ?', [$existingThreshold['id']]);
                } else {
                    $this->db->insert('umbrales_alertas', $thresholdData);
                }
            }
            
            $this->logAudit('CONFIGURE_ALERTS', 'sensors', "Configuración de alertas actualizada para sensor: {$id}", $id);
            
            return Response::success(null, 'Configuración de alertas actualizada exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al configurar alertas: ' . $e->getMessage(), 500);
        }
    }
    
    private function logAudit($action, $module, $details, $targetId = null) {
        try {
            $this->db->insert('audit_logs', [
                'user_id' => 1, // En modo demo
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

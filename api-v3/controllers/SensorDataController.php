<?php
/**
 * Controlador de datos de sensores - Recepción y procesamiento
 */

class SensorDataController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function receiveData() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            // Validar campos requeridos
            Validator::required($input, ['estacion_id', 'parcela_id']);
            
            // Verificar que la estación existe
            $station = $this->db->fetchOne("SELECT * FROM estaciones WHERE id = ? OR codigo = ?", [$input['estacion_id'], $input['estacion_id']]);
            
            if (!$station) {
                return Response::error('Estación no encontrada', 404);
            }
            
            // Registrar en log de señales
            $logData = [
                'estacion_id' => $station['id'],
                'parcela_id' => $input['parcela_id'],
                'datos_recibidos' => json_encode($input),
                'ip_origen' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
                'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown',
                'procesado_exitoso' => false
            ];
            
            $logId = $this->db->insert('log_senales', $logData);
            
            // Validar y limpiar datos de sensores
            $validatedData = Validator::validateSensorData($input);
            
            if (empty($validatedData)) {
                $this->db->update('log_senales', [
                    'procesado_exitoso' => false,
                    'error_mensaje' => 'No se encontraron datos válidos de sensores'
                ], 'id = ?', [$logId]);
                
                return Response::error('No se encontraron datos válidos de sensores', 400);
            }
            
            // Preparar datos para inserción
            $sensorData = [
                'estacion_id' => $station['id'],
                'parcela_id' => $input['parcela_id'],
                'fecha_envio' => date('Y-m-d H:i:s'),
                'fecha_local' => $input['fecha_local'] ?? date('Y-m-d H:i:s'),
                'datos_raw' => json_encode($input),
                'calidad_datos' => $this->evaluateDataQuality($validatedData),
                'procesado' => true
            ];
            
            // Agregar datos validados
            $sensorData = array_merge($sensorData, $validatedData);
            
            // Insertar datos de sensores
            $dataId = $this->db->insert('datos_sensores', $sensorData);
            
            // Actualizar estado de la estación
            $this->updateStationStatus($station['id'], $validatedData);
            
            // Crear sensores automáticamente si no existen
            $this->autoCreateSensors($station['id'], $input['parcela_id'], $validatedData);
            
            $alertsEvaluated = $this->evaluateAlertsForNewData($dataId, $station['id'], $input['parcela_id'], $validatedData);
            
            return Response::success([
                'data_id' => $dataId,
                'log_id' => $logId,
                'processed_fields' => array_keys($validatedData),
                'alerts_evaluated' => $alertsEvaluated
            ], 'Datos recibidos y procesados exitosamente', 201);
            
        } catch (Exception $e) {
            // Actualizar log con error
            if (isset($logId)) {
                $this->db->update('log_senales', [
                    'procesado_exitoso' => false,
                    'error_mensaje' => $e->getMessage()
                ], 'id = ?', [$logId]);
            }
            
            return Response::error('Error al procesar datos: ' . $e->getMessage(), 500);
        }
    }
    
    private function evaluateAlertsForNewData($dataId, $estacionId, $parcelaId, $validatedData) {
        try {
            error_log("[SensorDataController] Evaluating alerts for new data - dataId: $dataId, estacionId: $estacionId, parcelaId: $parcelaId");
            
            // Obtener todas las alertas configuradas activas que aplican a esta parcela/estación
            $configuredAlerts = $this->db->fetchAll("
                SELECT * FROM alertas_configuradas 
                WHERE activo = 1
                AND (
                    aplica_a_todas_parcelas = 1
                    OR parcela_id = ?
                    OR zona_id IN (SELECT zona_id FROM parcelas WHERE id = ?)
                    OR estacion_id = ?
                    OR estacion_id IS NULL
                )
                ORDER BY nivel_severidad DESC
            ", [$parcelaId, $parcelaId, $estacionId]);
            
            error_log("[SensorDataController] Found " . count($configuredAlerts) . " active alerts to evaluate");
            
            $alertsGenerated = 0;
            
            foreach ($configuredAlerts as $alertConfig) {
                // Verificar si el campo del sensor está en los datos recibidos
                $campoSensor = $alertConfig['campo_sensor'];
                
                if (!isset($validatedData[$campoSensor]) || $validatedData[$campoSensor] === null) {
                    continue; // Este sensor no tiene datos en esta lectura
                }
                
                $valorActual = (float)$validatedData[$campoSensor];
                
                // Evaluar la condición
                $condicionCumplida = $this->evaluateCondition(
                    $valorActual,
                    $alertConfig['operador'],
                    (float)$alertConfig['valor_umbral'],
                    $alertConfig['valor_umbral_max'] ? (float)$alertConfig['valor_umbral_max'] : null
                );
                
                // Registrar evaluación
                $evaluacionId = $this->db->insert('alertas_evaluaciones', [
                    'alerta_configurada_id' => $alertConfig['id'],
                    'condicion_cumplida' => $condicionCumplida,
                    'valor_actual' => $valorActual,
                    'valor_umbral' => $alertConfig['valor_umbral'],
                    'parcela_id' => $parcelaId,
                    'estacion_id' => $estacionId,
                    'datos_sensor_id' => $dataId
                ]);
                
                if ($condicionCumplida) {
                    // Verificar debounce - no generar alerta si ya existe una reciente
                    $recentAlert = $this->db->fetchOne("
                        SELECT id FROM alertas
                        WHERE alerta_configurada_id = ?
                        AND parcela_id = ?
                        AND resuelta = 0
                        AND fecha_creacion >= DATE_SUB(NOW(), INTERVAL ? MINUTE)
                    ", [$alertConfig['id'], $parcelaId, $alertConfig['debounce_minutos']]);
                    
                    if (!$recentAlert) {
                        // Generar alerta
                        $alertaId = $this->createAlertFromConfig($alertConfig, [
                            'parcela_id' => $parcelaId,
                            'estacion_id' => $estacionId,
                            'fecha_envio' => date('Y-m-d H:i:s')
                        ], $valorActual);
                        
                        $alertsGenerated++;
                        
                        // Actualizar evaluación con ID de alerta generada
                        $this->db->update('alertas_evaluaciones', [
                            'alerta_generada_id' => $alertaId
                        ], 'id = ?', [$evaluacionId]);
                        
                        // Enviar email si está configurado
                        if ($alertConfig['enviar_email']) {
                            $this->sendAlertEmail($alertaId, $alertConfig, [
                                'parcela_id' => $parcelaId,
                                'estacion_id' => $estacionId
                            ], $valorActual);
                        }
                        
                        error_log("[SensorDataController] Alert generated: ID $alertaId for config {$alertConfig['nombre']}");
                    } else {
                        error_log("[SensorDataController] Alert skipped due to debounce for config {$alertConfig['nombre']}");
                    }
                }
            }
            
            error_log("[SensorDataController] Alert evaluation complete. Generated: $alertsGenerated");
            
            return [
                'total_evaluated' => count($configuredAlerts),
                'alerts_generated' => $alertsGenerated
            ];
            
        } catch (Exception $e) {
            error_log("[SensorDataController] Error evaluating alerts: " . $e->getMessage());
            return [
                'total_evaluated' => 0,
                'alerts_generated' => 0,
                'error' => $e->getMessage()
            ];
        }
    }
    
    private function evaluateCondition($valorActual, $operador, $umbral, $umbralMax = null) {
        switch ($operador) {
            case '>':
                return $valorActual > $umbral;
            case '<':
                return $valorActual < $umbral;
            case '>=':
                return $valorActual >= $umbral;
            case '<=':
                return $valorActual <= $umbral;
            case '=':
                return abs($valorActual - $umbral) < 0.01;
            case '!=':
                return abs($valorActual - $umbral) >= 0.01;
            case 'BETWEEN':
                return $umbralMax !== null && $valorActual >= $umbral && $valorActual <= $umbralMax;
            default:
                return false;
        }
    }
    
    private function createAlertFromConfig($alertConfig, $sensorData, $valorActual) {
        $tipoMap = [
            'INFO' => 'info',
            'LOW' => 'info',
            'MEDIUM' => 'warning',
            'HIGH' => 'warning',
            'CRITICAL' => 'critical'
        ];
        
        $mensaje = $alertConfig['mensaje_personalizado'] ?: 
            "Alerta: {$alertConfig['nombre']}. Valor actual: {$valorActual}, Umbral: {$alertConfig['valor_umbral']}";
        
        $alertData = [
            'alerta_configurada_id' => $alertConfig['id'],
            'mensaje' => $mensaje,
            'tipo' => $tipoMap[$alertConfig['nivel_severidad']] ?? 'warning',
            'parcela_id' => $sensorData['parcela_id'],
            'estacion_id' => $sensorData['estacion_id'],
            'sensor_id' => null,
            'resuelta' => false,
            'fecha_creacion' => date('Y-m-d H:i:s')
        ];
        
        return $this->db->insert('alertas', $alertData);
    }
    
    private function sendAlertEmail($alertaId, $alertConfig, $sensorData, $valorActual) {
        try {
            error_log("[SensorDataController] Sending email for alert {$alertaId}");
            
            // Obtener información completa de la alerta
            $alertInfo = $this->db->fetchOne("
                SELECT 
                    a.*,
                    p.nombre as parcela_nombre,
                    z.nombre as zona_nombre,
                    e.nombre as estacion_nombre
                FROM alertas a
                LEFT JOIN parcelas p ON a.parcela_id = p.id
                LEFT JOIN zonas z ON p.zona_id = z.id
                LEFT JOIN estaciones e ON a.estacion_id = e.id
                WHERE a.id = ?
            ", [$alertaId]);
            
            if (!$alertInfo) {
                error_log("[SensorDataController] Alert {$alertaId} not found for email");
                return false;
            }
            
            // Obtener emails destino
            $emailsDestino = json_decode($alertConfig['emails_destino'], true);
            if (empty($emailsDestino)) {
                error_log("[SensorDataController] No destination emails configured for alert {$alertaId}");
                return false;
            }
            
            // Preparar datos para el email
            $emailData = [
                'nivel_severidad' => $alertConfig['nivel_severidad'],
                'parcela_nombre' => $alertInfo['parcela_nombre'],
                'zona_nombre' => $alertInfo['zona_nombre'],
                'estacion_nombre' => $alertInfo['estacion_nombre'],
                'valor_actual' => $valorActual,
                'valor_umbral' => $alertConfig['valor_umbral'],
                'campo_sensor' => $alertConfig['campo_sensor']
            ];
            
            $subject = "[{$alertConfig['nivel_severidad']}] {$alertConfig['nombre']}";
            $body = $alertConfig['mensaje_personalizado'] ?: $alertInfo['mensaje'];
            
            // Enviar email a cada destinatario
            $emailService = EmailService::getInstance();
            $allSent = true;
            
            foreach ($emailsDestino as $email) {
                $sent = $emailService->sendAlertEmail($email, $subject, $body, $emailData);
                
                // Registrar en log
                $this->db->insert('alertas_emails_log', [
                    'alerta_id' => $alertaId,
                    'email_destino' => $email,
                    'asunto' => $subject,
                    'cuerpo' => $body,
                    'enviado_exitoso' => $sent,
                    'error_mensaje' => $sent ? null : 'Error al enviar email'
                ]);
                
                if (!$sent) {
                    $allSent = false;
                }
            }
            
            // Actualizar alerta con estado de email
            $this->db->update('alertas', [
                'email_enviado' => $allSent,
                'fecha_email' => date('Y-m-d H:i:s')
            ], 'id = ?', [$alertaId]);
            
            error_log("[SensorDataController] Email sending complete for alert {$alertaId}. Success: " . ($allSent ? 'yes' : 'no'));
            
            return $allSent;
        } catch (Exception $e) {
            error_log("[SensorDataController] Error sending email for alert {$alertaId}: " . $e->getMessage());
            return false;
        }
    }
    
    public function getLatestData() {
        try {
            error_log("[SensorDataController] getLatestData called");
            
            $parcelaId = $_GET['parcela_id'] ?? null;
            $estacionId = $_GET['estacion_id'] ?? null;
            $limit = $_GET['limit'] ?? 10;
            
            error_log("[SensorDataController] Parameters - parcela_id: $parcelaId, estacion_id: $estacionId, limit: $limit");
            
            $whereConditions = [];
            $params = [];
            
            if ($parcelaId && $parcelaId !== 'undefined') {
                $whereConditions[] = 'ds.parcela_id = ?';
                $params[] = $parcelaId;
            }
            
            if ($estacionId && $estacionId !== 'undefined') {
                $whereConditions[] = 'ds.estacion_id = ?';
                $params[] = $estacionId;
            }
            
            $whereClause = !empty($whereConditions) ? 'WHERE ' . implode(' AND ', $whereConditions) : '';
            $params[] = $limit;
            
            $query = "
                SELECT 
                    ds.*,
                    p.nombre as parcela_nombre,
                    z.nombre as zona_nombre,
                    e.nombre as estacion_nombre,
                    e.codigo as estacion_codigo
                FROM datos_sensores ds
                JOIN parcelas p ON ds.parcela_id = p.id
                JOIN zonas z ON p.zona_id = z.id
                JOIN estaciones e ON ds.estacion_id = e.id
                {$whereClause}
                ORDER BY ds.fecha_envio DESC
                LIMIT ?
            ";
            
            error_log("[SensorDataController] Executing query: $query");
            error_log("[SensorDataController] Query params: " . json_encode($params));
            
            $data = $this->db->fetchAll($query, $params);
            
            error_log("[SensorDataController] Query result count: " . count($data));
            
            return Response::success($data, 'Datos más recientes obtenidos exitosamente');
        } catch (Exception $e) {
            error_log("[SensorDataController] Error in getLatestData: " . $e->getMessage());
            return Response::error('Error al obtener datos recientes: ' . $e->getMessage(), 500);
        }
    }
    
    public function getHistoricalData() {
        try {
            error_log("[SensorDataController] getHistoricalData called");
            
            $parcelaId = $_GET['parcela_id'] ?? null;
            $fechaInicio = $_GET['fecha_inicio'] ?? date('Y-m-d', strtotime('-7 days'));
            $fechaFin = $_GET['fecha_fin'] ?? date('Y-m-d');
            $campo = $_GET['campo'] ?? 'temp_ambiente';
            $sensorId = $_GET['sensor_id'] ?? null;
            $estacionId = $_GET['estacion_id'] ?? null;
            
            error_log("[SensorDataController] Historical data params - parcela_id: $parcelaId, campo: $campo, sensor_id: $sensorId, estacion_id: $estacionId");
            
            if (!$parcelaId || $parcelaId === 'undefined') {
                return Response::error('ID de parcela requerido', 400);
            }
            
            // Validar campo solicitado
            $camposValidos = [
                'temp_ambiente', 'humedad_ambiente', 'radiacion', 'viento_vel', 
                'viento_dir', 'lluvia', 'humedad_suelo', 'temp_suelo', 
                'conductividad', 'ph', 'nitrogeno', 'fosforo', 'potasio'
            ];
            
            if (!in_array($campo, $camposValidos)) {
                return Response::error('Campo no válido', 400);
            }
            
            $whereConditions = [];
            $params = [];
            
            // Always filter by parcela
            $whereConditions[] = "ds.parcela_id = ?";
            $params[] = $parcelaId;
            
            // Optionally filter by station if provided
            if ($estacionId && $estacionId !== 'undefined') {
                $whereConditions[] = "ds.estacion_id = ?";
                $params[] = $estacionId;
            }
            
            // Ensure dates have time component for proper range filtering
            $fechaInicioFull = (strlen($fechaInicio) == 10) ? $fechaInicio . ' 00:00:00' : $fechaInicio;
            $fechaFinFull = (strlen($fechaFin) == 10) ? $fechaFin . ' 23:59:59' : $fechaFin;
            
            $whereConditions[] = "ds.fecha_envio BETWEEN ? AND ?";
            $params[] = $fechaInicioFull;
            $params[] = $fechaFinFull;
            
            // Only include rows where the requested field has data
            $whereConditions[] = "ds.{$campo} IS NOT NULL";
            
            $whereClause = implode(' AND ', $whereConditions);
            
            // For large date ranges (>30 days), group by hour; otherwise group by minute
            $fechaInicioTimestamp = strtotime($fechaInicioFull);
            $fechaFinTimestamp = strtotime($fechaFinFull);
            $daysDiff = ($fechaFinTimestamp - $fechaInicioTimestamp) / (60 * 60 * 24);
            
            // Determine grouping format based on range
            if ($daysDiff > 180) {
                // More than 6 months: group by day
                $dateFormat = '%Y-%m-%d';
            } elseif ($daysDiff > 30) {
                // More than 1 month: group by hour
                $dateFormat = '%Y-%m-%d %H:00:00';
            } else {
                // Less than 1 month: group by minute
                $dateFormat = '%Y-%m-%d %H:%i';
            }
            
            // If multiple stations exist for the same parcela, we aggregate the data by averaging
            $query = "
                SELECT 
                    ds.fecha_envio,
                    AVG(ds.{$campo}) as valor,
                    AVG(ds.nivel_bateria) as nivel_bateria,
                    AVG(ds.intensidad_senal) as intensidad_senal,
                    GROUP_CONCAT(DISTINCT ds.estacion_id) as estaciones_ids
                FROM datos_sensores ds
                WHERE {$whereClause}
                GROUP BY DATE_FORMAT(ds.fecha_envio, '{$dateFormat}')
                ORDER BY ds.fecha_envio ASC
            ";
            
            error_log("[SensorDataController] Executing query: $query");
            error_log("[SensorDataController] Query params: " . json_encode($params));
            error_log("[SensorDataController] Date range: $daysDiff days, grouping by: $dateFormat");
            
            $data = $this->db->fetchAll($query, $params);
            
            error_log("[SensorDataController] Query returned " . count($data) . " rows");
            
            // Formatear para gráficos
            $chartData = array_map(function($row) {
                return [
                    'timestamp' => strtotime($row['fecha_envio']) * 1000,
                    'valor' => round((float)$row['valor'], 2),
                    'bateria' => round((float)$row['nivel_bateria'], 0),
                    'senal' => round((float)$row['intensidad_senal'], 0),
                    'estaciones' => $row['estaciones_ids']
                ];
            }, $data);
            
            return Response::success([
                'campo' => $campo,
                'parcela_id' => $parcelaId,
                'estacion_id' => $estacionId,
                'sensor_id' => $sensorId,
                'fecha_inicio' => $fechaInicio,
                'fecha_fin' => $fechaFin,
                'total_puntos' => count($chartData),
                'datos' => $chartData
            ], 'Datos históricos obtenidos exitosamente');
            
        } catch (Exception $e) {
            error_log("[SensorDataController] Error in getHistoricalData: " . $e->getMessage());
            return Response::error('Error al obtener datos históricos: ' . $e->getMessage(), 500);
        }
    }
    
    public function getStatistics() {
        try {
            error_log("[SensorDataController] getStatistics called");
            
            $parcelaId = $_GET['parcela_id'] ?? null;
            $dias = $_GET['dias'] ?? 30;
            
            error_log("[SensorDataController] Statistics params - parcela_id: $parcelaId, dias: $dias");
            
            if (!$parcelaId || $parcelaId === 'undefined') {
                return Response::error('ID de parcela requerido', 400);
            }
            
            $stats = $this->db->fetchOne("
                SELECT 
                    COUNT(*) as total_lecturas,
                    MIN(temp_ambiente) as temp_min, MAX(temp_ambiente) as temp_max, AVG(temp_ambiente) as temp_promedio,
                    MIN(humedad_ambiente) as humedad_min, MAX(humedad_ambiente) as humedad_max, AVG(humedad_ambiente) as humedad_promedio,
                    MIN(radiacion) as radiacion_min, MAX(radiacion) as radiacion_max, AVG(radiacion) as radiacion_promedio,
                    MIN(viento_vel) as viento_min, MAX(viento_vel) as viento_max, AVG(viento_vel) as viento_promedio,
                    SUM(lluvia) as lluvia_total, AVG(lluvia) as lluvia_promedio,
                    MIN(humedad_suelo) as humedad_suelo_min, MAX(humedad_suelo) as humedad_suelo_max, AVG(humedad_suelo) as humedad_suelo_promedio,
                    AVG(nivel_bateria) as bateria_promedio,
                    AVG(intensidad_senal) as senal_promedio,
                    MIN(fecha_envio) as primera_lectura,
                    MAX(fecha_envio) as ultima_lectura
                FROM datos_sensores
                WHERE parcela_id = ?
                AND fecha_envio >= DATE_SUB(NOW(), INTERVAL ? DAY)
            ", [$parcelaId, $dias]);
            
            if (!$stats || $stats['total_lecturas'] == 0) {
                return Response::error('No hay datos disponibles para el período solicitado', 404);
            }
            
            // Formatear estadísticas
            $formattedStats = [
                'periodo_dias' => $dias,
                'total_lecturas' => (int)$stats['total_lecturas'],
                'primera_lectura' => $stats['primera_lectura'],
                'ultima_lectura' => $stats['ultima_lectura'],
                'temperatura' => [
                    'min' => round((float)$stats['temp_min'], 2),
                    'max' => round((float)$stats['temp_max'], 2),
                    'promedio' => round((float)$stats['temp_promedio'], 2)
                ],
                'humedad_ambiente' => [
                    'min' => round((float)$stats['humedad_min'], 2),
                    'max' => round((float)$stats['humedad_max'], 2),
                    'promedio' => round((float)$stats['humedad_promedio'], 2)
                ],
                'radiacion' => [
                    'min' => round((float)$stats['radiacion_min'], 2),
                    'max' => round((float)$stats['radiacion_max'], 2),
                    'promedio' => round((float)$stats['radiacion_promedio'], 2)
                ],
                'viento' => [
                    'min' => round((float)$stats['viento_min'], 2),
                    'max' => round((float)$stats['viento_max'], 2),
                    'promedio' => round((float)$stats['viento_promedio'], 2)
                ],
                'lluvia' => [
                    'total' => round((float)$stats['lluvia_total'], 2),
                    'promedio' => round((float)$stats['lluvia_promedio'], 2)
                ],
                'humedad_suelo' => [
                    'min' => round((float)$stats['humedad_suelo_min'], 2),
                    'max' => round((float)$stats['humedad_suelo_max'], 2),
                    'promedio' => round((float)$stats['humedad_suelo_promedio'], 2)
                ],
                'sistema' => [
                    'bateria_promedio' => round((float)$stats['bateria_promedio'], 1),
                    'senal_promedio' => round((float)$stats['senal_promedio'], 1)
                ]
            ];
            
            return Response::success($formattedStats, 'Estadísticas obtenidas exitosamente');
        } catch (Exception $e) {
            error_log("[SensorDataController] Error in getStatistics: " . $e->getMessage());
            return Response::error('Error al obtener estadísticas: ' . $e->getMessage(), 500);
        }
    }
    
    public function getParcelaData($parcelaId) {
        try {
            // Obtener último dato de la parcela
            $latestData = $this->db->fetchOne("
                SELECT * FROM datos_sensores
                WHERE parcela_id = ?
                ORDER BY fecha_envio DESC
                LIMIT 1
            ", [$parcelaId]);
            
            if (!$latestData) {
                return Response::error('No hay datos disponibles para esta parcela', 404);
            }
            
            // Obtener información de la parcela
            $parcela = $this->db->fetchOne("
                SELECT p.*, z.nombre as zona_nombre, z.cultivo
                FROM parcelas p
                JOIN zonas z ON p.zona_id = z.id
                WHERE p.id = ?
            ", [$parcelaId]);
            
            return Response::success([
                'parcela' => $parcela,
                'ultimo_dato' => $latestData
            ], 'Datos de parcela obtenidos exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener datos de parcela: ' . $e->getMessage(), 500);
        }
    }
    
    public function exportData() {
        try {
            $parcelaId = $_GET['parcela_id'] ?? null;
            $fechaInicio = $_GET['fecha_inicio'] ?? date('Y-m-d', strtotime('-30 days'));
            $fechaFin = $_GET['fecha_fin'] ?? date('Y-m-d');
            $formato = $_GET['formato'] ?? 'json';
            
            if (!$parcelaId) {
                return Response::error('ID de parcela requerido', 400);
            }
            
            $data = $this->db->fetchAll("
                SELECT 
                    ds.*,
                    p.nombre as parcela_nombre,
                    z.nombre as zona_nombre,
                    e.nombre as estacion_nombre
                FROM datos_sensores ds
                JOIN parcelas p ON ds.parcela_id = p.id
                JOIN zonas z ON p.zona_id = z.id
                JOIN estaciones e ON ds.estacion_id = e.id
                WHERE ds.parcela_id = ?
                AND ds.fecha_envio BETWEEN ? AND ?
                ORDER BY ds.fecha_envio ASC
            ", [$parcelaId, $fechaInicio . ' 00:00:00', $fechaFin . ' 23:59:59']);
            
            if ($formato === 'csv') {
                return $this->exportToCsv($data);
            }
            
            return Response::success([
                'total_registros' => count($data),
                'fecha_inicio' => $fechaInicio,
                'fecha_fin' => $fechaFin,
                'datos' => $data
            ], 'Datos exportados exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al exportar datos: ' . $e->getMessage(), 500);
        }
    }
    
    private function exportToCsv($data) {
        if (empty($data)) {
            return Response::error('No hay datos para exportar', 404);
        }
        
        $filename = 'sensor_data_' . date('Y-m-d_H-i-s') . '.csv';
        
        header('Content-Type: text/csv');
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        
        $output = fopen('php://output', 'w');
        
        // Escribir encabezados
        $headers = [
            'Fecha', 'Parcela', 'Zona', 'Estación', 'Temp Ambiente', 'Humedad Ambiente',
            'Radiación', 'Vel Viento', 'Dir Viento', 'Lluvia', 'Humedad Suelo',
            'Temp Suelo', 'pH', 'Conductividad', 'Nitrógeno', 'Fósforo', 'Potasio',
            'Batería', 'Señal'
        ];
        fputcsv($output, $headers);
        
        // Escribir datos
        foreach ($data as $row) {
            fputcsv($output, [
                $row['fecha_envio'],
                $row['parcela_nombre'],
                $row['zona_nombre'],
                $row['estacion_nombre'],
                $row['temp_ambiente'],
                $row['humedad_ambiente'],
                $row['radiacion'],
                $row['viento_vel'],
                $row['viento_dir'],
                $row['lluvia'],
                $row['humedad_suelo'],
                $row['temp_suelo'],
                $row['ph'],
                $row['conductividad'],
                $row['nitrogeno'],
                $row['fosforo'],
                $row['potasio'],
                $row['nivel_bateria'],
                $row['intensidad_senal']
            ]);
        }
        
        fclose($output);
        exit;
    }
    
    private function evaluateDataQuality($data) {
        $totalFields = count($data);
        $validFields = 0;
        
        foreach ($data as $value) {
            if ($value !== null && $value !== '') {
                $validFields++;
            }
        }
        
        $quality = ($validFields / max($totalFields, 1)) * 100;
        
        if ($quality >= 90) return 'excelente';
        if ($quality >= 70) return 'buena';
        if ($quality >= 50) return 'regular';
        return 'mala';
    }
    
    private function updateStationStatus($stationId, $data) {
        try {
            // Station status is now always "online" when receiving data
            // Only mark as offline if no data received for extended period (handled by monitoring system)
            
            $this->db->update('estaciones', [
                'estado' => 'online',
                'ultima_lectura' => date('Y-m-d H:i:s')
            ], 'id = ?', [$stationId]);
            
            error_log("[SensorDataController] Station {$stationId} status set to online");
            
            return true;
        } catch (Exception $e) {
            error_log("[SensorDataController] Error updating station status: " . $e->getMessage());
            return false;
        }
    }
    
    private function autoCreateSensors($stationId, $parcelaId, $data) {
        try {
            // Mapeo de campos a tipos de sensores
            $fieldToSensorType = [
                'temp_ambiente' => 1,
                'humedad_ambiente' => 2,
                'radiacion' => 3,
                'viento_vel' => 4,
                'lluvia' => 6,
                'humedad_suelo' => 7,
                'temp_suelo' => 8,
                'conductividad' => 9,
                'ph' => 10,
                'nitrogeno' => 11,
                'fosforo' => 12,
                'potasio' => 13
            ];
            
            // Obtener zona de la parcela
            $parcela = $this->db->fetchOne("SELECT zona_id FROM parcelas WHERE id = ?", [$parcelaId]);
            
            foreach ($data as $field => $value) {
                if (isset($fieldToSensorType[$field]) && $value !== null) {
                    $tipoSensorId = $fieldToSensorType[$field];
                    
                    // Verificar si ya existe un sensor para este campo
                    $existingSensor = $this->db->fetchOne("
                        SELECT id FROM sensores_configurados
                        WHERE estacion_id = ? AND tipo_sensor_id = ? AND creado_desde_asignacion = 1
                    ", [$stationId, $tipoSensorId]);
                    
                    if (!$existingSensor) {
                        // Obtener nombre del tipo de sensor
                        $sensorType = $this->db->fetchOne("SELECT nombre FROM tipos_sensores WHERE id = ?", [$tipoSensorId]);
                        
                        $sensorId = 'sensor_auto_' . uniqid();
                        
                        $this->db->insert('sensores_configurados', [
                            'id' => $sensorId,
                            'nombre' => "Sensor Automático - {$sensorType['nombre']}",
                            'tipo_sensor_id' => $tipoSensorId,
                            'estacion_id' => $stationId,
                            'parcela_id' => $parcelaId,
                            'zona_id' => $parcela['zona_id'],
                            'estado' => 'activo',
                            'variante_visualizacion' => 'default',
                            'mostrar_en_dashboard' => false,
                            'alertas_habilitadas' => false,
                            'creado_desde_asignacion' => true,
                            'configuracion' => json_encode(['campo_datos' => $field])
                        ]);
                    }
                }
            }
        } catch (Exception $e) {
            error_log("Error auto-creating sensors: " . $e->getMessage());
        }
    }
}

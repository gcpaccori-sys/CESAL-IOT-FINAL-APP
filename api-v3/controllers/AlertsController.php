<?php
/**
 * Controlador de alertas mejorado con evaluación automática y soporte para umbrales individuales por sensor
 */
require_once __DIR__ . '/../services/EmailService.php';


class AlertsController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    // ==================== ALERTAS GENERADAS ====================
    
    public function list() {
        try {
            $limit = $_GET['limit'] ?? 50;
            $offset = $_GET['offset'] ?? 0;
            $status = $_GET['status'] ?? null;
            
            $whereConditions = ['1=1'];
            $params = [];
            
            if ($status) {
                if ($status === 'active') {
                    $whereConditions[] = 'a.resuelta = 0';
                } elseif ($status === 'resolved') {
                    $whereConditions[] = 'a.resuelta = 1';
                }
            }
            
            $whereClause = implode(' AND ', $whereConditions);
            $params[] = $limit;
            $params[] = $offset;
            
            $alerts = $this->db->fetchAll("
                SELECT 
                    a.*,
                    ac.nombre as regla_nombre,
                    ac.categoria as regla_categoria,
                    p.nombre as parcela_nombre,
                    z.nombre as zona_nombre,
                    e.nombre as estacion_nombre
                FROM alertas a
                LEFT JOIN alertas_configuradas ac ON a.alerta_configurada_id = ac.id
                LEFT JOIN parcelas p ON a.parcela_id = p.id
                LEFT JOIN zonas z ON p.zona_id = z.id
                LEFT JOIN estaciones e ON a.estacion_id = e.id
                WHERE {$whereClause}
                ORDER BY a.fecha_creacion DESC
                LIMIT ? OFFSET ?
            ", $params);
            
            return Response::success($alerts, 'Alertas obtenidas exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener alertas: ' . $e->getMessage(), 500);
        }
    }
    
    public function active() {
        try {
            $alerts = $this->db->fetchAll("
                SELECT 
                    a.id,
                    a.tipo,
                    a.mensaje,
                    a.parcela_id,
                    a.estacion_id,
                    a.sensor_id,
                    a.resuelta,
                    a.fecha_creacion,
                    a.fecha_resolucion,
                    a.resuelto_por,
                    a.alerta_configurada_id,
                    ac.nombre as regla_nombre,
                    ac.categoria as regla_categoria,
                    ac.nivel_severidad,
                    p.nombre as parcela_nombre,
                    z.nombre as zona_nombre,
                    e.nombre as estacion_nombre
                FROM alertas a
                LEFT JOIN alertas_configuradas ac ON a.alerta_configurada_id = ac.id
                LEFT JOIN parcelas p ON a.parcela_id = p.id
                LEFT JOIN zonas z ON p.zona_id = z.id
                LEFT JOIN estaciones e ON a.estacion_id = e.id
                WHERE a.resuelta = 0
                ORDER BY 
                    CASE a.tipo 
                        WHEN 'critical' THEN 1
                        WHEN 'warning' THEN 2
                        WHEN 'info' THEN 3
                        ELSE 4
                    END,
                    a.fecha_creacion DESC
                LIMIT 50
            ");
            
            return Response::success($alerts, 'Alertas activas obtenidas exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener alertas activas: ' . $e->getMessage(), 500);
        }
    }
    
    public function acknowledge($id) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            $data = [
                'reconocida' => true,
                'fecha_reconocimiento' => date('Y-m-d H:i:s'),
                'usuario_reconocimiento' => $input['usuario_id'] ?? 1,
                'notas_reconocimiento' => Validator::sanitize($input['notas'] ?? '')
            ];
            
            $affected = $this->db->update('alertas', $data, 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Alerta no encontrada', 404);
            }
            
            return Response::success(null, 'Alerta reconocida exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al reconocer alerta: ' . $e->getMessage(), 500);
        }
    }
    
    public function resolve($id) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            $data = [
                'resuelta' => true,
                'fecha_resolucion' => date('Y-m-d H:i:s'),
                'resuelto_por' => $input['usuario_id'] ?? 1,
                'notas_resolucion' => Validator::sanitize($input['notes'] ?? '')
            ];
            
            $affected = $this->db->update('alertas', $data, 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Alerta no encontrada', 404);
            }
            
            return Response::success(null, 'Alerta resuelta exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al resolver alerta: ' . $e->getMessage(), 500);
        }
    }
    
    // ==================== ALERTAS CONFIGURADAS (CRUD) ====================
    
    public function listConfigured() {
        try {
            $activo = $_GET['activo'] ?? null;
            $categoria = $_GET['categoria'] ?? null;
            
            $whereConditions = ['1=1'];
            $params = [];
            
            if ($activo !== null) {
                $whereConditions[] = 'ac.activo = ?';
                $params[] = $activo === 'true' ? 1 : 0;
            }
            
            if ($categoria) {
                $whereConditions[] = 'ac.categoria = ?';
                $params[] = $categoria;
            }
            
            $whereClause = implode(' AND ', $whereConditions);
            
            $configured = $this->db->fetchAll("
                SELECT 
                    ac.*,
                    p.nombre as parcela_nombre,
                    z.nombre as zona_nombre,
                    e.nombre as estacion_nombre
                FROM alertas_configuradas ac
                LEFT JOIN parcelas p ON ac.parcela_id = p.id
                LEFT JOIN zonas z ON ac.zona_id = z.id
                LEFT JOIN estaciones e ON ac.estacion_id = e.id
                WHERE {$whereClause}
                ORDER BY ac.categoria, ac.nivel_severidad DESC, ac.nombre
            ", $params);
            
            foreach ($configured as &$alert) {
                $alert['emails_destino'] = json_decode($alert['emails_destino'], true) ?: [];
                
                // Obtener sensores configurados con sus umbrales
                $sensores = $this->db->fetchAll("
                    SELECT 
                        asens.id,
                        asens.estacion_id,
                        asens.campo_sensor,
                        asens.operador,
                        asens.valor_umbral,
                        asens.valor_umbral_max,
                        asens.periodo_evaluacion,
                        asens.activo,
                        est.nombre as estacion_nombre,
                        est.codigo as estacion_codigo
                    FROM alertas_sensores asens
                    INNER JOIN estaciones est ON asens.estacion_id = est.id
                    WHERE asens.alerta_configurada_id = ?
                    ORDER BY est.nombre, asens.campo_sensor
                ", [$alert['id']]);
                
                $alert['sensores'] = $sensores;
            }
            
            return Response::success($configured, 'Alertas configuradas obtenidas exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener alertas configuradas: ' . $e->getMessage(), 500);
        }
    }
    
    public function getConfigured($id) {
        try {
            $alert = $this->db->fetchOne("
                SELECT 
                    ac.*,
                    p.nombre as parcela_nombre,
                    z.nombre as zona_nombre,
                    e.nombre as estacion_nombre
                FROM alertas_configuradas ac
                LEFT JOIN parcelas p ON ac.parcela_id = p.id
                LEFT JOIN zonas z ON ac.zona_id = z.id
                LEFT JOIN estaciones e ON ac.estacion_id = e.id
                WHERE ac.id = ?
            ", [$id]);
            
            if (!$alert) {
                return Response::error('Alerta configurada no encontrada', 404);
            }
            
            return Response::success($alert, 'Alerta configurada obtenida exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener alerta configurada: ' . $e->getMessage(), 500);
        }
    }
    
    public function createConfigured() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            Validator::required($input, ['nombre', 'categoria', 'nivel_severidad']);
            
            $data = [
                'nombre' => Validator::sanitize($input['nombre']),
                'descripcion' => Validator::sanitize($input['descripcion'] ?? ''),
                'categoria' => $input['categoria'],
                'campo_sensor' => $input['campo_sensor'] ?? '',
                'operador' => $input['operador'] ?? '>=',
                'valor_umbral' => $input['valor_umbral'] ?? 0,
                'valor_umbral_max' => $input['valor_umbral_max'] ?? null,
                'duracion_minima_minutos' => $input['duracion_minima_minutos'] ?? 30,
                'ventana_evaluacion_horas' => $input['ventana_evaluacion_horas'] ?? 24,
                'nivel_severidad' => $input['nivel_severidad'],
                'debounce_minutos' => $input['debounce_minutos'] ?? 30,
                'aplica_a_todas_parcelas' => $input['aplica_a_todas_parcelas'] ?? false,
                'parcela_id' => $input['parcela_id'] ?? null,
                'zona_id' => $input['zona_id'] ?? null,
                'estacion_id' => $input['estacion_id'] ?? null,
                'enviar_email' => $input['enviar_email'] ?? true,
                'emails_destino' => json_encode($input['emails_destino'] ?? []),
                'mensaje_personalizado' => Validator::sanitize($input['mensaje_personalizado'] ?? ''),
                'activo' => $input['activo'] ?? true,
                'created_by' => $input['usuario_id'] ?? 1
            ];
            
            $alertId = $this->db->insert('alertas_configuradas', $data);
            
            if (isset($input['sensores']) && is_array($input['sensores'])) {
                foreach ($input['sensores'] as $sensor) {
                    $this->db->insert('alertas_sensores', [
                        'alerta_configurada_id' => $alertId,
                        'estacion_id' => $sensor['estacion_id'],
                        'campo_sensor' => $sensor['campo_sensor'],
                        'operador' => $sensor['operador'] ?? '>=',
                        'valor_umbral' => $sensor['valor_umbral'] ?? 0,
                        'valor_umbral_max' => $sensor['valor_umbral_max'] ?? null,
                        'periodo_evaluacion' => $sensor['periodo_evaluacion'] ?? 'dia',
                        'activo' => $sensor['activo'] ?? true
                    ]);
                }
            }
            
            return Response::success(['id' => $alertId], 'Alerta configurada creada exitosamente', 201);
        } catch (Exception $e) {
            return Response::error('Error al crear alerta configurada: ' . $e->getMessage(), 500);
        }
    }
    
    public function updateConfigured($id) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            $data = [];
            
            $allowedFields = [
                'nombre', 'descripcion', 'categoria', 'campo_sensor', 'operador', 
                'valor_umbral', 'valor_umbral_max', 'duracion_minima_minutos', 
                'ventana_evaluacion_horas', 'nivel_severidad', 'debounce_minutos',
                'aplica_a_todas_parcelas', 'parcela_id', 'zona_id', 'estacion_id',
                'enviar_email', 'mensaje_personalizado', 'activo'
            ];
            
            foreach ($allowedFields as $field) {
                if (isset($input[$field])) {
                    if (in_array($field, ['nombre', 'descripcion', 'mensaje_personalizado'])) {
                        $data[$field] = Validator::sanitize($input[$field]);
                    } else {
                        $data[$field] = $input[$field];
                    }
                }
            }
            
            if (isset($input['emails_destino'])) {
                $data['emails_destino'] = json_encode($input['emails_destino']);
            }
            
            if (!empty($data)) {
                $this->db->update('alertas_configuradas', $data, 'id = ?', [$id]);
            }
            
            if (isset($input['sensores']) && is_array($input['sensores'])) {
                // Eliminar relaciones existentes
                $this->db->delete('alertas_sensores', 'alerta_configurada_id = ?', [$id]);
                
                // Insertar nuevas relaciones con umbrales
                foreach ($input['sensores'] as $sensor) {
                    $this->db->insert('alertas_sensores', [
                        'alerta_configurada_id' => $id,
                        'estacion_id' => $sensor['estacion_id'],
                        'campo_sensor' => $sensor['campo_sensor'],
                        'operador' => $sensor['operador'] ?? '>=',
                        'valor_umbral' => $sensor['valor_umbral'] ?? 0,
                        'valor_umbral_max' => $sensor['valor_umbral_max'] ?? null,
                        'periodo_evaluacion' => $sensor['periodo_evaluacion'] ?? 'dia',
                        'activo' => $sensor['activo'] ?? true
                    ]);
                }
            }
            
            return Response::success(null, 'Alerta configurada actualizada exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al actualizar alerta configurada: ' . $e->getMessage(), 500);
        }
    }
    
    public function deleteConfigured($id) {
        try {
            $affected = $this->db->delete('alertas_configuradas', 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Alerta configurada no encontrada', 404);
            }
            
            return Response::success(null, 'Alerta configurada eliminada exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al eliminar alerta configurada: ' . $e->getMessage(), 500);
        }
    }
    
    // ==================== ALERTAS CONFIGURADAS (CRUD) ====================
    
    public function toggleConfigured($id) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            // Si no se proporciona el estado, alternar el actual
            if (!isset($input['activo'])) {
                $current = $this->db->fetchOne("SELECT activo FROM alertas_configuradas WHERE id = ?", [$id]);
                if (!$current) {
                    return Response::error('Alerta configurada no encontrada', 404);
                }
                $newState = !$current['activo'];
            } else {
                $newState = (bool)$input['activo'];
            }
            
            $affected = $this->db->update('alertas_configuradas', [
                'activo' => $newState,
                'updated_at' => date('Y-m-d H:i:s')
            ], 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Alerta configurada no encontrada', 404);
            }
            
            $message = $newState ? 'Alerta activada exitosamente' : 'Alerta desactivada exitosamente';
            
            return Response::success([
                'id' => $id,
                'activo' => $newState
            ], $message);
        } catch (Exception $e) {
            return Response::error('Error al cambiar estado de alerta: ' . $e->getMessage(), 500);
        }
    }
    
    public function bulkToggle() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!isset($input['ids']) || !is_array($input['ids'])) {
                return Response::error('Se requiere un array de IDs', 400);
            }
            
            if (!isset($input['activo'])) {
                return Response::error('Se requiere el estado activo', 400);
            }
            
            $newState = (bool)$input['activo'];
            $updated = 0;
            
            foreach ($input['ids'] as $id) {
                $affected = $this->db->update('alertas_configuradas', [
                    'activo' => $newState,
                    'updated_at' => date('Y-m-d H:i:s')
                ], 'id = ?', [$id]);
                
                $updated += $affected;
            }
            
            $message = $newState ? 
                "Se activaron $updated alertas exitosamente" : 
                "Se desactivaron $updated alertas exitosamente";
            
            return Response::success([
                'updated' => $updated,
                'activo' => $newState
            ], $message);
        } catch (Exception $e) {
            return Response::error('Error al cambiar estado de alertas: ' . $e->getMessage(), 500);
        }
    }
    
    // ==================== EVALUACIÓN DE ALERTAS ====================
    
    public function evaluateAlerts() {
        try {
            error_log("[AlertsController] Starting alert evaluation at " . date('Y-m-d H:i:s'));
            
            // Obtener todas las alertas configuradas activas
            $configuredAlerts = $this->db->fetchAll("
                SELECT * FROM alertas_configuradas 
                WHERE activo = 1
                ORDER BY nivel_severidad DESC
            ");
            
            error_log("[AlertsController] Found " . count($configuredAlerts) . " active configured alerts");
            
            $evaluationResults = [
                'total_evaluadas' => 0,
                'condiciones_cumplidas' => 0,
                'alertas_generadas' => 0,
                'emails_enviados' => 0,
                'errores' => []
            ];
            
            foreach ($configuredAlerts as $alertConfig) {
                try {
                    $result = $this->evaluateSingleAlert($alertConfig);
                    $evaluationResults['total_evaluadas']++;
                    
                    if ($result['condicion_cumplida']) {
                        $evaluationResults['condiciones_cumplidas']++;
                    }
                    
                    if ($result['alerta_generada']) {
                        $evaluationResults['alertas_generadas']++;
                    }
                    
                    if ($result['email_enviado']) {
                        $evaluationResults['emails_enviados']++;
                    }
                } catch (Exception $e) {
                    $evaluationResults['errores'][] = [
                        'alerta_id' => $alertConfig['id'],
                        'alerta_nombre' => $alertConfig['nombre'],
                        'error' => $e->getMessage()
                    ];
                    error_log("[AlertsController] Error evaluating alert {$alertConfig['id']}: " . $e->getMessage());
                }
            }
            
            error_log("[AlertsController] Evaluation complete: " . json_encode($evaluationResults));
            
            return Response::success($evaluationResults, 'Evaluación de alertas completada');
        } catch (Exception $e) {
            error_log("[AlertsController] Fatal error in evaluateAlerts: " . $e->getMessage());
            return Response::error('Error al evaluar alertas: ' . $e->getMessage(), 500);
        }
    }
    
    private function evaluateSingleAlert($alertConfig) {
        $result = [
            'condicion_cumplida' => false,
            'alerta_generada' => false,
            'email_enviado' => false,
            'datos_evaluados' => 0
        ];
        
        // Construir consulta para obtener datos de la última semana
        $whereConditions = [];
        $params = [];
        
        // Filtrar por alcance
        if (!$alertConfig['aplica_a_todas_parcelas']) {
            if ($alertConfig['parcela_id']) {
                $whereConditions[] = 'parcela_id = ?';
                $params[] = $alertConfig['parcela_id'];
            } elseif ($alertConfig['zona_id']) {
                $whereConditions[] = 'parcela_id IN (SELECT id FROM parcelas WHERE zona_id = ?)';
                $params[] = $alertConfig['zona_id'];
            }
        }
        
        if ($alertConfig['estacion_id']) {
            $whereConditions[] = 'estacion_id = ?';
            $params[] = $alertConfig['estacion_id'];
        }
        
        // Solo evaluar última semana
        $whereConditions[] = 'fecha_envio >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
        
        // Solo datos donde el campo existe
        $whereConditions[] = "{$alertConfig['campo_sensor']} IS NOT NULL";
        
        $whereClause = implode(' AND ', $whereConditions);
        
        // Obtener datos recientes
        $query = "
            SELECT 
                id,
                parcela_id,
                estacion_id,
                fecha_envio,
                {$alertConfig['campo_sensor']} as valor_campo
            FROM datos_sensores
            WHERE {$whereClause}
            ORDER BY fecha_envio DESC
            LIMIT 100
        ";
        
        $sensorData = $this->db->fetchAll($query, $params);
        $result['datos_evaluados'] = count($sensorData);
        
        if (empty($sensorData)) {
            return $result;
        }
        
        // Evaluar condición para cada registro
        foreach ($sensorData as $data) {
            $valorActual = (float)$data['valor_campo'];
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
                'parcela_id' => $data['parcela_id'],
                'estacion_id' => $data['estacion_id'],
                'datos_sensor_id' => $data['id']
            ]);
            
            if ($condicionCumplida) {
                $result['condicion_cumplida'] = true;
                
                // Verificar debounce - no generar alerta si ya existe una reciente
                $recentAlert = $this->db->fetchOne("
                    SELECT id FROM alertas
                    WHERE alerta_configurada_id = ?
                    AND parcela_id = ?
                    AND resuelta = 0
                    AND fecha_creacion >= DATE_SUB(NOW(), INTERVAL ? MINUTE)
                ", [$alertConfig['id'], $data['parcela_id'], $alertConfig['debounce_minutos']]);
                
                if (!$recentAlert) {
                    // Generar alerta
                    $alertaId = $this->createAlertFromConfig($alertConfig, $data, $valorActual);
                    $result['alerta_generada'] = true;
                    
                    // Actualizar evaluación con ID de alerta generada
                    $this->db->update('alertas_evaluaciones', [
                        'alerta_generada_id' => $alertaId
                    ], 'id = ?', [$evaluacionId]);
                    
                    if ($alertConfig['enviar_email']) {
                        $emailSent = $this->sendAlertEmail($alertaId, $alertConfig, $data, $valorActual);
                        $result['email_enviado'] = $emailSent;
                    }
                }
                
                // Solo generar una alerta por evaluación
                break;
            }
        }
        
        return $result;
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
            error_log("[AlertsController] Sending email for alert {$alertaId}");
            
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
                error_log("[AlertsController] Alert {$alertaId} not found for email");
                return false;
            }
            
            // Obtener emails destino
            $emailsDestino = json_decode($alertConfig['emails_destino'], true);
            if (empty($emailsDestino)) {
                error_log("[AlertsController] No destination emails configured for alert {$alertaId}");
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
            
            error_log("[AlertsController] Email sending complete for alert {$alertaId}. Success: " . ($allSent ? 'yes' : 'no'));
            
            return $allSent;
        } catch (Exception $e) {
            error_log("[AlertsController] Error sending email for alert {$alertaId}: " . $e->getMessage());
            return false;
        }
    }
    
    // ==================== ESTADÍSTICAS ====================
    
    public function statistics() {
        try {
            $stats = $this->db->fetchAll("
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
                GROUP BY ac.id, ac.nombre, ac.categoria, ac.nivel_severidad, ac.activo
            ");
            
            $summary = [
                'total_configuradas' => count($stats),
                'activas' => count(array_filter($stats, fn($s) => $s['activo'] == 1)),
                'total_evaluaciones' => array_sum(array_column($stats, 'total_evaluaciones')),
                'total_alertas_generadas' => array_sum(array_column($stats, 'alertas_generadas')),
                'por_categoria' => [],
                'por_severidad' => [],
                'detalles' => $stats
            ];
            
            // Agrupar por categoría
            foreach ($stats as $stat) {
                $cat = $stat['categoria'];
                if (!isset($summary['por_categoria'][$cat])) {
                    $summary['por_categoria'][$cat] = [
                        'total' => 0,
                        'alertas_generadas' => 0
                    ];
                }
                $summary['por_categoria'][$cat]['total']++;
                $summary['por_categoria'][$cat]['alertas_generadas'] += $stat['alertas_generadas'];
            }
            
            // Agrupar por severidad
            foreach ($stats as $stat) {
                $sev = $stat['nivel_severidad'];
                if (!isset($summary['por_severidad'][$sev])) {
                    $summary['por_severidad'][$sev] = [
                        'total' => 0,
                        'alertas_generadas' => 0
                    ];
                }
                $summary['por_severidad'][$sev]['total']++;
                $summary['por_severidad'][$sev]['alertas_generadas'] += $stat['alertas_generadas'];
            }
            
            return Response::success($summary, 'Estadísticas de alertas obtenidas exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener estadísticas: ' . $e->getMessage(), 500);
        }
    }
    
    // ==================== TEST EMAIL FUNCTIONALITY ====================
    
    public function sendTestEmail($id) {
        try {
            $alertConfig = $this->db->fetchOne("
                SELECT * FROM alertas_configuradas WHERE id = ?
            ", [$id]);
            
            if (!$alertConfig) {
                return Response::error('Alerta configurada no encontrada', 404);
            }
            
            $emailsDestino = json_decode($alertConfig['emails_destino'], true);
            if (empty($emailsDestino)) {
                return Response::error('No hay emails configurados para esta alerta', 400);
            }
            
            $subject = "[PRUEBA] {$alertConfig['nombre']}";
            $body = "Este es un email de prueba para la alerta: {$alertConfig['nombre']}\n\n";
            $body .= "Descripción: {$alertConfig['descripcion']}\n";
            $body .= "Categoría: {$alertConfig['categoria']}\n";
            $body .= "Nivel de Severidad: {$alertConfig['nivel_severidad']}\n\n";
            $body .= $alertConfig['mensaje_personalizado'] ?: "Mensaje personalizado no configurado.";
            
            $emailService = EmailService::getInstance();
            $emailsSent = [];
            $emailsFailed = [];
            
            foreach ($emailsDestino as $email) {
                $sent = $emailService->sendEmail($email, $subject, $body, false);
                
                if ($sent) {
                    $emailsSent[] = $email;
                } else {
                    $emailsFailed[] = $email;
                }
            }
            
            return Response::success([
                'emails_sent' => $emailsSent,
                'emails_failed' => $emailsFailed,
                'total_sent' => count($emailsSent),
                'total_failed' => count($emailsFailed)
            ], 'Email de prueba procesado');
        } catch (Exception $e) {
            return Response::error('Error al enviar email de prueba: ' . $e->getMessage(), 500);
        }
    }
    
    public function getEmailMethodsStats() {
        try {
            $emailService = EmailService::getInstance();
            $stats = $emailService->getMethodsStats();
            return Response::success($stats, 'Estadísticas de métodos de email obtenidas');
        } catch (Exception $e) {
            return Response::error('Error al obtener estadísticas: ' . $e->getMessage(), 500);
        }
    }
}

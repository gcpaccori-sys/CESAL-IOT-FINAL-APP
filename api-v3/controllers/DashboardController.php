<?php
/**
 * Controlador del dashboard principal
 */

class DashboardController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function handle($action, $method, $id) {
        switch ($action) {
            case 'index':
            case 'summary':
                if ($method === 'GET') return $this->getSummary();
                break;
            case 'stats':
                if ($method === 'GET') return $this->getStats();
                break;
            case 'recent-data':
                if ($method === 'GET') return $this->getRecentData();
                break;
            case 'sensor-overview':
                if ($method === 'GET') return $this->getSensorOverview();
                break;
            case 'check-connection':
                if ($method === 'GET') return $this->checkConnection();
                break;
            default:
                return Response::error('Acción no encontrada', 404);
        }
    }
    
    public function checkConnection() {
        return $this->performConnectionCheck();
    }
    
    private function performConnectionCheck() {
        try {
            // Verificar conexión básica
            $connectionTest = $this->db->testConnection();
            
            if (!$connectionTest) {
                return Response::error('No se pudo conectar a la base de datos', 500, [
                    'connected' => false,
                    'error' => 'Conexión fallida'
                ]);
            }
            
            // Verificar que las tablas principales existan
            $requiredTables = ['zonas', 'parcelas', 'estaciones', 'datos_sensores', 'alertas'];
            $existingTables = [];
            $missingTables = [];
            
            foreach ($requiredTables as $table) {
                try {
                    $result = $this->db->fetchOne("SHOW TABLES LIKE ?", [$table]);
                    if ($result) {
                        $existingTables[] = $table;
                    } else {
                        $missingTables[] = $table;
                    }
                } catch (Exception $e) {
                    $missingTables[] = $table;
                }
            }
            
            // Obtener información adicional de la base de datos
            $dbInfo = [
                'connected' => true,
                'database_name' => DB_NAME,
                'existing_tables' => $existingTables,
                'missing_tables' => $missingTables,
                'tables_status' => count($missingTables) === 0 ? 'complete' : 'incomplete',
                'timestamp' => date('Y-m-d H:i:s')
            ];
            
            if (count($missingTables) > 0) {
                return Response::success($dbInfo, 'Conectado pero faltan algunas tablas: ' . implode(', ', $missingTables));
            }
            
            return Response::success($dbInfo, 'Conexión a la base de datos exitosa');
            
        } catch (Exception $e) {
            return Response::error('Error al verificar conexión: ' . $e->getMessage(), 500, [
                'connected' => false,
                'error' => $e->getMessage()
            ]);
        }
    }
    
    public function getSummary() {
        return $this->performGetSummary();
    }
    
    public function getStats() {
        return $this->performGetStats();
    }
    
    private function performGetSummary() {
        try {
            // Estadísticas generales
            $stats = [
                'total_zonas' => $this->db->fetchOne("SELECT COUNT(*) as count FROM zonas WHERE estado = 'activa'")['count'],
                'total_parcelas' => $this->db->fetchOne("SELECT COUNT(*) as count FROM parcelas WHERE estado = 'activa'")['count'],
                'total_estaciones' => $this->db->fetchOne("SELECT COUNT(*) as count FROM estaciones")['count'],
                'estaciones_online' => $this->db->fetchOne("SELECT COUNT(*) as count FROM estaciones WHERE estado = 'online'")['count'],
                'estaciones_offline' => $this->db->fetchOne("SELECT COUNT(*) as count FROM estaciones WHERE estado = 'offline'")['count'],
                'estaciones_warning' => $this->db->fetchOne("SELECT COUNT(*) as count FROM estaciones WHERE estado = 'warning'")['count'],
                'total_sensores' => $this->db->fetchOne("SELECT COUNT(*) as count FROM sensores_configurados WHERE estado = 'activo'")['count'],
                'sensores_dashboard' => $this->db->fetchOne("SELECT COUNT(*) as count FROM sensores_configurados WHERE mostrar_en_dashboard = 1 AND estado = 'activo'")['count'],
                'alertas_activas' => $this->db->fetchOne("SELECT COUNT(*) as count FROM alertas WHERE resuelta = 0")['count'],
                'alertas_criticas' => $this->db->fetchOne("SELECT COUNT(*) as count FROM alertas WHERE resuelta = 0 AND tipo = 'critical'")['count'],
                'lecturas_24h' => $this->db->fetchOne("SELECT COUNT(*) as count FROM datos_sensores WHERE fecha_envio >= DATE_SUB(NOW(), INTERVAL 24 HOUR)")['count']
            ];
            
            // Última actualización de datos
            $lastUpdate = $this->db->fetchOne("SELECT MAX(fecha_envio) as last_update FROM datos_sensores");
            $stats['ultima_actualizacion'] = $lastUpdate['last_update'];
            
            // Estado de conectividad
            $stats['conectividad'] = [
                'online' => $stats['estaciones_online'],
                'offline' => $stats['estaciones_offline'],
                'warning' => $stats['estaciones_warning'],
                'total' => $stats['total_estaciones']
            ];
            
            return Response::success($stats, 'Resumen del dashboard obtenido exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener resumen del dashboard: ' . $e->getMessage(), 500);
        }
    }
    
    private function performGetStats() {
        try {
            // Estadísticas por zona
            $zoneStats = $this->db->fetchAll("
                SELECT 
                    z.id,
                    z.nombre,
                    z.cultivo,
                    z.area_hectareas,
                    COUNT(DISTINCT p.id) as total_parcelas,
                    COUNT(DISTINCT e.id) as total_estaciones,
                    COUNT(DISTINCT sc.id) as total_sensores,
                    COUNT(DISTINCT CASE WHEN a.resuelta = 0 THEN a.id END) as alertas_activas,
                    AVG(CASE WHEN ds.fecha_envio >= DATE_SUB(NOW(), INTERVAL 24 HOUR) THEN ds.temp_ambiente END) as temp_promedio_24h,
                    AVG(CASE WHEN ds.fecha_envio >= DATE_SUB(NOW(), INTERVAL 24 HOUR) THEN ds.humedad_ambiente END) as humedad_promedio_24h
                FROM zonas z
                LEFT JOIN parcelas p ON z.id = p.zona_id AND p.estado = 'activa'
                LEFT JOIN estaciones e ON p.id = e.parcela_id
                LEFT JOIN sensores_configurados sc ON e.id = sc.estacion_id AND sc.estado = 'activo'
                LEFT JOIN alertas a ON p.id = a.parcela_id
                LEFT JOIN datos_sensores ds ON p.id = ds.parcela_id
                WHERE z.estado = 'activa'
                GROUP BY z.id
                ORDER BY z.nombre
            ");
            
            // Estadísticas de sensores por tipo
            $sensorTypeStats = $this->db->fetchAll("
                SELECT 
                    ts.tipo,
                    ts.nombre,
                    ts.unidad,
                    COUNT(sc.id) as total_sensores,
                    COUNT(CASE WHEN sc.mostrar_en_dashboard = 1 THEN sc.id END) as en_dashboard,
                    COUNT(CASE WHEN sc.alertas_habilitadas = 1 THEN sc.id END) as con_alertas
                FROM tipos_sensores ts
                LEFT JOIN sensores_configurados sc ON ts.id = sc.tipo_sensor_id AND sc.estado = 'activo'
                WHERE ts.activo = 1
                GROUP BY ts.id
                ORDER BY total_sensores DESC
            ");
            
            // Tendencias de los últimos 7 días
            $trends = $this->db->fetchAll("
                SELECT 
                    DATE(fecha_envio) as fecha,
                    COUNT(*) as total_lecturas,
                    AVG(temp_ambiente) as temp_promedio,
                    AVG(humedad_ambiente) as humedad_promedio,
                    AVG(radiacion) as radiacion_promedio,
                    SUM(lluvia) as lluvia_total
                FROM datos_sensores
                WHERE fecha_envio >= DATE_SUB(NOW(), INTERVAL 7 DAY)
                GROUP BY DATE(fecha_envio)
                ORDER BY fecha
            ");
            
            return Response::success([
                'zonas' => $zoneStats,
                'tipos_sensores' => $sensorTypeStats,
                'tendencias_7_dias' => $trends
            ], 'Estadísticas del dashboard obtenidas exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener estadísticas: ' . $e->getMessage(), 500);
        }
    }
    
    private function getRecentData() {
        try {
            $limit = $_GET['limit'] ?? 20;
            
            // Datos recientes de sensores
            $recentData = $this->db->fetchAll("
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
                ORDER BY ds.fecha_envio DESC
                LIMIT ?
            ", [$limit]);
            
            return Response::success($recentData, 'Datos recientes obtenidos exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener datos recientes: ' . $e->getMessage(), 500);
        }
    }
    
    private function getSensorOverview() {
        try {
            // Vista general de sensores para el dashboard
            $sensors = $this->db->fetchAll("
                SELECT * FROM vista_sensores_dashboard
                WHERE mostrar_en_dashboard = 1
                ORDER BY zona_nombre, parcela_nombre, nombre
            ");
            
            return Response::success($sensors, 'Vista general de sensores obtenida exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener vista de sensores: ' . $e->getMessage(), 500);
        }
    }
}

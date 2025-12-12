<?php
/**
 * Controlador de auditoría
 */

class AuditController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function logs() {
        try {
            $limit = $_GET['limit'] ?? 100;
            $offset = $_GET['offset'] ?? 0;
            $module = $_GET['module'] ?? null;
            $action = $_GET['action'] ?? null;
            $userId = $_GET['user_id'] ?? null;
            $days = $_GET['days'] ?? 30;
            
            $whereConditions = ['al.timestamp >= DATE_SUB(NOW(), INTERVAL ? DAY)'];
            $params = [$days];
            
            if ($module) {
                $whereConditions[] = 'al.module = ?';
                $params[] = $module;
            }
            
            if ($action) {
                $whereConditions[] = 'al.action = ?';
                $params[] = $action;
            }
            
            if ($userId) {
                $whereConditions[] = 'al.user_id = ?';
                $params[] = $userId;
            }
            
            $whereClause = implode(' AND ', $whereConditions);
            $params[] = $limit;
            $params[] = $offset;
            
            $logs = $this->db->fetchAll("
                SELECT 
                    al.*,
                    u.nombre as user_name_full
                FROM audit_logs al
                LEFT JOIN usuarios u ON al.user_id = u.id
                WHERE {$whereClause}
                ORDER BY al.timestamp DESC
                LIMIT ? OFFSET ?
            ", $params);
            
            Response::success($logs, 'Logs de auditoría obtenidos exitosamente');
        } catch (Exception $e) {
            Response::error('Error al obtener logs de auditoría: ' . $e->getMessage(), 500);
        }
    }
    
    public function stats() {
        try {
            $days = $_GET['days'] ?? 30;
            
            $stats = $this->db->fetchOne("
                SELECT 
                    COUNT(*) as total_events,
                    COUNT(DISTINCT user_id) as unique_users,
                    COUNT(DISTINCT module) as modules_accessed,
                    COUNT(CASE WHEN severity = 'error' THEN 1 END) as error_count,
                    COUNT(CASE WHEN severity = 'warning' THEN 1 END) as warning_count,
                    COUNT(CASE WHEN severity = 'info' THEN 1 END) as info_count
                FROM audit_logs
                WHERE timestamp >= DATE_SUB(NOW(), INTERVAL ? DAY)
            ", [$days]);
            
            // Actividad por día
            $dailyActivity = $this->db->fetchAll("
                SELECT 
                    DATE(timestamp) as date,
                    COUNT(*) as events,
                    COUNT(DISTINCT user_id) as unique_users
                FROM audit_logs
                WHERE timestamp >= DATE_SUB(NOW(), INTERVAL ? DAY)
                GROUP BY DATE(timestamp)
                ORDER BY date
            ", [$days]);
            
            // Módulos más accedidos
            $topModules = $this->db->fetchAll("
                SELECT 
                    module,
                    COUNT(*) as access_count
                FROM audit_logs
                WHERE timestamp >= DATE_SUB(NOW(), INTERVAL ? DAY)
                GROUP BY module
                ORDER BY access_count DESC
                LIMIT 10
            ", [$days]);
            
            Response::success([
                'summary' => $stats,
                'daily_activity' => $dailyActivity,
                'top_modules' => $topModules,
                'period_days' => $days
            ], 'Estadísticas de auditoría obtenidas exitosamente');
        } catch (Exception $e) {
            Response::error('Error al obtener estadísticas de auditoría: ' . $e->getMessage(), 500);
        }
    }
}

<?php
/**
 * Controlador de salud del sistema
 */

class HealthController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function check() {
        try {
            $health = [
                'api' => 'CESAL IoT Dashboard API',
                'version' => '3.0',
                'status' => 'healthy',
                'timestamp' => date('Y-m-d H:i:s'),
                'uptime' => $this->getUptime(),
                'environment' => [
                    'php_version' => PHP_VERSION,
                    'memory_limit' => ini_get('memory_limit'),
                    'max_execution_time' => ini_get('max_execution_time'),
                    'timezone' => date_default_timezone_get()
                ]
            ];
            
            // Test database connection
            $dbTest = $this->db->testConnection();
            $health['database'] = $dbTest ? 'connected' : 'disconnected';
            
            // Test basic functionality
            $health['tests'] = [
                'database_connection' => $dbTest,
                'json_encoding' => function_exists('json_encode'),
                'pdo_available' => class_exists('PDO'),
                'curl_available' => function_exists('curl_init')
            ];
            
            Response::success($health, 'Sistema saludable');
        } catch (Exception $e) {
            Response::error('Error en verificación de salud: ' . $e->getMessage(), 500);
        }
    }
    
    public function database() {
        try {
            $dbInfo = [
                'status' => 'checking...',
                'connection' => false,
                'tables' => [],
                'version' => null,
                'charset' => null
            ];
            
            // Test connection
            if ($this->db->testConnection()) {
                $dbInfo['connection'] = true;
                $dbInfo['status'] = 'connected';
                
                // Get MySQL version
                $version = $this->db->fetchOne("SELECT VERSION() as version");
                $dbInfo['version'] = $version['version'] ?? 'unknown';
                
                // Get charset
                $charset = $this->db->fetchOne("SELECT @@character_set_database as charset");
                $dbInfo['charset'] = $charset['charset'] ?? 'unknown';
                
                // Check critical tables
                $criticalTables = [
                    'usuarios', 'zonas', 'parcelas', 'estaciones', 
                    'sensores_configurados', 'datos_sensores', 'alertas'
                ];
                
                foreach ($criticalTables as $table) {
                    try {
                        $count = $this->db->fetchOne("SELECT COUNT(*) as count FROM {$table}");
                        $dbInfo['tables'][$table] = [
                            'exists' => true,
                            'records' => $count['count']
                        ];
                    } catch (Exception $e) {
                        $dbInfo['tables'][$table] = [
                            'exists' => false,
                            'error' => $e->getMessage()
                        ];
                    }
                }
                
                Response::success($dbInfo, 'Base de datos conectada');
            } else {
                $dbInfo['status'] = 'disconnected';
                Response::error('No se pudo conectar a la base de datos', 500, $dbInfo);
            }
        } catch (Exception $e) {
            Response::error('Error verificando base de datos: ' . $e->getMessage(), 500);
        }
    }
    
    public function cors() {
        $corsInfo = [
            'cors_enabled' => true,
            'allowed_origins' => '*',
            'allowed_methods' => ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
            'allowed_headers' => ['*'],
            'credentials' => false,
            'preflight_max_age' => 86400
        ];
        
        // Check if CORS headers are being sent
        $headers = headers_list();
        $corsHeaders = [];
        foreach ($headers as $header) {
            if (stripos($header, 'Access-Control-') === 0) {
                $corsHeaders[] = $header;
            }
        }
        
        $corsInfo['active_headers'] = $corsHeaders;
        $corsInfo['request_origin'] = $_SERVER['HTTP_ORIGIN'] ?? 'none';
        $corsInfo['request_method'] = $_SERVER['REQUEST_METHOD'];
        
        Response::success($corsInfo, 'CORS configurado correctamente');
    }
    
    private function getUptime() {
        if (function_exists('sys_getloadavg')) {
            $load = sys_getloadavg();
            return [
                'load_average' => $load,
                'memory_usage' => round(memory_get_usage() / 1024 / 1024, 2) . 'MB',
                'peak_memory' => round(memory_get_peak_usage() / 1024 / 1024, 2) . 'MB'
            ];
        }
        
        return [
            'memory_usage' => round(memory_get_usage() / 1024 / 1024, 2) . 'MB',
            'peak_memory' => round(memory_get_peak_usage() / 1024 / 1024, 2) . 'MB'
        ];
    }
}

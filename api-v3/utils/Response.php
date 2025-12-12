<?php
/**
 * Clase Response - Manejo estandarizado de respuestas API
 */

class Response {
    
    public static function success($data = null, $message = 'Operación exitosa', $status = 200) {
        http_response_code($status);
        
        $response = [
            'success' => true,
            'message' => $message,
            'timestamp' => date('Y-m-d H:i:s'),
            'status' => $status
        ];
        
        if ($data !== null) {
            $response['data'] = $data;
        }
        
        if (DEBUG_MODE) {
            $response['debug'] = [
                'execution_time' => round((microtime(true) - $_SERVER['REQUEST_TIME_FLOAT']) * 1000, 2) . 'ms',
                'memory_usage' => round(memory_get_usage() / 1024 / 1024, 2) . 'MB',
                'query_count' => Database::getInstance()->getQueryCount() ?? 0
            ];
        }
        
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        exit;
    }
    
    public static function error($message = 'Error interno', $status = 500, $details = null) {
        http_response_code($status);
        
        $response = [
            'success' => false,
            'message' => $message,
            'timestamp' => date('Y-m-d H:i:s'),
            'status' => $status
        ];
        
        if ($details !== null && DEBUG_MODE) {
            $response['details'] = $details;
        }
        
        if (DEBUG_MODE) {
            $response['debug'] = [
                'execution_time' => round((microtime(true) - $_SERVER['REQUEST_TIME_FLOAT']) * 1000, 2) . 'ms',
                'memory_usage' => round(memory_get_usage() / 1024 / 1024, 2) . 'MB'
            ];
        }
        
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        exit;
    }
    
    public static function json($data, $status = 200) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        exit;
    }
    
    public static function notFound($message = 'Recurso no encontrado') {
        self::error($message, 404);
    }
    
    public static function unauthorized($message = 'No autorizado') {
        self::error($message, 401);
    }
    
    public static function forbidden($message = 'Acceso denegado') {
        self::error($message, 403);
    }
    
    public static function badRequest($message = 'Solicitud inválida') {
        self::error($message, 400);
    }
    
    public static function methodNotAllowed($message = 'Método no permitido') {
        self::error($message, 405);
    }
}

<?php
/**
 * Configuración principal de la API v3.0
 */

// Configuración de errores
error_reporting(E_ALL);
ini_set('display_errors', 1);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/../logs/php_errors.log');

// Configuración de zona horaria
date_default_timezone_set('America/Lima');

// Configuración de memoria y tiempo
ini_set('memory_limit', '256M');
ini_set('max_execution_time', 300);

// Configuración de la aplicación
define('API_VERSION', '3.0');
define('DEBUG_MODE', true);
define('AUTH_REQUIRED', true); // Modo real con fallback a demo

// Configuración de base de datos
define('DB_HOST', 'localhost');
define('DB_NAME', 'cesal_api_v3_complete'); // Usar la base de datos existente
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_CHARSET', 'utf8mb4');

// Configuración de sesiones
define('SESSION_LIFETIME', 86400); // 24 horas

// Configuración de archivos
define('UPLOAD_PATH', __DIR__ . '/../uploads/');
define('MAX_FILE_SIZE', 100 * 1024 * 1024); // 100MB
define('ALLOWED_IMAGE_TYPES', ['image/jpeg', 'image/png', 'image/gif', 'image/webp']);
define('ALLOWED_DOCUMENT_TYPES', ['application/pdf', 'text/csv', 'application/vnd.ms-excel']);

// Configuración de logging
define('LOG_LEVEL', 'DEBUG');
define('LOG_PATH', __DIR__ . '/../logs/');

// Configuración de cache
define('CACHE_ENABLED', false);
define('CACHE_LIFETIME', 3600); // 1 hora

// Configuración de API
define('API_RATE_LIMIT', 1000); // requests per hour
define('API_TIMEOUT', 30); // seconds

// Configuración de notificaciones
define('EMAIL_ENABLED', false);
define('SMS_ENABLED', false);

// Configuración de seguridad
define('ENCRYPTION_KEY', 'cesal_iot_dashboard_2024_key');
define('JWT_SECRET', 'cesal_jwt_secret_key_2024');

// Configuración de sensores
define('SENSOR_DATA_RETENTION_DAYS', 365); // 1 año
define('ALERT_RETENTION_DAYS', 90); // 3 meses

// Configuración de exportación
define('EXPORT_MAX_RECORDS', 50000);
define('EXPORT_TIMEOUT', 300); // 5 minutos

// Crear directorios necesarios
$directories = [
    LOG_PATH,
    UPLOAD_PATH,
    UPLOAD_PATH . 'zones/',
    UPLOAD_PATH . 'stations/',
    UPLOAD_PATH . 'reports/',
    UPLOAD_PATH . 'exports/'
];

foreach ($directories as $dir) {
    if (!file_exists($dir)) {
        mkdir($dir, 0755, true);
    }
}

// Configuración de headers de seguridad
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Referrer-Policy: strict-origin-when-cross-origin');

// Configuración de contenido
header('Content-Type: application/json; charset=utf-8');

// Función de logging
function logMessage($level, $message, $context = []) {
    if (!DEBUG_MODE && $level === 'DEBUG') {
        return;
    }
    
    $timestamp = date('Y-m-d H:i:s');
    $contextStr = !empty($context) ? ' | Context: ' . json_encode($context) : '';
    $logEntry = "[{$timestamp}] [{$level}] {$message}{$contextStr}" . PHP_EOL;
    
    $logFile = LOG_PATH . 'api_' . date('Y-m-d') . '.log';
    file_put_contents($logFile, $logEntry, FILE_APPEND | LOCK_EX);
}

// Función de configuración dinámica
function getConfig($key, $default = null) {
    $configs = [
        'api.version' => API_VERSION,
        'api.debug' => DEBUG_MODE,
        'db.host' => DB_HOST,
        'db.name' => DB_NAME,
        'upload.max_size' => MAX_FILE_SIZE,
        'cache.enabled' => CACHE_ENABLED,
        'auth.required' => AUTH_REQUIRED
    ];
    
    return $configs[$key] ?? $default;
}

// Log de inicio de la aplicación
logMessage('INFO', 'API v' . API_VERSION . ' iniciada', [
    'method' => $_SERVER['REQUEST_METHOD'] ?? 'unknown',
    'uri' => $_SERVER['REQUEST_URI'] ?? 'unknown',
    'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown'
]);

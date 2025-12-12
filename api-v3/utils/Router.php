<?php
/**
 * Router para API v3 - Manejo de rutas sin .php
 * Corregido para manejar prefijos de URL correctamente
 */

class Router {
    private $routes = [];
    private $controllers = [];
    private $basePath = '';
    private $publicRoutes = [
        '/health',
        '/health/database', 
        '/health/cors',
        '/auth/login',
        '/zones',
        '/zones/list',
        '/zones/create',
        '/parcels',
        '/parcels/list', 
        '/parcels/create',
        '/stations',
        '/stations/list',
        '/stations/create',
        '/sensor-data/latest',
        '/sensor-data/historical',
        '/sensor-data/parcela'
    ];
    
    private $protectedRoutes = [
        // Alertas configuradas - solo admin y operador
        '/alerts/configured' => ['manage_alerts'],
        '/alerts/evaluate' => ['manage_alerts'],
        '/alerts/configured/bulk-toggle' => ['manage_alerts'],
        // Usuarios - solo admin
        '/users' => ['manage_users'],
        '/permissions' => ['manage_users'],
        // Auditoría - solo admin
        '/audit' => ['view_audit']
    ];
    
    public function __construct() {
        // Detectar el path base automáticamente
        $this->detectBasePath();
        $this->loadControllers();
        $this->setupRoutes();
    }
    
    private function detectBasePath() {
        $scriptName = $_SERVER['SCRIPT_NAME'];
        $requestUri = $_SERVER['REQUEST_URI'];
        
        // Extraer el directorio base del script
        $scriptDir = dirname($scriptName);
        
        // Si estamos en un subdirectorio, configurar el basePath
        if ($scriptDir !== '/') {
            $this->basePath = $scriptDir;
        }
        
        // Log para debugging
        error_log("Router - Script Name: " . $scriptName);
        error_log("Router - Request URI: " . $requestUri);
        error_log("Router - Base Path: " . $this->basePath);
    }
    
    private function loadControllers() {
        $this->controllers = [
            'health' => new HealthController(),
            'auth' => new AuthController(),
            'dashboard' => new DashboardController(),
            'sensors' => new SensorsController(),
            'sensor-data' => new SensorDataController(),
            'zones' => new ZonesController(),
            'parcels' => new ParcelsController(),
            'stations' => new StationsController(),
            'alerts' => new AlertsController(),
            'users' => new UsersController(),
            'audit' => new AuditController(),
            'permissions' => new PermissionsController()
        ];
    }
    
    private function setupRoutes() {
        // Health routes (públicas)
        $this->routes['GET']['/health'] = ['health', 'check'];
        $this->routes['GET']['/health/database'] = ['health', 'database'];
        $this->routes['GET']['/health/cors'] = ['health', 'cors'];
        
        // Auth routes (login público, resto requiere auth)
        $this->routes['POST']['/auth/login'] = ['auth', 'login'];
        $this->routes['POST']['/auth/logout'] = ['auth', 'logout'];
        $this->routes['GET']['/auth/me'] = ['auth', 'getCurrentUser'];
        $this->routes['POST']['/auth/create-user'] = ['auth', 'createUser']; // Nueva ruta para crear usuarios

        // Dashboard routes
        $this->routes['GET']['/dashboard'] = ['dashboard', 'getSummary'];
        $this->routes['GET']['/dashboard/summary'] = ['dashboard', 'getSummary'];
        $this->routes['GET']['/dashboard/stats'] = ['dashboard', 'getStats'];
        $this->routes['GET']['/dashboard/check-connection'] = ['dashboard', 'checkConnection'];
        
        // Sensor routes
        $this->routes['GET']['/sensors'] = ['sensors', 'getSensors'];
        $this->routes['GET']['/sensors/list'] = ['sensors', 'getSensors'];
        $this->routes['GET']['/sensors/dashboard'] = ['sensors', 'getDashboardSensors'];
        $this->routes['GET']['/sensors/types'] = ['sensors', 'getSensorTypes'];
        $this->routes['POST']['/sensors/create'] = ['sensors', 'createSensor'];
        $this->routes['GET']['/sensors/{id}'] = ['sensors', 'getSensor'];
        $this->routes['PUT']['/sensors/{id}'] = ['sensors', 'updateSensor'];
        $this->routes['DELETE']['/sensors/{id}'] = ['sensors', 'deleteSensor'];
        
        // Sensor Data routes
        $this->routes['POST']['/sensor-data/receive'] = ['sensor-data', 'receiveData'];
        $this->routes['GET']['/sensor-data/latest'] = ['sensor-data', 'getLatestData'];
        $this->routes['GET']['/sensor-data/historical'] = ['sensor-data', 'getHistoricalData'];
        $this->routes['GET']['/sensor-data/statistics'] = ['sensor-data', 'getStatistics'];
        $this->routes['GET']['/sensor-data/parcela/{id}'] = ['sensor-data', 'getParcelaData'];
        
        // Zone routes
        $this->routes['GET']['/zones'] = ['zones', 'getZones'];
        $this->routes['GET']['/zones/list'] = ['zones', 'getZones'];
        $this->routes['POST']['/zones/create'] = ['zones', 'createZone'];
        $this->routes['GET']['/zones/{id}'] = ['zones', 'getZone'];
        $this->routes['PUT']['/zones/{id}'] = ['zones', 'updateZone'];
        $this->routes['DELETE']['/zones/{id}'] = ['zones', 'deleteZone'];
        
        // Parcel routes
        $this->routes['GET']['/parcels'] = ['parcels', 'getParcels'];
        $this->routes['GET']['/parcels/list'] = ['parcels', 'getParcels'];
        $this->routes['POST']['/parcels/create'] = ['parcels', 'createParcel'];
        $this->routes['GET']['/parcels/{id}'] = ['parcels', 'getParcel'];
        $this->routes['PUT']['/parcels/{id}'] = ['parcels', 'updateParcel'];
        $this->routes['DELETE']['/parcels/{id}'] = ['parcels', 'deleteParcel'];
        
        // Station routes
        $this->routes['GET']['/stations'] = ['stations', 'getStations'];
        $this->routes['GET']['/stations/list'] = ['stations', 'getStations'];
        $this->routes['POST']['/stations/create'] = ['stations', 'createStation'];
        $this->routes['GET']['/stations/{id}'] = ['stations', 'getStation'];
        $this->routes['PUT']['/stations/{id}'] = ['stations', 'updateStation'];
        $this->routes['DELETE']['/stations/{id}'] = ['stations', 'deleteStation'];
        
        $this->routes['GET']['/alerts'] = ['alerts', 'list'];
        $this->routes['GET']['/alerts/list'] = ['alerts', 'list'];
        $this->routes['GET']['/alerts/active'] = ['alerts', 'active'];
        $this->routes['GET']['/alerts/configured'] = ['alerts', 'listConfigured'];
        $this->routes['GET']['/alerts/configured/{id}'] = ['alerts', 'getConfigured'];
        $this->routes['POST']['/alerts/configured'] = ['alerts', 'createConfigured'];
        $this->routes['PUT']['/alerts/configured/{id}'] = ['alerts', 'updateConfigured'];
        $this->routes['PUT']['/alerts/configured/{id}/toggle'] = ['alerts', 'toggleConfigured'];
        $this->routes['POST']['/alerts/configured/bulk-toggle'] = ['alerts', 'bulkToggle'];
        $this->routes['DELETE']['/alerts/configured/{id}'] = ['alerts', 'deleteConfigured'];
        $this->routes['POST']['/alerts/configured/{id}/test-email'] = ['alerts', 'sendTestEmail'];
        $this->routes['POST']['/alerts/evaluate'] = ['alerts', 'evaluateAlerts'];
        $this->routes['GET']['/alerts/email-methods-stats'] = ['alerts', 'getEmailMethodsStats'];
        $this->routes['GET']['/alerts/statistics'] = ['alerts', 'statistics'];
        $this->routes['POST']['/alerts/create'] = ['alerts', 'create'];
        $this->routes['PUT']['/alerts/{id}/acknowledge'] = ['alerts', 'acknowledge'];
        $this->routes['PUT']['/alerts/{id}/resolve'] = ['alerts', 'resolve'];
        
        // User routes
        $this->routes['GET']['/users'] = ['users', 'list'];
        $this->routes['GET']['/users/list'] = ['users', 'list'];
        $this->routes['POST']['/users/create'] = ['users', 'create'];
        $this->routes['GET']['/users/{id}'] = ['users', 'show'];
        $this->routes['PUT']['/users/{id}'] = ['users', 'update'];
        $this->routes['DELETE']['/users/{id}'] = ['users', 'delete'];
        
        // Permissions routes
        // System permissions
        $this->routes['GET']['/permissions/system'] = ['permissions', 'listSystemPermissions'];
        $this->routes['POST']['/permissions/system'] = ['permissions', 'createSystemPermission'];
        
        // User permissions
        $this->routes['GET']['/permissions/user/{id}'] = ['permissions', 'getUserPermissions'];
        $this->routes['POST']['/permissions/grant'] = ['permissions', 'grantPermission'];
        $this->routes['DELETE']['/permissions/{id}'] = ['permissions', 'revokePermission'];
        $this->routes['PUT']['/permissions/user/{id}/bulk'] = ['permissions', 'bulkUpdateUserPermissions'];
        
        // Role permissions
        $this->routes['GET']['/permissions/role/{role}'] = ['permissions', 'getRolePermissions'];
        
        // Audit routes
        $this->routes['GET']['/audit/logs'] = ['audit', 'logs'];
        $this->routes['GET']['/audit/stats'] = ['audit', 'stats'];
    }
    
    public function route() {
        $method = $_SERVER['REQUEST_METHOD'];
        $requestUri = $_SERVER['REQUEST_URI'];
        
        // Remover query string
        $path = parse_url($requestUri, PHP_URL_PATH);
        
        // Remover el basePath si existe
        if ($this->basePath && strpos($path, $this->basePath) === 0) {
            $path = substr($path, strlen($this->basePath));
        }
        
        // Asegurar que el path comience con /
        if (!$path || $path[0] !== '/') {
            $path = '/' . $path;
        }
        
        // Log para debugging
        error_log("Router - Processing: Method=$method, Path=$path");
        
        if (!$this->isPublicRoute($path) && AUTH_REQUIRED) {
            $user = $this->checkAuthentication();
            $this->checkPermissions($path, $user);
        }
        
        // Buscar ruta exacta
        if (isset($this->routes[$method][$path])) {
            $route = $this->routes[$method][$path];
            error_log("Router - Found exact route: " . json_encode($route));
            return $this->executeRoute($route[0], $route[1], null);
        }
        
        // Buscar rutas con parámetros
        foreach ($this->routes[$method] ?? [] as $pattern => $route) {
            // Convertir {id} a regex para números
            $regexPattern = str_replace('{id}', '(\d+)', $pattern);
            // Convertir {role} a regex para strings (letras, números, guiones)
            $regexPattern = str_replace('{role}', '([a-zA-Z0-9_-]+)', $regexPattern);
            $regexPattern = '#^' . $regexPattern . '$#';
            
            if (preg_match($regexPattern, $path, $matches)) {
                $param = isset($matches[1]) ? $matches[1] : null;
                error_log("Router - Found parameterized route: " . json_encode($route) . " with param: $param");
                return $this->executeRoute($route[0], $route[1], $param);
            }
        }
        
        // Ruta no encontrada
        error_log("Router - Route not found: $path");
        Response::error("Endpoint no encontrado: $path", 404);
    }
    
    private function isPublicRoute($path) {
        foreach ($this->publicRoutes as $publicRoute) {
            if ($path === $publicRoute || strpos($path, $publicRoute) === 0) {
                return true;
            }
        }
        return false;
    }
    
    private function checkAuthentication() {
        $token = $this->getTokenFromRequest();
        
        if (!$token) {
            Response::error('Token de autenticación requerido', 401);
        }
        
        // Demo mode - return admin user
        if (strpos($token, 'demo_token_') === 0) {
            return [
                'id' => 1,
                'nivel' => 'admin',
                'permisos' => ['manage_alerts', 'manage_users', 'view_audit']
            ];
        }
        
        // Verificar token real
        $payload = json_decode(base64_decode($token), true);
        if (!$payload || !isset($payload['user_id']) || (isset($payload['exp']) && $payload['exp'] < time())) {
            Response::error('Token inválido o expirado', 401);
        }
        
        // Get user from database
        $db = Database::getInstance();
        $user = $db->fetchOne("SELECT id, nivel FROM usuarios WHERE id = ? AND estado = 'activo'", [$payload['user_id']]);
        
        if (!$user) {
            Response::error('Usuario no encontrado', 401);
        }
        
        // Get user permissions
        $authController = new AuthController();
        $reflection = new ReflectionClass($authController);
        $method = $reflection->getMethod('getUserPermissions');
        $method->setAccessible(true);
        $permisos = $method->invoke($authController, $user['id'], $user['nivel']);
        
        $user['permisos'] = $permisos;
        
        return $user;
    }
    
    private function checkPermissions($path, $user) {
        // Check if route requires specific permissions
        foreach ($this->protectedRoutes as $protectedPath => $requiredPermissions) {
            if (strpos($path, $protectedPath) === 0) {
                // Check if user has any of the required permissions
                $hasPermission = false;
                foreach ($requiredPermissions as $permission) {
                    if (in_array($permission, $user['permisos'])) {
                        $hasPermission = true;
                        break;
                    }
                }
                
                if (!$hasPermission) {
                    error_log("Router - Permission denied for user {$user['id']} on path $path. Required: " . implode(', ', $requiredPermissions));
                    Response::error('No tienes permisos para acceder a este recurso', 403);
                }
                
                error_log("Router - Permission granted for user {$user['id']} on path $path");
                return;
            }
        }
    }
    
    private function getTokenFromRequest() {
        $headers = getallheaders();
        
        if (isset($headers['Authorization'])) {
            $auth = $headers['Authorization'];
            if (strpos($auth, 'Bearer ') === 0) {
                return substr($auth, 7);
            }
        }
        
        return $_GET['token'] ?? $_POST['token'] ?? null;
    }

    private function executeRoute($controllerName, $method, $id = null) {
        if (!isset($this->controllers[$controllerName])) {
            error_log("Router - Controller not found: $controllerName");
            Response::error('Controlador no encontrado', 404);
        }
        
        $controller = $this->controllers[$controllerName];
        
        if (!method_exists($controller, $method)) {
            error_log("Router - Method not found: $controllerName::$method");
            Response::error('Método no encontrado', 404);
        }
        
        try {
            error_log("Router - Executing: $controllerName::$method" . ($id ? " with ID: $id" : ""));
            
            if ($id !== null) {
                return $controller->$method($id);
            } else {
                return $controller->$method();
            }
        } catch (Exception $e) {
            error_log("Router - Execution error: " . $e->getMessage());
            error_log("Router - Stack trace: " . $e->getTraceAsString());
            
            if (DEBUG_MODE) {
                Response::error('Error en la ejecución del controlador: ' . $e->getMessage(), 500, [
                    'controller' => $controllerName,
                    'method' => $method,
                    'id' => $id,
                    'exception_type' => get_class($e),
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                    'stack_trace' => $e->getTraceAsString()
                ]);
            } else {
                Response::error('Error interno del servidor', 500);
            }
        }
    }
}

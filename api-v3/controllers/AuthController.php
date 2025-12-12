<?php
/**
 * Controlador de autenticación - Versión mejorada
 * Arquitectura consistente con el sistema de ruteo
 */

class AuthController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function login() {
        try {
            error_log("AuthController::login() - Iniciando proceso de login");
            
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                error_log("AuthController::login() - Datos JSON inválidos o vacíos");
                return Response::error('Datos JSON inválidos', 400);
            }
            
            $email = Validator::sanitize($input['email'] ?? '');
            $password = $input['password'] ?? '';
            
            error_log("AuthController::login() - Email recibido: " . $email);
            
            Validator::required(['email' => $email, 'password' => $password], ['email', 'password']);
            Validator::email($email);
            
            $user = $this->db->fetchOne("
                SELECT u.* 
                FROM usuarios u
                WHERE u.email = ? AND u.estado = 'activo'
            ", [$email]);
            
            if (!$user) {
                error_log("AuthController::login() - Usuario no encontrado: " . $email);
                return Response::error('Usuario o contraseña incorrectos', 401);
            }
            
            if (!password_verify($password, $user['password_hash'])) {
                error_log("AuthController::login() - Contraseña incorrecta para: " . $email);
                return Response::error('Usuario o contraseña incorrectos', 401);
            }
            
            return $this->processSuccessfulLogin($user);
            
        } catch (Exception $e) {
            error_log("AuthController::login() - Error: " . $e->getMessage());
            return Response::error($e->getMessage(), 400);
        }
    }
    
    private function createDemoUser($email, $password) {
        // Determinar nivel basado en el email
        $nivel = 'visualizador'; // Por defecto
        if (strpos($email, 'admin') !== false) {
            $nivel = 'admin';
        } elseif (strpos($email, 'gestor') !== false || strpos($email, 'operador') !== false) {
            $nivel = 'operador';
        }
        
        $demoUser = [
            'id' => crc32($email), // ID único basado en email
            'nombre' => $this->generateNameFromEmail($email),
            'email' => $email,
            'nivel' => $nivel,
            'estado' => 'activo',
            'avatar' => strtoupper(substr($email, 0, 2)),
            'departamento' => 'Demo',
            'ultimo_acceso' => date('Y-m-d H:i:s'),
            'permisos' => $this->getUserPermissions(null, $nivel)
        ];
        
        return Response::success([
            'user' => $demoUser,
            'token' => 'demo_token_' . time(),
            'expires_in' => SESSION_LIFETIME
        ], 'Inicio de sesión exitoso (modo demo)');
    }
    
    private function generateNameFromEmail($email) {
        $name = explode('@', $email)[0];
        $name = str_replace(['.', '_', '-'], ' ', $name);
        return ucwords($name);
    }
    
    private function processSuccessfulLogin($user) {
        $token = $this->generateToken($user['id']);
        
        $this->db->update('usuarios', [
            'ultimo_acceso' => date('Y-m-d H:i:s')
        ], 'id = ?', [$user['id']]);
        
        $permisos = $this->getUserPermissions($user['id'], $user['nivel']);
        
        error_log("AuthController::processSuccessfulLogin() - Permisos cargados: " . json_encode($permisos));
        
        $this->logAudit($user['id'], $user['nombre'], $user['nivel'], 'LOGIN', 'authentication', 'Usuario inició sesión');
        
        error_log("AuthController::login() - Login exitoso para: " . $user['email'] . " con " . count($permisos) . " permisos");
        
        return Response::success([
            'user' => [
                'id' => (int)$user['id'],
                'nombre' => $user['nombre'],
                'email' => $user['email'],
                'nivel' => $user['nivel'],
                'estado' => $user['estado'],
                'avatar' => $user['avatar'] ?? strtoupper(substr($user['nombre'], 0, 2)),
                'departamento' => $user['departamento'] ?? '',
                'ultimo_acceso' => $user['ultimo_acceso'],
                'permisos' => $permisos
            ],
            'token' => $token,
            'expires_in' => SESSION_LIFETIME
        ], 'Inicio de sesión exitoso');
    }
    
    public function createUser() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            Validator::required($input, ['nombre', 'email', 'password', 'nivel']);
            Validator::email($input['email']);
            
            // Verificar si el email ya existe
            $existingUser = $this->db->fetchOne("SELECT id FROM usuarios WHERE email = ?", [$input['email']]);
            if ($existingUser) {
                return Response::error('El email ya está registrado', 400);
            }
            
            // Validar nivel
            $nivelesValidos = ['admin', 'operador', 'visualizador'];
            if (!in_array($input['nivel'], $nivelesValidos)) {
                return Response::error('Nivel de usuario inválido', 400);
            }
            
            $data = [
                'nombre' => Validator::sanitize($input['nombre']),
                'email' => Validator::sanitize($input['email']),
                'password_hash' => password_hash($input['password'], PASSWORD_DEFAULT),
                'nivel' => $input['nivel'],
                'estado' => 'activo',
                'departamento' => Validator::sanitize($input['departamento'] ?? ''),
                'avatar' => strtoupper(substr($input['nombre'], 0, 2)),
                'created_at' => date('Y-m-d H:i:s')
            ];
            
            $userId = $this->db->insert('usuarios', $data);
            
            // Asignar permisos base según el nivel
            $this->assignBasePermissions($userId, $input['nivel']);
            
            return Response::success(['id' => $userId], 'Usuario creado exitosamente', 201);
        } catch (Exception $e) {
            return Response::error('Error al crear usuario: ' . $e->getMessage(), 500);
        }
    }
    
    private function assignBasePermissions($userId, $nivel) {
        $basePermissions = $this->getUserPermissions(null, $nivel);
        
        foreach ($basePermissions as $permission) {
            try {
                $this->db->insert('usuario_permisos', [
                    'usuario_id' => $userId,
                    'permiso_nombre' => $permission,
                    'created_at' => date('Y-m-d H:i:s')
                ]);
            } catch (Exception $e) {
                // Continuar si el permiso ya existe
                error_log("Permission assignment error: " . $e->getMessage());
            }
        }
    }

    public function logout() {
        try {
            error_log("AuthController::logout() - Iniciando proceso de logout");
            
            // En modo demo, simplemente confirmar logout
            if (!AUTH_REQUIRED) {
                return Response::success(null, 'Sesión cerrada exitosamente (modo demo)');
            }
            
            // Aquí iría la lógica para invalidar el token
            return Response::success(null, 'Sesión cerrada exitosamente');
        } catch (Exception $e) {
            error_log("AuthController::logout() - Error: " . $e->getMessage());
            return Response::error($e->getMessage(), 400);
        }
    }
    
    public function getCurrentUser() {
        try {
            error_log("AuthController::getCurrentUser() - Obteniendo usuario actual");
            
            $token = $this->getTokenFromRequest();
            
            if (!$token) {
                return Response::error('Token de autenticación requerido', 401);
            }
            
            // En modo demo, devolver usuario demo
            if (!AUTH_REQUIRED || strpos($token, 'demo_token_') === 0) {
                return Response::success([
                    'id' => 1,
                    'nombre' => 'Usuario Demo',
                    'email' => 'demo@cesal.org',
                    'nivel' => 'admin',
                    'estado' => 'activo',
                    'avatar' => 'UD',
                    'departamento' => 'Desarrollo',
                    'ultimo_acceso' => date('Y-m-d H:i:s'),
                    'permisos' => $this->getUserPermissions(null, 'admin')
                ]);
            }
            
            // Decodificar token real
            $payload = json_decode(base64_decode($token), true);
            if (!$payload || !isset($payload['user_id'])) {
                return Response::error('Token inválido', 401);
            }
            
            // Verificar expiración
            if (isset($payload['exp']) && $payload['exp'] < time()) {
                return Response::error('Token expirado', 401);
            }
            
            // Obtener usuario de la base de datos
            $user = $this->db->fetchOne("
                SELECT * FROM usuarios WHERE id = ? AND estado = 'activo'
            ", [$payload['user_id']]);
            
            if (!$user) {
                return Response::error('Usuario no encontrado', 404);
            }
            
            $permisos = $this->getUserPermissions($user['id'], $user['nivel']);
            
            return Response::success([
                'id' => $user['id'],
                'nombre' => $user['nombre'],
                'email' => $user['email'],
                'nivel' => $user['nivel'],
                'estado' => $user['estado'],
                'avatar' => $user['avatar'],
                'departamento' => $user['departamento'],
                'ultimo_acceso' => $user['ultimo_acceso'],
                'permisos' => $permisos
            ]);
        } catch (Exception $e) {
            error_log("AuthController::getCurrentUser() - Error: " . $e->getMessage());
            return Response::error($e->getMessage(), 400);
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

    private function generateToken($userId) {
        $payload = [
            'user_id' => $userId,
            'exp' => time() + SESSION_LIFETIME,
            'iat' => time()
        ];
        
        return base64_encode(json_encode($payload));
    }
    
    private function getUserPermissions($userId, $nivel) {
        $basePermissions = [
            'admin' => [
                'view_dashboard', 'edit_sensors', 'manage_zones', 'manage_parcels',
                'manage_stations', 'view_alerts', 'manage_alerts', 'export_data',
                'manage_users', 'view_audit', 'manage_drone_images', 'sensor_data_mapping'
            ],
            'operador' => [
                'view_dashboard', 'edit_sensors', 'manage_zones', 'manage_parcels',
                'manage_stations', 'view_alerts', 'manage_alerts', 'export_data'
            ],
            'visualizador' => [
                'view_dashboard', 'view_alerts', 'view_sensors', 'view_zones', 
                'view_parcels', 'view_stations', 'view_sensor_data', 'view_historical_data'
            ]
        ];
        
        $permissions = $basePermissions[$nivel] ?? $basePermissions['visualizador'];
        
        error_log("AuthController::getUserPermissions() - Base permissions for nivel '$nivel': " . json_encode($permissions));
        
        if ($userId) {
            $additionalPermissions = $this->db->fetchAll("
                SELECT permiso_nombre FROM usuario_permisos WHERE usuario_id = ?
            ", [$userId]);
            
            error_log("AuthController::getUserPermissions() - Additional permissions from DB: " . json_encode($additionalPermissions));
            
            foreach ($additionalPermissions as $perm) {
                if (!in_array($perm['permiso_nombre'], $permissions)) {
                    $permissions[] = $perm['permiso_nombre'];
                }
            }
        }
        
        error_log("AuthController::getUserPermissions() - Final permissions: " . json_encode($permissions));
        
        return $permissions;
    }
    
    private function logAudit($userId, $userName, $userRole, $action, $module, $details) {
        try {
            $this->db->insert('audit_logs', [
                'user_id' => $userId,
                'user_name' => $userName,
                'user_role' => $userRole,
                'action' => $action,
                'module' => $module,
                'details' => $details,
                'ip_address' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
                'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown',
                'severity' => 'info'
            ]);
        } catch (Exception $e) {
            // Log error but don't fail the main operation
            error_log("Audit log error: " . $e->getMessage());
        }
    }
}

<?php
/**
 * Controlador de permisos del sistema
 */

class PermissionsController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    // ==================== PERMISOS DEL SISTEMA ====================
    
    public function listSystemPermissions() {
        try {
            $permissions = $this->db->fetchAll("
                SELECT * FROM permisos_sistema
                ORDER BY modulo, accion
            ");
            
            return Response::success($permissions, 'Permisos del sistema obtenidos exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener permisos: ' . $e->getMessage(), 500);
        }
    }
    
    public function createSystemPermission() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            Validator::required($input, ['nombre', 'modulo', 'accion']);
            
            // Verificar si ya existe
            $existing = $this->db->fetchOne("
                SELECT id FROM permisos_sistema WHERE nombre = ?
            ", [$input['nombre']]);
            
            if ($existing) {
                return Response::error('El permiso ya existe', 400);
            }
            
            $data = [
                'nombre' => Validator::sanitize($input['nombre']),
                'descripcion' => Validator::sanitize($input['descripcion'] ?? ''),
                'modulo' => Validator::sanitize($input['modulo']),
                'accion' => Validator::sanitize($input['accion'])
            ];
            
            $permissionId = $this->db->insert('permisos_sistema', $data);
            
            return Response::success(['id' => $permissionId], 'Permiso creado exitosamente', 201);
        } catch (Exception $e) {
            return Response::error('Error al crear permiso: ' . $e->getMessage(), 500);
        }
    }
    
    // ==================== PERMISOS DE USUARIO ====================
    
    public function getUserPermissions($userId) {
        try {
            $permissions = $this->db->fetchAll("
                SELECT 
                    up.id,
                    up.permiso_nombre,
                    ps.descripcion,
                    ps.modulo,
                    ps.accion,
                    up.fecha_otorgado,
                    u.nombre as otorgado_por_nombre
                FROM usuario_permisos up
                INNER JOIN permisos_sistema ps ON up.permiso_nombre = ps.nombre
                LEFT JOIN usuarios u ON up.otorgado_por = u.id
                WHERE up.usuario_id = ?
                ORDER BY ps.modulo, ps.accion
            ", [$userId]);
            
            return Response::success($permissions, 'Permisos del usuario obtenidos exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener permisos del usuario: ' . $e->getMessage(), 500);
        }
    }
    
    public function grantPermission() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            Validator::required($input, ['usuario_id', 'permiso_nombre', 'otorgado_por']);
            
            // Verificar que el permiso existe
            $permission = $this->db->fetchOne("
                SELECT id FROM permisos_sistema WHERE nombre = ?
            ", [$input['permiso_nombre']]);
            
            if (!$permission) {
                return Response::error('El permiso no existe', 404);
            }
            
            // Verificar que el usuario existe
            $user = $this->db->fetchOne("
                SELECT id FROM usuarios WHERE id = ?
            ", [$input['usuario_id']]);
            
            if (!$user) {
                return Response::error('El usuario no existe', 404);
            }
            
            // Verificar si ya tiene el permiso
            $existing = $this->db->fetchOne("
                SELECT id FROM usuario_permisos 
                WHERE usuario_id = ? AND permiso_nombre = ?
            ", [$input['usuario_id'], $input['permiso_nombre']]);
            
            if ($existing) {
                return Response::error('El usuario ya tiene este permiso', 400);
            }
            
            $data = [
                'usuario_id' => $input['usuario_id'],
                'permiso_nombre' => $input['permiso_nombre'],
                'otorgado_por' => $input['otorgado_por']
            ];
            
            $permissionId = $this->db->insert('usuario_permisos', $data);
            
            return Response::success(['id' => $permissionId], 'Permiso otorgado exitosamente', 201);
        } catch (Exception $e) {
            return Response::error('Error al otorgar permiso: ' . $e->getMessage(), 500);
        }
    }
    
    public function revokePermission($id) {
        try {
            $affected = $this->db->delete('usuario_permisos', 'id = ?', [$id]);
            
            if ($affected === 0) {
                return Response::error('Permiso no encontrado', 404);
            }
            
            return Response::success(null, 'Permiso revocado exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al revocar permiso: ' . $e->getMessage(), 500);
        }
    }
    
    public function bulkUpdateUserPermissions($userId) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input || !isset($input['permissions'])) {
                return Response::error('Datos JSON inválidos', 400);
            }
            
            $otorgadoPor = $input['otorgado_por'] ?? 1;
            
            // Iniciar transacción
            $this->db->beginTransaction();
            
            try {
                // Eliminar todos los permisos actuales del usuario
                $this->db->delete('usuario_permisos', 'usuario_id = ?', [$userId]);
                
                // Insertar nuevos permisos
                foreach ($input['permissions'] as $permissionName) {
                    $this->db->insert('usuario_permisos', [
                        'usuario_id' => $userId,
                        'permiso_nombre' => $permissionName,
                        'otorgado_por' => $otorgadoPor
                    ]);
                }
                
                $this->db->commit();
                
                return Response::success(null, 'Permisos actualizados exitosamente');
            } catch (Exception $e) {
                $this->db->rollback();
                throw $e;
            }
        } catch (Exception $e) {
            return Response::error('Error al actualizar permisos: ' . $e->getMessage(), 500);
        }
    }
    
    // ==================== PERMISOS POR ROL ====================
    
    public function getRolePermissions($role) {
        try {
            $basePermissions = [
                'admin' => [
                    'view_dashboard', 'edit_sensors', 'manage_zones', 'manage_parcels',
                    'manage_stations', 'view_alerts', 'manage_alerts', 'export_data',
                    'manage_users', 'view_audit', 'manage_drone_images', 'sensor_data_mapping',
                    'manage_permissions'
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
            
            $permissions = $basePermissions[$role] ?? $basePermissions['visualizador'];
            
            return Response::success([
                'role' => $role,
                'permissions' => $permissions
            ], 'Permisos del rol obtenidos exitosamente');
        } catch (Exception $e) {
            return Response::error('Error al obtener permisos del rol: ' . $e->getMessage(), 500);
        }
    }
}

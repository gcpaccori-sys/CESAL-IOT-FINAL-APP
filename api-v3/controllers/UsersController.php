<?php
/**
 * Controlador de usuarios
 */

class UsersController {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance();
    }
    
    public function list() {
        try {
            $users = $this->db->fetchAll("
                SELECT 
                    id, nombre, email, telefono, nivel, estado, departamento, 
                    avatar, ultimo_acceso, created_at as fechaCreacion
                FROM usuarios
                WHERE estado != 'eliminado'
                ORDER BY nombre
            ");
            
            foreach ($users as &$user) {
                $user['ultimoAcceso'] = $user['ultimo_acceso'] ?? 'Nunca';
                unset($user['ultimo_acceso']);
            }
            
            Response::success($users, 'Usuarios obtenidos exitosamente');
        } catch (Exception $e) {
            Response::error('Error al obtener usuarios: ' . $e->getMessage(), 500);
        }
    }
    
    public function show($id) {
        try {
            $user = $this->db->fetchOne("
                SELECT 
                    id, nombre, email, telefono, nivel, estado, departamento, 
                    avatar, ultimo_acceso, created_at
                FROM usuarios
                WHERE id = ? AND estado != 'eliminado'
            ", [$id]);
            
            if (!$user) {
                Response::error('Usuario no encontrado', 404);
            }
            
            Response::success($user, 'Usuario obtenido exitosamente');
        } catch (Exception $e) {
            Response::error('Error al obtener usuario: ' . $e->getMessage(), 500);
        }
    }
    
    public function create() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                Response::error('Datos JSON inválidos', 400);
            }
            
            Validator::required($input, ['nombre', 'email', 'nivel']);
            Validator::email($input['email']);
            
            $existingUser = $this->db->fetchOne("SELECT id FROM usuarios WHERE email = ?", [$input['email']]);
            if ($existingUser) {
                Response::error('El email ya está registrado', 400);
            }
            
            $data = [
                'nombre' => Validator::sanitize($input['nombre']),
                'email' => Validator::sanitize($input['email']),
                'password_hash' => isset($input['password']) ? password_hash($input['password'], PASSWORD_DEFAULT) : password_hash('password123', PASSWORD_DEFAULT),
                'telefono' => Validator::sanitize($input['telefono'] ?? ''),
                'nivel' => $input['nivel'], // admin, operador, visualizador
                'estado' => 'activo',
                'departamento' => Validator::sanitize($input['departamento'] ?? ''),
                'avatar' => strtoupper(substr($input['nombre'], 0, 2)),
                'created_at' => date('Y-m-d H:i:s')
            ];
            
            $userId = $this->db->insert('usuarios', $data);
            
            Response::success(['id' => $userId], 'Usuario creado exitosamente', 201);
        } catch (Exception $e) {
            Response::error('Error al crear usuario: ' . $e->getMessage(), 500);
        }
    }
    
    public function update($id) {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                Response::error('Datos JSON inválidos', 400);
            }
            
            $updateFields = ['nombre', 'email', 'telefono', 'nivel', 'departamento', 'estado'];
            
            $data = [];
            foreach ($updateFields as $field) {
                if (isset($input[$field])) {
                    if (in_array($field, ['nombre', 'email', 'telefono', 'departamento'])) {
                        $data[$field] = Validator::sanitize($input[$field]);
                    } else {
                        $data[$field] = $input[$field];
                    }
                }
            }
            
            if (isset($input['password']) && !empty($input['password'])) {
                $data['password_hash'] = password_hash($input['password'], PASSWORD_DEFAULT);
            }
            
            if (empty($data)) {
                Response::error('No hay datos para actualizar', 400);
            }
            
            $data['updated_at'] = date('Y-m-d H:i:s');
            
            $affected = $this->db->update('usuarios', $data, 'id = ?', [$id]);
            
            if ($affected === 0) {
                Response::error('Usuario no encontrado', 404);
            }
            
            Response::success(null, 'Usuario actualizado exitosamente');
        } catch (Exception $e) {
            Response::error('Error al actualizar usuario: ' . $e->getMessage(), 500);
        }
    }
    
    public function delete($id) {
        try {
            $user = $this->db->fetchOne("SELECT nombre FROM usuarios WHERE id = ?", [$id]);
            
            if (!$user) {
                Response::error('Usuario no encontrado', 404);
            }
            
            $affected = $this->db->update('usuarios', [
                'estado' => 'eliminado',
                'updated_at' => date('Y-m-d H:i:s')
            ], 'id = ?', [$id]);
            
            if ($affected === 0) {
                Response::error('Error al eliminar usuario', 500);
            }
            
            Response::success(null, 'Usuario eliminado exitosamente');
        } catch (Exception $e) {
            Response::error('Error al eliminar usuario: ' . $e->getMessage(), 500);
        }
    }
}

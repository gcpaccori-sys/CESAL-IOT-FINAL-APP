<?php
/**
 * Clase Database - Singleton para conexión a MySQL
 */

class Database {
    private static $instance = null;
    private $connection;
    private $queryCount = 0;
    
    private function __construct() {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4";
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
            ];
            
            $this->connection = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            error_log("Database connection error: " . $e->getMessage());
            throw new Exception("Error de conexión a la base de datos");
        }
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    public function testConnection() {
        try {
            $this->connection->query("SELECT 1");
            return true;
        } catch (PDOException $e) {
            return false;
        }
    }
    
    public function fetchAll($query, $params = []) {
        try {
            $stmt = $this->connection->prepare($query);
            $stmt->execute($params);
            $this->queryCount++;
            return $stmt->fetchAll();
        } catch (PDOException $e) {
            error_log("Query error: " . $e->getMessage() . " | Query: " . $query);
            throw new Exception("Error en consulta a la base de datos");
        }
    }
    
    public function fetchOne($query, $params = []) {
        try {
            $stmt = $this->connection->prepare($query);
            $stmt->execute($params);
            $this->queryCount++;
            return $stmt->fetch();
        } catch (PDOException $e) {
            error_log("Query error: " . $e->getMessage() . " | Query: " . $query);
            throw new Exception("Error en consulta a la base de datos");
        }
    }
    
    public function insert($table, $data) {
        try {
            $fields = array_keys($data);
            $placeholders = ':' . implode(', :', $fields);
            $fieldsList = implode(', ', $fields);
            
            $query = "INSERT INTO {$table} ({$fieldsList}) VALUES ({$placeholders})";
            $stmt = $this->connection->prepare($query);
            
            foreach ($data as $key => $value) {
                $stmt->bindValue(':' . $key, $value);
            }
            
            $stmt->execute();
            $this->queryCount++;
            
            return $this->connection->lastInsertId();
        } catch (PDOException $e) {
            error_log("Insert error: " . $e->getMessage() . " | Table: " . $table);
            throw new Exception("Error al insertar en la base de datos");
        }
    }
    
    public function update($table, $data, $where, $whereParams = []) {
        try {
            $setParts = [];
            foreach (array_keys($data) as $field) {
                $setParts[] = "{$field} = :{$field}";
            }
            $setClause = implode(', ', $setParts);
            
            $whereClauseNamed = $where;
            $namedWhereParams = [];
            
            // If WHERE clause uses positional parameters (?), convert to named
            if (strpos($where, '?') !== false) {
                $paramCount = substr_count($where, '?');
                for ($i = 0; $i < $paramCount; $i++) {
                    $paramName = "where_param_" . $i;
                    $whereClauseNamed = preg_replace('/\?/', ":{$paramName}", $whereClauseNamed, 1);
                    $namedWhereParams[$paramName] = $whereParams[$i];
                }
            } else {
                // If already using named parameters, use them as is
                $namedWhereParams = $whereParams;
            }
            
            $query = "UPDATE {$table} SET {$setClause} WHERE {$whereClauseNamed}";
            $stmt = $this->connection->prepare($query);
            
            error_log("Database UPDATE - Query: " . $query);
            error_log("Database UPDATE - Data: " . json_encode($data));
            error_log("Database UPDATE - Where params: " . json_encode($namedWhereParams));
            
            // Bind data parameters
            foreach ($data as $key => $value) {
                $stmt->bindValue(':' . $key, $value);
            }
            
            // Bind WHERE parameters
            foreach ($namedWhereParams as $key => $value) {
                $stmt->bindValue(':' . $key, $value);
            }
            
            $stmt->execute();
            $this->queryCount++;
            
            $rowCount = $stmt->rowCount();
            error_log("Database UPDATE - Affected rows: " . $rowCount);
            
            return $rowCount;
        } catch (PDOException $e) {
            error_log("Update error: " . $e->getMessage() . " | Table: " . $table);
            error_log("Update error - Query: " . $query);
            error_log("Update error - Data: " . json_encode($data));
            throw new Exception("Error al actualizar en la base de datos: " . $e->getMessage());
        }
    }
    
    public function delete($table, $where, $whereParams = []) {
        try {
            $whereClauseNamed = $where;
            $namedWhereParams = [];
            
            // If WHERE clause uses positional parameters (?), convert to named
            if (strpos($where, '?') !== false) {
                $paramCount = substr_count($where, '?');
                for ($i = 0; $i < $paramCount; $i++) {
                    $paramName = "where_param_" . $i;
                    $whereClauseNamed = preg_replace('/\?/', ":{$paramName}", $whereClauseNamed, 1);
                    $namedWhereParams[$paramName] = $whereParams[$i];
                }
            } else {
                // If already using named parameters, use them as is
                $namedWhereParams = $whereParams;
            }
            
            $query = "DELETE FROM {$table} WHERE {$whereClauseNamed}";
            $stmt = $this->connection->prepare($query);
            
            // Bind WHERE parameters
            foreach ($namedWhereParams as $key => $value) {
                $stmt->bindValue(':' . $key, $value);
            }
            
            $stmt->execute();
            $this->queryCount++;
            
            return $stmt->rowCount();
        } catch (PDOException $e) {
            error_log("Delete error: " . $e->getMessage() . " | Table: " . $table);
            throw new Exception("Error al eliminar de la base de datos");
        }
    }
    
    public function beginTransaction() {
        return $this->connection->beginTransaction();
    }
    
    public function commit() {
        return $this->connection->commit();
    }
    
    public function rollback() {
        return $this->connection->rollback();
    }
    
    public function getQueryCount() {
        return $this->queryCount;
    }
    
    public function getConnection() {
        return $this->connection;
    }
}

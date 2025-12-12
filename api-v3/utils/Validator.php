<?php
/**
 * Clase Validator - Validación y sanitización de datos
 */

class Validator {
    
    public static function required($data, $fields) {
        foreach ($fields as $field) {
            if (!isset($data[$field]) || empty($data[$field])) {
                throw new Exception("El campo '{$field}' es requerido");
            }
        }
    }
    
    public static function email($email) {
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new Exception("Email inválido");
        }
    }
    
    public static function sanitize($input) {
        if (is_string($input)) {
            return htmlspecialchars(trim($input), ENT_QUOTES, 'UTF-8');
        }
        return $input;
    }
    
    public static function numeric($value, $fieldName = 'campo') {
        if (!is_numeric($value)) {
            throw new Exception("El campo '{$fieldName}' debe ser numérico");
        }
    }
    
    public static function minLength($value, $min, $fieldName = 'campo') {
        if (strlen($value) < $min) {
            throw new Exception("El campo '{$fieldName}' debe tener al menos {$min} caracteres");
        }
    }
    
    public static function maxLength($value, $max, $fieldName = 'campo') {
        if (strlen($value) > $max) {
            throw new Exception("El campo '{$fieldName}' no puede tener más de {$max} caracteres");
        }
    }
    
    public static function inArray($value, $array, $fieldName = 'campo') {
        if (!in_array($value, $array)) {
            throw new Exception("El campo '{$fieldName}' contiene un valor inválido");
        }
    }
    
    public static function validateSensorData($data) {
        $validatedData = [];
        
        // Mapeo de campos de entrada a campos de base de datos
        $fieldMapping = [
            'temp_ambiente' => 'temp_ambiente',
            'temperatura' => 'temp_ambiente',
            'temp' => 'temp_ambiente',
            'humedad_ambiente' => 'humedad_ambiente',
            'humedad' => 'humedad_ambiente',
            'hum_amb' => 'humedad_ambiente',
            'radiacion' => 'radiacion',
            'rad' => 'radiacion',
            'viento_vel' => 'viento_vel',
            'velocidad_viento' => 'viento_vel',
            'v_viento' => 'viento_vel',
            'viento_dir' => 'viento_dir',
            'direccion_viento' => 'viento_dir',
            'd_viento' => 'viento_dir',
            'lluvia' => 'lluvia',
            'precipitacion' => 'lluvia',
            'humedad_suelo' => 'humedad_suelo',
            'hum_suelo' => 'humedad_suelo',
            'temp_suelo' => 'temp_suelo',
            'temperatura_suelo' => 'temp_suelo',
            'conductividad' => 'conductividad',
            'cond' => 'conductividad',
            'ph' => 'ph',
            'nitrogeno' => 'nitrogeno',
            'n' => 'nitrogeno',
            'fosforo' => 'fosforo',
            'p' => 'fosforo',
            'potasio' => 'potasio',
            'k' => 'potasio',
            'nivel_bateria' => 'nivel_bateria',
            'bateria' => 'nivel_bateria',
            'intensidad_senal' => 'intensidad_senal',
            'senal' => 'intensidad_senal',
            'rssi' => 'intensidad_senal'
        ];
        
        foreach ($data as $key => $value) {
            if (isset($fieldMapping[$key]) && $value !== null && $value !== '') {
                $dbField = $fieldMapping[$key];
                
                // Validar que sea numérico
                if (is_numeric($value)) {
                    $numValue = floatval($value);
                    
                    // Validar rangos razonables
                    switch ($dbField) {
                        case 'temp_ambiente':
                        case 'temp_suelo':
                            if ($numValue >= -50 && $numValue <= 80) {
                                $validatedData[$dbField] = $numValue;
                            }
                            break;
                        case 'humedad_ambiente':
                        case 'humedad_suelo':
                            if ($numValue >= 0 && $numValue <= 100) {
                                $validatedData[$dbField] = $numValue;
                            }
                            break;
                        case 'radiacion':
                            if ($numValue >= 0 && $numValue <= 2000) {
                                $validatedData[$dbField] = $numValue;
                            }
                            break;
                        case 'viento_vel':
                            if ($numValue >= 0 && $numValue <= 200) {
                                $validatedData[$dbField] = $numValue;
                            }
                            break;
                        case 'viento_dir':
                            if ($numValue >= 0 && $numValue <= 360) {
                                $validatedData[$dbField] = $numValue;
                            }
                            break;
                        case 'lluvia':
                            if ($numValue >= 0 && $numValue <= 500) {
                                $validatedData[$dbField] = $numValue;
                            }
                            break;
                        case 'ph':
                            if ($numValue >= 0 && $numValue <= 14) {
                                $validatedData[$dbField] = $numValue;
                            }
                            break;
                        case 'conductividad':
                            if ($numValue >= 0 && $numValue <= 10000) {
                                $validatedData[$dbField] = $numValue;
                            }
                            break;
                        case 'nitrogeno':
                        case 'fosforo':
                        case 'potasio':
                            if ($numValue >= 0 && $numValue <= 1000) {
                                $validatedData[$dbField] = $numValue;
                            }
                            break;
                        case 'nivel_bateria':
                            if ($numValue >= 0 && $numValue <= 100) {
                                $validatedData[$dbField] = intval($numValue);
                            }
                            break;
                        case 'intensidad_senal':
                            if ($numValue >= -120 && $numValue <= 0) {
                                $validatedData[$dbField] = intval($numValue);
                            } elseif ($numValue >= 0 && $numValue <= 100) {
                                // Convertir porcentaje a dBm aproximado
                                $validatedData[$dbField] = intval(-120 + ($numValue * 1.2));
                            }
                            break;
                        default:
                            $validatedData[$dbField] = $numValue;
                    }
                }
            }
        }
        
        return $validatedData;
    }
    
    public static function validateDateRange($startDate, $endDate) {
        $start = strtotime($startDate);
        $end = strtotime($endDate);
        
        if (!$start || !$end) {
            throw new Exception("Formato de fecha inválido");
        }
        
        if ($start > $end) {
            throw new Exception("La fecha de inicio no puede ser mayor que la fecha de fin");
        }
        
        // Máximo 1 año de diferencia
        if (($end - $start) > (365 * 24 * 60 * 60)) {
            throw new Exception("El rango de fechas no puede ser mayor a 1 año");
        }
    }
    
    public static function validateCoordinates($lat, $lng) {
        if (!is_numeric($lat) || !is_numeric($lng)) {
            throw new Exception("Las coordenadas deben ser numéricas");
        }
        
        if ($lat < -90 || $lat > 90) {
            throw new Exception("La latitud debe estar entre -90 y 90");
        }
        
        if ($lng < -180 || $lng > 180) {
            throw new Exception("La longitud debe estar entre -180 y 180");
        }
    }
}

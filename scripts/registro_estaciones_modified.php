<?php
// Cargar variables desde .env
$env = parse_ini_file(__DIR__ . "/.env");

// Validar ApiKey
$apiKeyHeader = $_POST['ApiKey'] ?? '';
if ($apiKeyHeader !== $env['API_KEY']) {
    http_response_code(401);
    die("❌ Acceso no autorizado: ApiKey inválida");
}

// Conectar a la BD
$host = $env['DB_HOST'];
$db = $env['DB_NAME'];
$user = $env['DB_USER'];
$pass = $env['DB_PASS'];

$conn = new mysqli($host, $user, $pass, $db);
if ($conn->connect_error) {
    http_response_code(500);
    die("❌ Error de conexión: " . $conn->connect_error);
}

// Validar entrada mínima
if (!isset($_POST['id_parcela'])) {
    http_response_code(400);
    die("❌ Falta id_parcela");
}

// Captura de variables
$id_parcela = intval($_POST['id_parcela']);
$fecha_envio = $_POST['fecha_envio'] ?? date('Y-m-d H:i:s');
$temp_amb = floatval($_POST['temp_amb'] ?? 0);
$hum_amb = floatval($_POST['hum_amb'] ?? 0);
$rad = floatval($_POST['rad'] ?? 0);
$v_viento = floatval($_POST['v_viento'] ?? 0);
$d_viento = $_POST['d_viento'] ?? '';
$lluvia = floatval($_POST['lluvia'] ?? 0);
$hum_suelo = floatval($_POST['hum_suelo'] ?? 0);
$temp_suelo = floatval($_POST['temp_suelo'] ?? 0);
$cond = floatval($_POST['cond_suelo'] ?? 0);
$ph = floatval($_POST['ph'] ?? 0);
$n = floatval($_POST['n'] ?? 0);
$p = floatval($_POST['p'] ?? 0);
$k = floatval($_POST['k'] ?? 0);

// Insertar en BD antigua (mantener funcionamiento original)
$sql = "INSERT INTO estaciones (
    id_parcela, fecha, temp_ambiente, humedad_ambiente, radiacion, viento_vel, viento_dir, lluvia,
    humedad_suelo, temp_suelo, conductividad, ph, nitrogeno, fosforo, potasio
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    http_response_code(500);
    die("❌ Error en la preparación de la consulta");
}

$stmt->bind_param("isddddsdddddddd", 
    $id_parcela, $fecha_envio, $temp_amb, $hum_amb, $rad, $v_viento, $d_viento, $lluvia,
    $hum_suelo, $temp_suelo, $cond, $ph, $n, $p, $k
);

if ($stmt->execute()) {
    echo "✅ Datos registrados correctamente";
    
    try {
        // Preparar datos para API-v3
        $apiData = [
            'estacion_id' => $id_parcela, // Usar id_parcela como estacion_id
            'parcela_id' => $id_parcela,
            'fecha_local' => $fecha_envio,
            'temp_ambiente' => $temp_amb,
            'humedad_ambiente' => $hum_amb,
            'radiacion' => $rad,
            'viento_vel' => $v_viento,
            'viento_dir' => $d_viento,
            'lluvia' => $lluvia,
            'humedad_suelo' => $hum_suelo,
            'temp_suelo' => $temp_suelo,
            'conductividad' => $cond,
            'ph' => $ph,
            'nitrogeno' => $n,
            'fosforo' => $p,
            'potasio' => $k,
            'nivel_bateria' => 85, // Valor por defecto
            'intensidad_senal' => 75 // Valor por defecto
        ];
        
        // URL del API-v3 (cambiar por tu dominio real)
        $apiUrl = $env['API_V3_URL'] ?? 'http://localhost:3000/api-v3/sensor-data/receive';
        
        // Configurar cURL
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $apiUrl);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($apiData));
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
            'Authorization: Bearer demo_token_' . uniqid() // Token demo
        ]);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_TIMEOUT, 5); // Timeout de 5 segundos
        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 3); // Timeout de conexión
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        
        if ($response !== false && $httpCode >= 200 && $httpCode < 300) {
            error_log("✅ Datos enviados exitosamente al API-v3");
        } else {
            error_log("⚠️ No se pudo enviar al API-v3: HTTP $httpCode");
        }
        
        curl_close($ch);
        
    } catch (Exception $e) {
        // Silenciar errores para no afectar el funcionamiento principal
        error_log("⚠️ Error enviando al API-v3: " . $e->getMessage());
    }
    
} else {
    http_response_code(500);
    echo "❌ Error al insertar: " . $stmt->error;
}

$stmt->close();
$conn->close();
?>

<?php
// Cargar variables desde .env
$env = parse_ini_file(__DIR__ . "/.env");

// Validar ApiKey
$apiKeyHeader = $_POST['ApiKey'] ?? '';
if ($apiKeyHeader !== $env['API_KEY']) {
    http_response_code(401);
    die("❌ Acceso no autorizado: ApiKey inválida");
}

// Validar entrada mínima
if (!isset($_POST['id_parcela'])) {
    http_response_code(400);
    die("❌ Falta id_parcela");
}

$sensorData = [
    'parcel_id' => intval($_POST['id_parcela']),
    'timestamp' => $_POST['fecha_envio'] ?? date('Y-m-d H:i:s'),
    'temp_amb' => floatval($_POST['temp_amb'] ?? 0),
    'hum_amb' => floatval($_POST['hum_amb'] ?? 0),
    'rad' => floatval($_POST['rad'] ?? 0),
    'v_viento' => floatval($_POST['v_viento'] ?? 0),
    'd_viento' => $_POST['d_viento'] ?? '',
    'lluvia' => floatval($_POST['lluvia'] ?? 0),
    'hum_suelo' => floatval($_POST['hum_suelo'] ?? 0),
    'temp_suelo' => floatval($_POST['temp_suelo'] ?? 0),
    'cond' => floatval($_POST['cond_suelo'] ?? 0),
    'ph' => floatval($_POST['ph'] ?? 0),
    'n' => floatval($_POST['n'] ?? 0),
    'p' => floatval($_POST['p'] ?? 0),
    'k' => floatval($_POST['k'] ?? 0)
];

$apiUrl = $env['API_V3_BASE_URL'] ?? 'https://citeapurimac.org/NawapariyProject/api-v3';
$endpoint = $apiUrl . '/sensor-data/store';

// Preparar headers para la API v3
$headers = [
    'Content-Type: application/json',
    'Authorization: Bearer ' . $env['API_KEY']
];

// Hacer la llamada a la API v3
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $endpoint);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($sensorData));
curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 30);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

if ($curlError) {
    // Fallback: insertar directamente si la API v3 falla
    error_log("API v3 curl error: " . $curlError . " - Falling back to direct DB insert");
    
    // Conectar a la BD como fallback
    $host = $env['DB_HOST'];
    $db = $env['DB_NAME'];
    $user = $env['DB_USER'];
    $pass = $env['DB_PASS'];
    
    $conn = new mysqli($host, $user, $pass, $db);
    if ($conn->connect_error) {
        http_response_code(500);
        die("❌ Error de conexión: " . $conn->connect_error);
    }
    
    // Insertar directamente como fallback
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
        $sensorData['parcel_id'], $sensorData['timestamp'], $sensorData['temp_amb'], 
        $sensorData['hum_amb'], $sensorData['rad'], $sensorData['v_viento'], 
        $sensorData['d_viento'], $sensorData['lluvia'], $sensorData['hum_suelo'], 
        $sensorData['temp_suelo'], $sensorData['cond'], $sensorData['ph'], 
        $sensorData['n'], $sensorData['p'], $sensorData['k']
    );
    
    if ($stmt->execute()) {
        echo "✅ Datos registrados correctamente (fallback)";
    } else {
        http_response_code(500);
        echo "❌ Error al insertar: " . $stmt->error;
    }
    
    $stmt->close();
    $conn->close();
    
} elseif ($httpCode >= 200 && $httpCode < 300) {
    // Éxito en API v3
    $apiResponse = json_decode($response, true);
    if ($apiResponse && $apiResponse['success']) {
        echo "✅ Datos registrados correctamente";
    } else {
        echo "✅ Datos procesados";
    }
} else {
    // Error en API v3
    http_response_code($httpCode);
    $errorResponse = json_decode($response, true);
    $errorMessage = $errorResponse['message'] ?? 'Error en API v3';
    echo "❌ Error: " . $errorMessage;
}
?>

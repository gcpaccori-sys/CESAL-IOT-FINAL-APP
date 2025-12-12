<?php
// Cargar variables desde .env
$env = parse_ini_file(__DIR__ . "/.env");

// Validar ApiKey
$apiKeyHeader = $_POST['ApiKey'] ?? '';
if ($apiKeyHeader !== $env['API_KEY']) {
    http_response_code(401);
    die("❌ Acceso no autorizado: ApiKey inválida");
}

// Conectar a la BD antigua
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

function sendToNewApp($data) {
    // URL de la nueva aplicación (ajustar según tu dominio)
    $newAppUrl = 'https://tu-nueva-app.vercel.app/api/sensor-data/receive';
    // Para desarrollo local: $newAppUrl = 'http://localhost:3000/api/sensor-data/receive';
    
    $postData = json_encode($data);
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $newAppUrl);
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Content-Length: ' . strlen($postData)
        // Si usas API key: 'X-API-Key: ' . $env['NEW_APP_API_KEY']
    ]);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10); // Timeout de 10 segundos
    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 5); // Timeout de conexión de 5 segundos
    
    $result = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    
    return [
        'success' => $httpCode >= 200 && $httpCode < 300,
        'http_code' => $httpCode,
        'response' => $result,
        'error' => $error
    ];
}

// Insertar en la base de datos antigua (código original)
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

$insertSuccess = false;
if ($stmt->execute()) {
    $insertSuccess = true;
    echo "✅ Datos registrados correctamente en BD antigua";
} else {
    http_response_code(500);
    echo "❌ Error al insertar en BD antigua: " . $stmt->error;
}

$stmt->close();
$conn->close();

if ($insertSuccess) {
    $newAppData = [
        'id_parcela' => $id_parcela,
        'fecha_envio' => $fecha_envio,
        'temp_amb' => $temp_amb,
        'hum_amb' => $hum_amb,
        'rad' => $rad,
        'v_viento' => $v_viento,
        'd_viento' => $d_viento,
        'lluvia' => $lluvia,
        'hum_suelo' => $hum_suelo,
        'temp_suelo' => $temp_suelo,
        'cond_suelo' => $cond,
        'ph' => $ph,
        'n' => $n,
        'p' => $p,
        'k' => $k
    ];
    
    $newAppResult = sendToNewApp($newAppData);
    
    if ($newAppResult['success']) {
        echo "\n✅ Datos también enviados a nueva aplicación";
    } else {
        // No fallar si la nueva app no responde, solo registrar el error
        error_log("Warning: No se pudo enviar a nueva app - HTTP: " . $newAppResult['http_code'] . " Error: " . $newAppResult['error']);
        echo "\n⚠️ Datos guardados localmente (nueva app no disponible)";
    }
}
?>
